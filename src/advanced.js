const base = 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/'
const concurrent = base + 'util/concurrent/'
const spec = 'https://docs.oracle.com/javase/specs/jls/se25/html/'
const spring = 'https://docs.spring.io/spring-framework/reference/'
const boot = 'https://docs.spring.io/spring-boot/reference/'
const jpa = 'https://docs.spring.io/spring-data/jpa/reference/'
const tx = spring + 'data-access/transaction/declarative/tx-propagation.html'
function page(title, why, code, caption, paths, question, answer, link) {
  return {
    title,
    why,
    code,
    caption,
    paths: paths.split('|').map((row) => row.split('/')),
    question,
    answer,
    link,
  }
}
export const advanced = {
  snapshot: page(
    'Immutable records and mutable components',
    'A record makes each component field final. If a component holds a list, the caller may still have a reference to that same list. A compact constructor can take a snapshot before Java assigns the fields.',
    `record Batch(List<Long> ids) {
    Batch { ids = List.copyOf(ids); }
}
var input = new ArrayList<>(List.of(7L));
var batch = new Batch(input);
input.add(9L);
System.out.println(batch.ids()); // [7]`,
    'After the caller adds 9',
    'Caller/input/[7, 9]|Record/ids/[7]',
    'Why assigning the parameter works',
    'In a compact constructor Java assigns the component fields after the body finishes. The reassigned parameter becomes the stored reference. An unmodifiable view would still show later changes to input. List.copyOf rejects null elements and copies only the structure. For mutable elements, make a defensive copy of each element too.',
    spec + 'jls-8.html#jls-8.10.4',
  ),
  bridge: page(
    'Type erasure and bridge methods',
    'A generic interface can declare a method whose parameter becomes Object after erasure. A concrete implementation can still accept only String. The compiler connects these two signatures by generating a bridge method.',
    `interface Sink<T> { void put(T item); }
class Names implements Sink<String> {
    public void put(String item) {
        System.out.println(item.length());
    }
}
Sink raw = new Names();
raw.put(42); // unchecked call`,
    'The generated bridge casts before calling put',
    'put(Object)/cast to String/put(String)|Integer 42/cast fails/no output',
    'Where the ClassCastException comes from',
    'The raw reference disables the generic check at the call site. The bridge attempts to cast the boxed Integer to String before the method body runs. With Sink<String> the compiler rejects 42. Inspect Names with javap -c -v and look for ACC_BRIDGE and checkcast.',
    spec + 'jls-8.html#jls-8.4.8.3',
  ),
  comparator: page(
    'When a sorted set loses an entry',
    'A TreeSet treats two elements as the same key when its comparator returns zero. Sorting by a timestamp alone therefore cannot preserve two distinct rows with the same timestamp.',
    `record Row(long id, long time) {}
var byTime = Comparator.comparingLong(Row::time);
var rows = new TreeSet<>(byTime);
rows.add(new Row(7, 100));
boolean added = rows.add(new Row(8, 100));
// added is false, size is 1
var order = byTime.thenComparingLong(Row::id);`,
    'Same input, different ordering rules',
    'Time only/100 = 100/one row|Time then ID/7 < 8/two rows',
    'Why a sorted list behaves differently',
    'Sorting a list rearranges its elements and keeps both rows. A sorted set also enforces uniqueness using the ordering. Construct the set with order from the start. Changing a field used for comparison after insertion can also make searches follow the wrong branch.',
    base + 'util/TreeSet.html',
  ),
  iteration: page(
    'What an iterator sees during a write',
    'Choose an iteration contract before choosing a concurrent collection. CopyOnWriteArrayList captures the current backing array when the iterator is created. Later structural changes publish a replacement array.',
    `var ids = new CopyOnWriteArrayList<>(List.of(7, 8));
var before = ids.iterator();
ids.remove(Integer.valueOf(7));
before.forEachRemaining(System.out::println);
System.out.println(ids); // [8]`,
    'The old iterator still prints 7 and 8',
    'Iterator/old array/[7, 8]|Current list/new array/[8]',
    'When is the copy worth paying for?',
    'A small listener list with many reads and few updates is a good fit. Each effective write copies the array. ConcurrentHashMap iterators are weakly consistent and can observe some concurrent changes. ArrayList fail-fast exceptions are best effort. They provide no synchronization guarantee.',
    concurrent + 'CopyOnWriteArrayList.html',
  ),
  publish: page(
    'Safe publication and happens-before',
    'A reader needs a guarantee that it sees a fully prepared value. In Java a volatile write orders earlier actions in that thread before a subsequent read of that variable and the actions that follow it.',
    `// One writer. The ready flag starts false.
int count;
volatile boolean ready;
void publish() { count = 42; ready = true; }
int read() { return ready ? count : -1; }`,
    'When the reader observes true',
    'Writer/count = 42/ready = true|Reader/sees true/reads 42',
    'Could the reader return zero?',
    'With this single publication and no other writes, read returns either −1 or 42. The volatile flag supplies the cross-thread ordering. Moving count = 42 after the flag write breaks the guarantee. Later mutations to an object behind a volatile reference need their own synchronization.',
    spec + 'jls-17.html#jls-17.4.5',
  ),
  locks: page(
    'ReentrantLock and bounded waiting',
    'A lock protects a rule only when every participant uses the same lock for the whole decision and update. A timed acquisition lets a request stop waiting when the service is busy.',
    `private final Lock lock = new ReentrantLock();
private int remaining = 1;
String reserve() throws InterruptedException {
    if (!lock.tryLock(50, TimeUnit.MILLISECONDS))
        return "busy";
    try {
        if (remaining == 0) return "empty";
        remaining--;
        return "reserved";
    } finally { lock.unlock(); }
}`,
    'Two requests compete for the last unit',
    'First call/1 becomes 0/reserved|Second call/gets lock later/empty',
    'Why the try block starts after acquisition',
    'The timeout branch owns no lock and must never unlock it. The finally block covers every return after success. InterruptedException lets the caller cancel waiting. A JVM lock protects only this instance. Multiple application replicas need a shared database condition or another cross-process guarantee.',
    concurrent + 'locks/ReentrantLock.html',
  ),
  cancel: page(
    'Timeouts and cancellation are different',
    'A caller can stop waiting while its database query or HTTP call is still consuming capacity. A deadline needs enforcement both where the caller waits and where the work actually runs.',
    `Future<Result> job = pool.submit(this::load);
try {
    return job.get(200, TimeUnit.MILLISECONDS);
} catch (TimeoutException | InterruptedException ex) {
    job.cancel(true);
    throw ex;
}`,
    'One possible execution after 200 ms',
    'Caller/get times out/returns error|Worker/interrupt sent/may still run',
    'What cancel(true) can guarantee',
    'It requests interruption when possible. Code that ignores interruption or waits in an uninterruptible operation may continue. Configure a query or client timeout too. CompletableFuture.orTimeout completes the future exceptionally. Even cancelling that future with true does not use interrupts to control its underlying computation.',
    concurrent + 'CompletableFuture.html',
  ),
  permits: page(
    'Virtual threads and database capacity',
    'A virtual thread can wait cheaply. A database connection is still scarce. Limit the operation that consumes the connection and bound the time spent waiting for permission.',
    `private final Semaphore slots = new Semaphore(20);
Result query() throws InterruptedException {
    if (!slots.tryAcquire(80, TimeUnit.MILLISECONDS))
        throw new BusyException();
    try { return repository.read(); }
    finally { slots.release(); }
}`,
    '100 simultaneous calls, all permits initially free',
    'First 20/acquire now/run queries|Other 80/wait briefly/run or fail',
    'How to choose the limit',
    'With 20 slots held for 100 ms each, the ideal ceiling is about 200 operations per second per instance. Slow queries lower it. Include all replicas in the database budget. A pool already limits connections. Add a separate limit only for a distinct purpose such as reserving capacity for writes.',
    'https://docs.oracle.com/en/java/javase/25/core/virtual-threads.html',
  ),
  scoped: page(
    'ScopedValue across nested calls',
    'Java 25 finalized ScopedValue. A binding belongs to the dynamic execution of a call. A nested binding temporarily changes what deeper calls read, then the earlier value becomes visible again.',
    `static final ScopedValue<String> ID =
    ScopedValue.newInstance();

ScopedValue.where(ID, "A").run(() -> {
    IO.println(ID.get());
    ScopedValue.where(ID, "B").run(
        () -> IO.println(ID.get()));
    IO.println(ID.get());
});
IO.println(ID.isBound());`,
    'The output follows the nesting',
    'Outer call/A before/A after|Inner call/B inside/then exits',
    'What happens when a nested call throws?',
    'The binding ends on exceptional exit too. If the outer code catches that failure, it sees A again. Normal output is A, B, A, false. Outside the binding get would throw NoSuchElementException. This prevents stale bindings on reused threads. It does not make a mutable bound value thread-safe.',
    base + 'lang/ScopedValue.html',
  ),
  scopefail: page(
    'Structured concurrency on failure',
    'The default Java 25 preview scope treats two required results as one operation. If either subtask fails, the other becomes unnecessary. The scope coordinates the failure and waits for its tasks to finish before closing.',
    `// Java 25 preview, enclosing method can be interrupted
try (var scope = StructuredTaskScope.open()) {
    var user = scope.fork(this::loadUser);
    var rows = scope.fork(this::loadRows);
    scope.join();
    return new Summary(user.get(), rows.get());
}`,
    'If loadRows fails while loadUser waits',
    'loadRows/throws/join fails|loadUser/interrupted/close waits',
    'Why a fast failure can still have a slow response',
    'The default joiner reports a failed subtask via StructuredTaskScope.FailedException. A sibling that ignores interruption can delay close even after join fails. Give remote calls their own deadlines. If partial results are acceptable, decide explicitly which failures can become defaults. Use the preview flags on the preceding page.',
    concurrent + 'StructuredTaskScope.html',
  ),
  factory: page(
    'Bean definitions and bean instances',
    'A bean definition describes how to create an object. A BeanFactory resolves and creates beans. An ApplicationContext adds support for events, messages and automatic detection of infrastructure such as post-processors.',
    `@Bean
static BeanFactoryPostProcessor deferReports() {
    return factory -> factory
        .getBeanDefinition("reports")
        .setLazyInit(true);
}`,
    'Two extension points at different stages',
    'Before creation/definition/edit metadata|After creation/instance/wrap in proxy',
    'Why not just call getBean here?',
    'A factory post-processor runs while definitions are still being prepared. Looking up the instance can create it before the normal post-processors are available. A BeanPostProcessor works with actual instances and may return a proxy after initialization. A lazy bean can still be created at startup if an eager singleton needs it.',
    spring + 'core/beans/factory-extension.html',
  ),
  configcall: page(
    'When a @Bean call creates two objects',
    'A direct call between factory methods behaves differently with configuration method interception disabled. Both beans are registered, but a direct Java call inside the configuration creates another object.',
    `@Configuration(proxyBeanMethods = false)
class Setup {
    @Bean Store store() { return new Store(); }

    @Bean Reports reports() {
        return new Reports(store());
    }
}`,
    'The container and Reports hold different stores',
    'Container/store bean/Store A|reports()/direct call/Store B',
    'How to preserve the singleton',
    'Declare the parameter explicitly with @Bean Reports reports(Store store) and pass it to the constructor. Spring resolves the managed Store. With full configuration proxying, an intercepted call to store() can instead return the managed singleton. Parameter injection works in either mode and makes the dependency visible.',
    spring + 'core/beans/java/basic-concepts.html',
  ),
  provider: page(
    'A prototype inside a singleton',
    'Injecting a prototype into a singleton constructor resolves it once when the singleton is built. A provider postpones the lookup until the operation actually needs an instance.',
    `@Bean @Scope("prototype")
ExportJob job() { return new ExportJob(); }

@Service
class Exports {
    private final ObjectProvider<ExportJob> jobs;
    Exports(ObjectProvider<ExportJob> jobs) {
        this.jobs = jobs;
    }
    void run() { jobs.getObject().run(); }
}`,
    'One service, two calls to the provider',
    'Request A/getObject()/job A|Request B/getObject()/job B',
    'What does Spring clean up?',
    'Spring creates, injects and initializes each prototype. The caller is responsible for releasing resources after handoff. Use try-with-resources if the job is AutoCloseable. Changing the scope to singleton would make both lookups return the same shared object.',
    spring + 'core/beans/factory-scopes.html',
  ),
  advice: page(
    'Around advice and exception handling',
    'A pointcut selects method calls. Advice supplies the behavior around those calls. An aspect groups related advice. In Spring proxy mode the caller must enter through the proxy.',
    `@Around("execution(* learn.Reviews.*(..))")
Object measure(ProceedingJoinPoint call)
        throws Throwable {
    long start = System.nanoTime();
    try { return call.proceed(); }
    finally { record(System.nanoTime() - start); }
}`,
    'Where timing starts and ends',
    'Success/start → target/record → return|Failure/start → target/record → throw',
    'Why proceed and ordering matter',
    'Omitting proceed skips the target. Calling it twice can repeat writes. A finally block measures both outcomes, provided the recorder itself cannot mask the original failure. Advice outside a transaction includes commit time. Advice inside it can finish before a commit error occurs. Register the aspect as a bean with AOP support enabled.',
    spring + 'core/aop/ataspectj/advice.html',
  ),
  rollback: page(
    'Why a caught exception still rolls back',
    'Two proxied service methods using REQUIRED share a physical transaction. The inner interceptor can mark it rollback-only before the outer method catches the exception.',
    `// In the outer service
@Transactional
public void submit() {
    orders.insert();
    try { audit.write(); }
    catch (IllegalStateException ex) { log.warn("audit", ex); }
}

// In a separate Spring bean
@Transactional
public void write() { throw new IllegalStateException(); }`,
    'The exception crosses the inner proxy first',
    'Inner proxy/sees failure/rollback-only|Outer proxy/tries commit/rolls back',
    'What the caller actually receives',
    'With default rollback rules, the caller receives UnexpectedRollbackException at the outer commit and the order is absent. Catching the exception cannot clear the marker. If both writes are required, propagate the original error. If audit has independent durability requirements, design a separate transaction deliberately.',
    tx,
  ),
  poolwait: page(
    'REQUIRES_NEW and pool starvation',
    'Suppose a pool has two connections. Two requests have each executed SQL in an outer transaction. Both call another bean that starts an independent transaction. Suspending an outer transaction does not free its connection.',
    `@Transactional(propagation = Propagation.REQUIRES_NEW)
public void writeAudit(long id) {
    jdbc.update("insert into audit(order_id) values (?)",
                id);
}`,
    'Both outer transactions wait for a free connection',
    'Request A/holds C1/waits for C3|Request B/holds C2/waits for C3',
    'Why increasing the timeout fails',
    'Neither request can return its connection until the inner call finishes. A timeout eventually breaks the wait by failing work. With one nesting level and no other blockers, one spare connection lets an inner call progress. It cannot fix a database lock held by the suspended outer transaction. Shorten the outer boundary or persist an outbox entry in it.',
    tx,
  ),
  asyncboundary: page(
    'Transactions across an async boundary',
    'Imperative Spring transactions bind resources to the current thread. An executor running another bean’s @Async method on a worker does not carry the caller’s transaction into that worker.',
    `@Transactional
public void submit(Order order) {
    orders.save(order);
    mailer.sendAsync(order.getId());
}

// Separate bean, async processing enabled
@Async
public void sendAsync(long id) { sendReceipt(id); }`,
    'One valid execution order',
    'Request thread/save pending/rollback|Worker thread/send receipt/already sent',
    'Why adding @Transactional to the worker is insufficient',
    'An independent transaction can run before the order commits and fail to see it. It can also send mail for an order that rolls back. For best-effort work, listen after commit. For durable work, store the pending message in the same transaction and let a separate publisher deliver it with deduplication.',
    spring + 'integration/scheduling.html',
  ),
  flush: page(
    'Flush, commit and visibility',
    'A persistence context tracks changes in memory. Flush sends pending database operations to the connection. The transaction can still fail after the SQL has executed.',
    `@Transactional
public void rename(long id) {
    var card = em.find(Card.class, id);
    card.setPrompt("Updated");
    em.flush();  // UPDATE may run now
    throw new IllegalStateException();
}`,
    'Assume a second connection at READ COMMITTED',
    'Writer/flush UPDATE/rollback|Other reader/old prompt/old prompt',
    'What saveAndFlush can prove',
    'An immediate flush can reveal an ordinary constraint violation sooner. It cannot guarantee commit or make deferred constraints pass. In a repository test, flush and clear before reloading to avoid reading the same managed object. To prove visibility after commit, perform the verification from a separate transaction after the writer completes.',
    'https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2',
  ),
  graph: page(
    'Entity graphs and the open session problem',
    'Loading a lazy association during JSON serialization can issue hidden SQL while the persistence context stays open. Closing the context earlier can reveal the dependency as a lazy initialization failure.',
    `@EntityGraph(attributePaths = "deck")
Optional<CardEntity> findByIdAndOwnerId(
    long id, long ownerId);

// Inside a read-only service transaction
var c = cards.findByIdAndOwnerId(id, owner)
             .orElseThrow();
return new CardView(c.getId(), c.getDeck().getName());`,
    'The response contains only the selected fields',
    'Service/load with deck/map to DTO|Serializer/read DTO/no lazy SQL',
    'Does a graph always mean one join?',
    'A graph declares the requested fetch plan. The provider chooses the SQL. Check query counts with representative data. In a servlet Boot application, spring.jpa.open-in-view=false helps expose hidden reads outside the service boundary. Use a projection for a small read model when full entities are unnecessary.',
    jpa + 'jpa/query-methods.html',
  ),
  orphan: page(
    'Cascade remove and orphan removal',
    'A dependent row can disappear when its parent is deleted or when the relationship itself is removed. These operations have different triggers. Orphan removal suits children owned exclusively by one parent.',
    `@OneToMany(mappedBy = "order",
    cascade = CascadeType.PERSIST, orphanRemoval = true)
private List<Line> lines = new ArrayList<>();

void remove(Line line) {
    if (lines.remove(line)) line.setOrder(null);
}`,
    'Removing one managed line from a managed order',
    'Before/order 7/lines A and B|After flush/order 7/only line B',
    'Why cascade alone can surprise you',
    'CascadeType.REMOVE propagates removal of the parent. Merely removing an element from a collection is a different action. Here orphanRemoval schedules deletion of the removed line at flush. Maintain both sides so the object graph agrees with the owning foreign key. Avoid delete cascades to shared reference data.',
    'https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2',
  ),
  reactive: page(
    'Reactive demand and blocking code',
    'A reactive pipeline describes work that happens on subscription. Demand lets a downstream consumer signal how many elements it is ready to receive. A blocking JDBC call still occupies the executing thread.',
    `Mono<Card> find(long id) {
    return Mono.fromCallable(() -> jdbcFind(id))
        .subscribeOn(Schedulers.boundedElastic());
}
// Mono.just(jdbcFind(id)) would call JDBC immediately.`,
    'Where the blocking call executes',
    'Eager just/current thread/waits for JDBC|fromCallable/worker thread/waits for JDBC',
    'Why this only isolates blocking work',
    'The bounded worker pool protects event-loop threads but still has finite capacity. Limit concurrent database work and configure query timeouts. For an entirely blocking service, MVC with virtual threads may be simpler. A reactive transaction uses Reactor context and requires participating operations to stay in the same reactive chain.',
    'https://projectreactor.io/docs/core/release/reference/faq.html',
  ),
  startup: page(
    'From SpringApplication.run to readiness',
    'Boot prepares the environment, creates the application context and refreshes it. Refresh creates eager singletons and starts the embedded server. Startup runners then execute before the application signals readiness.',
    `@Bean
ApplicationRunner verifySchema(JdbcTemplate db) {
    return args -> db.queryForObject(
        "select count(*) from schema_version",
        Integer.class);
}`,
    'If the required table is missing',
    'Normal startup/runner passes/ready|Missing table/runner throws/startup fails',
    'Can the port open before the service is ready?',
    'Yes. A listening socket only proves that a server has bound the port. A readiness probe should gate routing until startup work completes. Use a runner for bounded initialization that must succeed. ApplicationRunner receives parsed arguments. CommandLineRunner receives raw strings. Use a migration tool for the schema itself.',
    boot + 'features/spring-application.html',
  ),
  override: page(
    'Finding the setting that actually won',
    'Boot resolves each property from ordered sources before binding it to the application. In a typical deployment, command-line values outrank environment variables, which outrank packaged configuration.',
    `# application.properties
reports.limit=20

# application-prod.properties
reports.limit=40

# Launch with the prod profile
REPORTS_LIMIT=60 java -jar app.jar \\
  --spring.profiles.active=prod --reports.limit=80`,
    'Effective limit with the prod profile active',
    'All sources/command line/80|No limit flag/environment/60',
    'Why changing the profile file had no effect',
    'The profile value overrides 20 but is shadowed by both higher-priority sources. Remove both overrides and the result is 40. Confirm the active profile and property origin in a protected diagnostic environment. Environment values are strings, so binding and validation can still fail after precedence is resolved.',
    boot + 'features/external-config.html',
  ),
  binding: page(
    'Validated configuration at startup',
    'A typed configuration object converts text into values that the service can use directly. Validation catches an invalid deployment before the first request reaches the service.',
    `@ConfigurationProperties("client")
@Validated
public record ClientSettings(
    @NotNull Duration timeout,
    @Min(1) int maxAttempts) { }

# application.properties
client.timeout=750ms
client.max-attempts=0`,
    'Two different stages of configuration',
    '750ms/bind Duration/valid|0/bind int/minimum fails',
    'What happens if the property is missing?',
    'Register the record with @ConfigurationPropertiesScan or @EnableConfigurationProperties and include a Jakarta validation provider. Missing timeout fails @NotNull. A missing primitive attempt count defaults to zero here and fails @Min. A malformed duration fails conversion before validation. Explicit units avoid accidental millisecond defaults.',
    boot + 'features/external-config.html',
  ),
  autoconfig: page(
    'How a custom starter supplies a default',
    'A starter brings dependencies into a build. The auto-configuration class supplies conditional beans. Boot discovers candidates from a registration file, then evaluates conditions against the application.',
    `@AutoConfiguration
@ConditionalOnClass(ReportClient.class)
public class ReportsAutoConfiguration {
    @Bean
    @ConditionalOnMissingBean(ReportClient.class)
    ReportClient reports() {
        return new ReportClient();
    }
}`,
    'With the client library on the classpath',
    'No user bean/condition true/use default|User bean exists/backs off/use user bean',
    'How does Boot find this class?',
    'List its fully qualified name in META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports. Keep it outside application component scanning. If the client library is absent the class condition fails. Start with --debug and inspect the condition evaluation report to distinguish a missing library from an existing bean.',
    boot + 'features/developing-auto-configuration.html',
  ),
  runner: page(
    'Testing auto-configuration backoff',
    'A context runner starts a small Spring context for each scenario. A useful test checks which instance a consumer receives. Counting beans alone could pass even if the application’s chosen instance was replaced.',
    `var runner = new ApplicationContextRunner()
    .withConfiguration(AutoConfigurations.of(
        ReportsAutoConfiguration.class));
var custom = new ReportClient();
runner.withBean(ReportClient.class, () -> custom)
    .run(ctx -> {
        assertThat(ctx).hasSingleBean(ReportClient.class);
        assertThat(ctx.getBean(ReportClient.class))
            .isSameAs(custom);
    });`,
    'Three independent startup cases',
    'Library alone/default bean/one client|Custom bean/default skipped/same instance',
    'What else must be tested?',
    'Run the base context with no user bean and assert that one client exists. Repeat with a FilteredClassLoader hiding the optional client library and verify that startup succeeds without the default bean. Explicitly supplying the configuration tests its conditions. A separate app startup test checks imports-file discovery.',
    boot + 'features/developing-auto-configuration.html',
  ),
  versioning: page(
    'API versioning in Spring MVC 7',
    'Framework 7 adds request mapping by API version. Configure where the version comes from once, then use the version on each mapping. The same URL can serve two response contracts.',
    `// In a WebMvcConfigurer
@Override
public void configureApiVersioning(ApiVersionConfigurer c) {
    c.useRequestHeader("API-Version");
}

// In a REST controller
@GetMapping(path = "/cards", version = "1")
List<CardV1> oldCards() { return service.v1(); }
@GetMapping(path = "/cards", version = "2")
List<CardV2> cards() { return service.v2(); }`,
    'GET /cards with two different headers',
    'API-Version 1/oldCards()/CardV1 list|API-Version 2/cards()/CardV2 list',
    'How do you keep the versions independent?',
    'Test both response schemas and unsupported versions. If shared caches are used, vary the response by API-Version so one client cannot receive another version. Keep common business rules in the service. On Spring Boot 3 with Framework 6, use explicit paths or header conditions instead of the version attribute.',
    spring + 'web/webmvc/mvc-config/api-version.html',
  ),
  retries: page(
    'Retry boundaries in Spring Framework 7',
    'Framework 7 includes method retry support. Enable it with @EnableResilientMethods on configuration. Call the annotated method through its Spring proxy. Restrict retries to failures that can reasonably succeed on another attempt.',
    `// org.springframework.resilience.annotation.Retryable
@Retryable(includes = SocketTimeoutException.class,
           maxRetries = 2, delay = 100)
public Quote load(long id) throws IOException {
    return client.fetch(id);
}`,
    'A timeout on every invocation',
    'First attempt/timeout/wait 100 ms|Two retries/both fail/throw last error',
    'How long could the caller wait?',
    'With each attempt bounded at 300 ms, budget about 1,100 ms for three attempts and two delays, plus overhead. A 500 ms request deadline cannot accommodate that plan. A timeout after a write leaves its outcome uncertain. Retry such a write only with a deduplication contract. Spring Retry uses a separate annotation and counting convention.',
    spring + 'core/resilience.html',
  ),
  containers: page(
    'Testing against real PostgreSQL',
    'An in-memory test can miss PostgreSQL locking, type and SQL differences. A container supplies a temporary database. Boot service connections provide connection details to the application without hard-coded ports.',
    `@SpringBootTest
@Testcontainers
class QueryTest {
    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres =
        new PostgreSQLContainer("postgres:17");
    // Test through the application service.
}`,
    'Connection setup for the test',
    'Container/random port/JDBC details|Application/migrations/real SQL',
    'Which failures are worth testing?',
    'Use the Boot Testcontainers module, JUnit integration and PostgreSQL container module. The snippet uses the Testcontainers 2 PostgreSQL class. Apply production migrations. For a locking test use separate connections, coordinate two transactions and verify the committed outcome. A single test transaction cannot reproduce that conflict.',
    boot + 'testing/testcontainers.html',
  ),
  actuator: page(
    'Actuator exposure and authorization',
    'An endpoint must be available, exposed through a transport and accessible under the security rules. A property that exposes metrics over HTTP does not decide which callers may read them.',
    `management.endpoints.web.exposure.include=health,metrics
management.endpoint.health.show-details=when-authorized

# Expected policy for this application
# GET /actuator/health    public, minimal details
# GET /actuator/metrics   operations role only`,
    'Assume a matching security rule for metrics',
    'Anonymous/health/status only|Operations/metrics/authorized',
    'What changes with a custom SecurityFilterChain?',
    'Boot backs off its default web security configuration. The comments above describe a policy to implement separately. Match the management endpoints explicitly and protect the remaining routes with a fallback chain. Test anonymous and authorized requests. A missing exposure mapping can explain a 404 even for an administrator.',
    boot + 'actuator/endpoints.html',
  ),
}
