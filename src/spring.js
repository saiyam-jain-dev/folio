export const spring = {
  "s0": {
    "title": "From Java objects to a backend",
    "why": "The Spring examples use one notes API. It stores study cards. A card has an ID, a question called prompt and a review level. A deck is a group of cards. Each review records a result and updates the level.",
    "code": "CardStore store = new MemoryCards();\nReviews service = new Reviews(store);\nCardsApi api = new CardsApi(service);\napi.get(7L);",
    "trace": "GET /cards/7|Reviews.get(7)|Store lookup",
    "question": "Responsibilities",
    "answer": "CardsApi is the controller. It reads the HTTP request and returns a response. Reviews is the service. It applies the rules for level changes. CardStore is the repository interface. Its implementation reads and writes records. Ordinary Java constructors are enough to connect them.",
    "link": "https://roadmap.sh/java"
  },
  "s1": {
    "title": "HTTP methods and retry safety",
    "why": "A learner taps Review. Your server records a hit, but the response never arrives. Retrying could count the answer twice.",
    "code": "GET /cards/7\nPUT /cards/7\n{\"prompt\":\"DI?\",\"level\":2}\n\nPOST /cards/7/reviews\n{\"remembered\":true}",
    "trace": "First hit saved|Response lost|Retry may duplicate",
    "question": "Does an idempotent operation always give the same response?",
    "answer": "It promises the same intended effect after repetition. GET is safe and idempotent. PUT and DELETE are idempotent by design. A second DELETE can return 404 after the first returned 204. POST and PATCH need specific designs for safe retries.",
    "link": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods"
  },
  "s2": {
    "title": "Status codes and response contracts",
    "why": "An HTTP status tells the client how the server handled the request. The body can carry a result or details about an error. Headers describe the representation and related resources.",
    "code": "",
    "trace": "",
    "question": "Resource creation and asynchronous work",
    "answer": "A 201 response can identify the new resource in the Location header. A 202 response means processing is still pending. Supply a status URL when the client needs to check progress. A 204 response carries no content.",
    "link": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status",
    "table": [
      [
        "Code",
        "Meaning"
      ],
      [
        "200 / 201",
        "Successful representation / created resource"
      ],
      [
        "202 / 204",
        "Accepted for later work / completed without content"
      ],
      [
        "400 / 422",
        "Malformed request / understood content with invalid instructions"
      ],
      [
        "401 / 403",
        "Authentication required or invalid / access refused"
      ],
      [
        "404 / 405",
        "Resource missing / method unsupported"
      ],
      [
        "409 / 415",
        "State conflict / unsupported content type"
      ],
      [
        "429",
        "Request rate exceeded"
      ],
      [
        "500 / 502 / 503 / 504",
        "Server error / bad upstream response / unavailable / gateway timeout"
      ]
    ]
  },
  "s3": {
    "title": "Servlets, Tomcat and request threads",
    "why": "A container such as Tomcat parses HTTP and invokes Java with request and response objects. Spring MVC uses a front controller servlet so you can focus on controller methods.",
    "code": "class Ping extends HttpServlet {\n  protected void doGet(HttpServletRequest req,\n      HttpServletResponse res) throws IOException {\n    res.getWriter().write(\"pong\");\n  }\n}",
    "trace": "GET arrives|Container dispatches|Servlet writes pong",
    "question": "Does every request receive a fresh servlet?",
    "answer": "A container normally reuses a servlet and can run many requests concurrently. Keep request values in parameters or locals. A shared currentUser field risks mixing users. Async processing can also involve several threads.",
    "link": "https://jakarta.ee/specifications/servlet/6.1/"
  },
  "s4": {
    "title": "JSON, headers and Java records",
    "why": "A message converter turns JSON into a Java object. A small input record makes it clear which fields the client may provide.",
    "code": "record CreateCard(String prompt) {}\n@PostMapping(\"/cards\")\nCard create(@RequestBody CreateCard input) {\n  return reviews.create(input.prompt());\n}",
    "trace": "JSON prompt|CreateCard object|Server chooses ID",
    "question": "How do Content-Type and Accept differ?",
    "answer": "Content-Type describes the representation being sent. Accept identifies responses the client can use. An unreadable request media type often gives 415. No acceptable response type can give 406.",
    "link": "https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/requestbody.html"
  },
  "s5": {
    "title": "Maven dependencies and the POM",
    "why": "Maven reads pom.xml, resolves libraries including dependencies of dependencies, and runs build phases. A reproducible build works outside your IDE.",
    "code": "mvn dependency:tree\nmvn test\nmvn clean verify\njava -jar target/recall-1.0.0.jar",
    "trace": "Read POM|Compile and test|Package and verify",
    "question": "How can code compile in the IDE and fail at runtime?",
    "answer": "Check the effective POM, JDK, resolved versions, scopes and packaged contents. Test dependencies stay out of production. Runtime dependencies such as a database driver may only be needed at launch. A BOM manages versions without adding every library.",
    "link": "https://maven.apache.org/guides/introduction/introduction-to-the-lifecycle.html"
  },
  "s6": {
    "title": "XML in a Spring project",
    "why": "Modern Spring applications can declare beans with Java configuration and annotations. XML is useful when maintaining older projects. Both forms below tell Spring to supply the same dependency to the constructor.",
    "code": "<bean id=\"store\" class=\"learn.MemoryCards\"/>\n<bean id=\"reviews\" class=\"learn.Reviews\">\n  <constructor-arg ref=\"store\"/>\n</bean>\n\n@Bean Reviews reviews(CardStore store) {\n  return new Reviews(store);\n}",
    "trace": "Name the store|Pass a reference|Build Reviews",
    "question": "Are pom.xml, web.xml and Spring XML interchangeable?",
    "answer": "Maven uses pom.xml to build the project. A legacy web.xml describes servlet deployment. Spring XML can describe beans and their relationships. Recognize id, class, ref, value and constructor-arg. Spend more time here only for a legacy role.",
    "link": "https://docs.spring.io/spring-framework/reference/core/beans/definition.html",
    "detail": "For an interview in two weeks, recognize bean definitions and read a Maven POM. Prioritize constructor injection, component scanning and Java configuration. Detailed XML schema work is only useful when maintaining an XML-configured application."
  },
  "s7": {
    "title": "JDBC before Spring Data",
    "why": "To find a card, borrow a connection, bind the ID, execute a query, read the result and release the resources. Spring JDBC handles much of the repeated work.",
    "code": "try (var con = source.getConnection();\n     var ps = con.prepareStatement(\n       \"select prompt from cards where id=?\")) {\n  ps.setLong(1, id);\n  try (var rows = ps.executeQuery()) {\n    return rows.next() ? rows.getString(1) : null;\n  }\n}",
    "trace": "Borrow connection|Bind and execute|Read and close",
    "question": "Why bind parameters instead of embedding user text?",
    "answer": "Binding separates values from the SQL structure. Placeholders cannot stand for column names. Map requested sorts to allowed columns. Closing a pooled connection usually returns it for reuse.",
    "link": "https://docs.spring.io/spring-framework/reference/data-access/jdbc/core.html"
  },
  "s8": {
    "title": "Inversion of control and dependency injection",
    "why": "Reviews needs a CardStore. Instead of creating one internally, it receives one through its constructor. Spring resolves the matching implementation and passes it in. This is constructor injection.",
    "code": "@Service\nclass Reviews {\n  private final CardStore store;\n  Reviews(CardStore store) { this.store = store; }\n}",
    "trace": "Find CardStore|Call constructor|Reviews ready",
    "question": "Why prefer constructor injection to field injection?",
    "answer": "Required dependencies are visible at construction. Fields can be final. A plain test can pass a fake directly. A single constructor needs no @Autowired. A setter can work for an optional setting.",
    "link": "https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html",
    "detail": "The service declares what it needs in its constructor. The container resolves the implementation. A unit test can supply a fake CardStore directly and construct Reviews without starting Spring."
  },
  "s9": {
    "title": "Beans and application context",
    "why": "A bean is an object managed by Spring. Its bean definition describes how to create it and what dependencies to supply. Two definitions can create two named beans of the same type.",
    "code": "@Configuration\nclass TimeConfig {\n  @Bean Clock clock() { return Clock.systemUTC(); }\n}",
    "trace": "Register definition|Resolve dependencies|Provide Clock",
    "question": "What does ApplicationContext add to BeanFactory?",
    "answer": "BeanFactory provides core creation and lookup. ApplicationContext also supplies events, message resolution, resource access and automatic registration of common processors. It normally creates non-lazy singletons during refresh.",
    "link": "https://docs.spring.io/spring-framework/reference/core/beans/basics.html"
  },
  "s10": {
    "title": "Component scanning and stereotypes",
    "why": "A controller can compile yet never become a bean if the scanner starts in the wrong branch of the package tree.",
    "code": "learn.Recall          // @SpringBootApplication\nlearn.web.CardsApi    // @RestController\nlearn.core.Reviews    // @Service\nlearn.data.JdbcCards  // @Repository",
    "trace": "Scan learn|Find classes|Register beans",
    "question": "How do @Component, @Service, @Repository and @Controller differ?",
    "answer": "All can register components. Service describes business logic. Repository marks persistence code and can participate in exception translation. Controller identifies a web handler. RestController combines Controller with response-body semantics.",
    "link": "https://docs.spring.io/spring-framework/reference/core/beans/classpath-scanning.html"
  },
  "s11": {
    "title": "Two implementations and one constructor",
    "why": "One CardStore uses memory and another uses SQL. Spring needs enough information to pick the correct helper.",
    "code": "Reviews(@Qualifier(\"sql\") CardStore store) {\n  this.store = store;\n}",
    "trace": "Two candidates|Filter by qualifier|Inject SQL store",
    "question": "When should I use @Primary, @Qualifier or a list?",
    "answer": "Primary gives a preferred candidate for a single dependency. A qualifier narrows matching candidates. Inject List<CardStore> to use all matching stores. An ambiguous single dependency can fail at startup.",
    "link": "https://docs.spring.io/spring-framework/reference/core/beans/annotation-config/autowired-qualifiers.html"
  },
  "s12": {
    "title": "Bean scope and request safety",
    "why": "Scope determines how long a Spring bean is reused. Most services use the default singleton scope. Many requests can execute the same service object concurrently.",
    "code": "",
    "trace": "",
    "question": "Where request data belongs",
    "answer": "Keep request identifiers in method parameters or request-scoped objects. A mutable field on a singleton can be overwritten by another request. A prototype injected directly into a singleton is resolved once at injection. Use a provider for a fresh lookup per operation.",
    "link": "https://docs.spring.io/spring-framework/reference/core/beans/factory-scopes.html",
    "table": [
      [
        "Scope",
        "Instance lifetime"
      ],
      [
        "singleton",
        "One instance per bean definition in a container"
      ],
      [
        "prototype",
        "A fresh instance per lookup"
      ],
      [
        "request",
        "One instance per HTTP request"
      ],
      [
        "session",
        "One instance per HTTP session"
      ],
      [
        "application",
        "One per ServletContext"
      ],
      [
        "websocket",
        "One per WebSocket session"
      ]
    ]
  },
  "s13": {
    "title": "Bean lifecycle and circular dependencies",
    "why": "Spring constructs an object, supplies dependencies and invokes initialization callbacks. Two mutually dependent constructors can make the first step impossible.",
    "code": "@PostConstruct void warm() { loadDefaults(); }\n@PreDestroy void stop() { client.close(); }",
    "trace": "Create and inject|Initialize|Destroy on close",
    "question": "A requires B and B requires A. What should change?",
    "answer": "Extract the shared rule or introduce an orchestrator. Delaying one dependency can conceal a design problem. Avoid assuming proxy advice already applies during initialization. Prototype destruction normally belongs to the client.",
    "link": "https://docs.spring.io/spring-framework/reference/core/beans/factory-nature.html"
  },
  "s14": {
    "title": "AOP proxies and self-invocation",
    "why": "Spring normally applies transaction advice when a call enters through a managed proxy. A call from one method to another on this stays inside the existing object. It does not invoke the proxy again.",
    "code": "void checkout() { this.charge(); }\n@Transactional\npublic void charge() { debit(); }",
    "trace": "Enter checkout|Call this.charge()|No proxy entry",
    "question": "Why can @Transactional, @Async or @Cacheable seem ineffective?",
    "answer": "Self-invocation bypasses the proxy. Also check that Spring manages the object and the method is interceptable. JDK proxies expose interfaces. Subclass proxies cannot override final or private methods. An existing transaction can still be active.",
    "link": "https://docs.spring.io/spring-framework/reference/core/aop/proxying.html",
    "detail": "If checkout already runs inside a transaction, charge still participates in that existing transaction. Its own annotation is bypassed. Moving charge to a separate injected bean lets the new call pass through a proxy."
  },
  "s15": {
    "title": "Spring Framework and Spring Boot 4",
    "why": "Spring Framework supplies the container, MVC and transactions. Boot combines dependency management, starters, settings and conditional defaults into an application you can launch.",
    "code": "@SpringBootApplication\npublic class Recall {\n  public static void main(String[] args) {\n    SpringApplication.run(Recall.class, args);\n  }\n}",
    "trace": "Launch JVM|Refresh context|Start server",
    "question": "Can Spring Boot 4.2 run on Java 25?",
    "answer": "Yes. Boot 4.2 supports Java 25 and uses Spring Framework 7.1 or later. Its servlet stack targets Jakarta Servlet 6.1 or newer. Current servlet and persistence packages begin with jakarta. A Java SE package such as javax.sql stays valid.",
    "link": "https://docs.spring.io/spring-boot/system-requirements.html",
    "detail": "@SpringBootApplication combines configuration, automatic configuration and component scanning. Placing the main application class in a parent package lets scanning reach the controller, service and repository packages."
  },
  "s16": {
    "title": "Starters and auto-configuration",
    "why": "A starter brings libraries onto the classpath. Auto-configuration checks available libraries, beans and properties before adding defaults.",
    "code": "@Bean\n@ConditionalOnMissingBean(Clock.class)\nClock defaultClock() { return Clock.systemUTC(); }",
    "trace": "Library available|Check conditions|Provide default",
    "question": "What is behind @SpringBootApplication?",
    "answer": "It combines Boot configuration, component scanning and auto-configuration. A supplied bean can make an auto-configured default back off. Launch with --debug to inspect the condition evaluation report.",
    "link": "https://docs.spring.io/spring-boot/reference/using/auto-configuration.html"
  },
  "s17": {
    "title": "Configuration and profiles",
    "why": "A development API points to a different database than production. Keep the code stable and supply settings when the process starts.",
    "code": "@ConfigurationProperties(\"reviews\")\nrecord Settings(int dailyLimit, Duration timeout) {}\n\n// application.properties\nreviews.daily-limit=20\nreviews.timeout=2s",
    "trace": "Read sources|Bind typed values|Inject settings",
    "question": "When is @ConfigurationProperties preferable to @Value?",
    "answer": "Group related settings with a typed record. Register it with configuration properties scanning or EnableConfigurationProperties. Add validation to fail early. Value suits one property. Profiles activate selected configurations. Command-line overrides normally beat packaged defaults.",
    "link": "https://docs.spring.io/spring-boot/reference/features/external-config.html"
  },
  "s18": {
    "title": "Follow a request through MVC",
    "why": "DispatcherServlet receives the HTTP request and coordinates handler lookup, argument conversion and controller invocation. For a REST response, Spring serializes the return value into the response body.",
    "code": "@RestController\n@RequestMapping(\"/cards\")\nclass CardsApi {\n  @GetMapping(\"/{id}\")\n  Card get(@PathVariable long id) {\n    return reviews.get(id);\n  }\n}",
    "trace": "Match GET path|Bind ID and call|Serialize Card",
    "question": "What happens between Tomcat receiving a GET and my controller returning JSON?",
    "answer": "Servlet filters run around the dispatcher. A HandlerMapping identifies the handler. A HandlerAdapter invokes it using argument resolvers. Return handlers and message converters write the response. Exception resolvers handle errors.",
    "link": "https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-servlet.html",
    "detail": "For GET /cards/7, the path variable arrives as text. Spring converts it to long before calling get. If conversion fails, the service is never called. A valid ID that is absent in storage is a separate failure."
  },
  "s19": {
    "title": "Path, query, headers and body",
    "why": "The path identifies the resource. Query parameters refine the selection. Headers carry metadata. An input body represents a submission or update.",
    "code": "@GetMapping(\"/decks/{id}/cards\")\nList<Card> list(@PathVariable long id,\n   @RequestParam(defaultValue=\"0\") int page,\n   @RequestHeader(\"Accept-Language\") String lang) {\n  return catalog.list(id, page, lang);\n}",
    "trace": "Deck 7|Page 2|Requested language",
    "question": "Should search filters go in a GET body?",
    "answer": "Query parameters work across typical HTTP tools and caches. GET content has no generally agreed meaning. For complex or sensitive search criteria consider a purpose-built POST endpoint and avoid sensitive data in URLs.",
    "link": "https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/arguments.html"
  },
  "s20": {
    "title": "Validation and missing fields",
    "why": "A blank prompt parses successfully but makes a useless card. Validate shape and mandatory fields at the web boundary. Keep rules involving current data inside the service.",
    "code": "record Review(@NotNull Boolean remembered) {}\nrecord Create(@NotBlank @Size(max=160) String prompt) {}\n\n@PostMapping\nCard create(@Valid @RequestBody Create body) {\n  return reviews.create(body.prompt());\n}",
    "trace": "Read JSON|Check constraints|Call service",
    "question": "Why use Boolean with @NotNull instead of boolean?",
    "answer": "A missing field may become a primitive default. A nullable wrapper lets validation distinguish missing from a deliberate false. Valid triggers nested object checks. A binding failure can happen even before validation.",
    "link": "https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-validation.html"
  },
  "s21": {
    "title": "Central exception handling and ProblemDetail",
    "why": "Clients need one predictable error format. A card that does not exist is different from a database connection failure. Keep those meanings separate as the error crosses layers.",
    "code": "@RestControllerAdvice\nclass Errors {\n  @ExceptionHandler(MissingCard.class)\n  ProblemDetail missing() {\n    return ProblemDetail.forStatusAndDetail(\n      HttpStatus.NOT_FOUND, \"Card not found\");\n  }\n}",
    "trace": "MissingCard|Exception handler|404 problem body",
    "question": "Does controller advice handle every web failure?",
    "answer": "It participates in MVC exception handling. Security filters may reject a request before a controller is reached. Use the appropriate authentication entry point and access-denied handler there. Keep internal traces out of public error bodies.",
    "link": "https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html"
  },
  "s22": {
    "title": "Servlet filters, interceptors and aspects",
    "why": "Use the narrowest hook that sees the information you need. A filter sees HTTP traffic. An interceptor knows which MVC handler was chosen. An aspect can surround service calls from several entry points.",
    "code": "public boolean preHandle(HttpServletRequest req,\n    HttpServletResponse res, Object handler) {\n  return true;\n}",
    "trace": "Filter enters|Handler selected|Service proxy",
    "question": "Where should authentication, timing and correlation IDs live?",
    "answer": "Use the Spring Security filter chain for web authentication. Use an early filter for HTTP correlation and observations or an aspect for service timing. MVC interceptors alone are a poor security boundary because handler matching can differ.",
    "link": "https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-config/interceptors.html"
  },
  "s23": {
    "title": "RestClient, WebClient and HTTP interfaces",
    "why": "Calling another service adds a network boundary. Decide whether the caller waits for a single response or consumes an asynchronous stream.",
    "code": "Card card = client.get()\n    .uri(\"/cards/{id}\", id)\n    .retrieve().body(Card.class);",
    "trace": "Build request|Wait for upstream|Map response",
    "question": "Which Spring HTTP client would you choose today?",
    "answer": "Use RestClient for synchronous requests and WebClient for reactive work and streaming. HTTP service interfaces can declare operations over a configured client. Framework 7 deprecates RestTemplate. Give each dependency timeouts and map errors explicitly.",
    "link": "https://docs.spring.io/spring-framework/reference/integration/rest-clients.html"
  },
  "s24": {
    "title": "Spring MVC, WebFlux and virtual threads",
    "why": "Many web requests spend time waiting on I/O. MVC can use straightforward blocking code. WebFlux can multiplex nonblocking operations on a smaller set of threads.",
    "code": "spring.threads.virtual.enabled=true\n\n// Reactive endpoint shape\nMono<Card> get(long id) {\n  return reactiveStore.findById(id);\n}",
    "trace": "Request starts|Wait for I/O|Resume work",
    "question": "Does wrapping a JDBC query in Mono make it nonblocking?",
    "answer": "No. JDBC still blocks the caller. Use a compatible driver or isolate blocking calls away from the event loop. Virtual threads can reduce thread cost for blocking applications. Database connections, CPU and downstream capacity remain finite.",
    "link": "https://docs.spring.io/spring-framework/reference/web/webflux.html"
  },
  "s25": {
    "title": "Entity, repository and DTO",
    "why": "JPA describes persistence rules. Hibernate implements them. Spring Data creates repository implementations. Keep the object sent to the phone small and independent of the table layout.",
    "code": "@Entity\nclass CardEntity {\n  @Id @GeneratedValue Long id;\n  String prompt;\n  protected CardEntity() {}\n}\nrecord CardView(long id, String prompt) {}",
    "trace": "Row in cards|Managed entity|Response record",
    "question": "Why avoid returning JPA entities directly?",
    "answer": "Entities can expose internal fields, trigger lazy loads during serialization or contain cyclic relationships. A DTO makes the public contract explicit. A normal JPA entity needs an identifier and a public or protected no-argument constructor.",
    "link": "https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2",
    "detail": "A new entity starts transient. Persisting it makes it managed. Closing or clearing the persistence context detaches it. Removing a managed entity schedules its row for deletion at flush."
  },
  "s26": {
    "title": "Persistence context and dirty checking",
    "why": "During one unit of work, the persistence context tracks a managed entity and its identity. A change to that object can become SQL even if you never call save again.",
    "code": "@Transactional\npublic void rename(long id, String text) {\n  CardEntity card = em.find(CardEntity.class, id);\n  card.prompt = text;\n}",
    "trace": "Load managed entity|Change prompt|Flush UPDATE",
    "question": "How do flush, commit and detach differ?",
    "answer": "Flush synchronizes pending changes with the database inside the transaction. A later rollback can still undo them. Commit completes the transaction. After detachment the context stops tracking that instance. Flush can also happen before a query.",
    "link": "https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2"
  },
  "s27": {
    "title": "save, persist and merge",
    "why": "Handing an entity to a repository does not always mean an INSERT. Spring Data checks whether it appears new and chooses a JPA operation.",
    "code": "CardEntity managed = cards.save(detached);\nmanaged.prompt = \"New title\"; // inside a transaction",
    "trace": "Check newness|Persist or merge|Use returned object",
    "question": "Why keep the object returned by save?",
    "answer": "Persist makes a new instance managed. Merge copies state into a managed instance and returns it. The supplied detached instance can remain detached. Spring Data normally checks a nullable version first, otherwise the identifier. Assigned IDs may need explicit newness detection.",
    "link": "https://docs.spring.io/spring-data/jpa/reference/jpa/entity-persistence.html"
  },
  "s28": {
    "title": "Derived queries, JPQL and native SQL",
    "why": "A short repository method can describe a simple lookup. For a more complex result, write the query so reviewers can understand what data is being requested.",
    "code": "interface Cards extends JpaRepository<CardEntity, Long> {\n  List<CardEntity> findByLevelOrderById(int level);\n\n  @Query(\"select c from CardEntity c where c.level = :n\")\n  List<CardEntity> atLevel(@Param(\"n\") int level);\n}",
    "trace": "Parse method or query|Translate to SQL|Map rows",
    "question": "How does JPQL differ from native SQL?",
    "answer": "JPQL names entities and mapped properties. Native SQL names physical tables and columns and can use database-specific features. Prefer a clear query over a very long method name. Check plans and indexes with realistic data.",
    "link": "https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html"
  },
  "s29": {
    "title": "Relationships, ownership and cascading",
    "why": "A deck contains many cards. A card row carries the deck ID. The object that maps that foreign key controls the relationship update.",
    "code": "// CardEntity\n@ManyToOne(fetch = FetchType.LAZY)\n@JoinColumn(name=\"deck_id\")\nDeck deck;\n\n// Deck\n@OneToMany(mappedBy=\"deck\")\nList<CardEntity> cards = new ArrayList<>();",
    "trace": "Set card.deck|Update deck.cards|Write deck_id",
    "question": "Are cascade and orphan removal the same?",
    "answer": "Cascade propagates selected persistence operations. Orphan removal can delete a privately owned child when removed from its parent relationship. Keep both Java sides consistent. Cascading remove into shared records can delete data you meant to keep.",
    "link": "https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2",
    "detail": "Here the cards table holds deck_id. Only adding a card to deck.cards may leave the foreign key unchanged. Set card.deck as well so the owning side and the in-memory collection agree."
  },
  "s30": {
    "title": "Lazy loading and the N+1 query problem",
    "why": "A query loads 20 decks. Reading the cards for each deck separately can trigger 20 more queries. The application executes 21 queries to produce one page.",
    "code": "select distinct d from Deck d\nleft join fetch d.cards\nwhere d.ownerId = :owner",
    "trace": "1 list query|20 extra loads|21 round trips",
    "question": "Should I switch every association to EAGER?",
    "answer": "No. EAGER can still trigger extra selects. Plan what each screen needs with a fetch join, entity graph, projection or batch fetching. Loading lazy data after the persistence context closes can fail. Fetch and map the required data inside the service boundary.",
    "link": "https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2",
    "detail": "Fetch joins can duplicate parent rows in the SQL result. When paging parents with a collection, select the parent IDs in stable order first, then fetch the required associations for those IDs."
  },
  "s31": {
    "title": "Pagination, projections and stable order",
    "why": "Offset pagination skips a number of rows and takes the next page. Keyset pagination resumes from the last ordered values. Both need a deterministic order. The two excerpts use descending creation time and ID.",
    "code": "PageRequest page = PageRequest.of(0, 20,\n    Sort.by(\"createdAt\", \"id\").descending());\n\n-- Equivalent ordering for a cursor after page one\nSELECT id, prompt, created_at FROM cards\nWHERE (created_at, id) < (:lastTime, :lastId)\nORDER BY created_at DESC, id DESC LIMIT 20;",
    "trace": "Choose stable order|Read next range|Return page token",
    "question": "When do Page, Slice and keyset pagination help?",
    "answer": "Page exposes totals and may require a count query. Slice reports whether another chunk exists. Keyset pagination continues from the previous sort values and works well for deep scrolling with a matching index. Avoid paginating a collection fetch join directly.",
    "link": "https://docs.spring.io/spring-data/jpa/reference/repositories/query-methods-details.html",
    "detail": "The second query starts strictly after the last pair from the previous result. A unique ID resolves timestamp ties. Use the same filters on every page. An offset can skip or repeat rows if new data shifts the page boundary."
  },
  "s32": {
    "title": "Transactions and rollback rules",
    "why": "Changing the level and inserting a review should succeed together. Put the boundary at the service method that understands both operations.",
    "code": "@Transactional(rollbackFor = IOException.class)\npublic void record(Card card) throws IOException {\n  cards.update(card);\n  reviews.append(card.id());\n}",
    "trace": "Begin transaction|Run both writes|Commit or roll back",
    "question": "Does every exception cause rollback?",
    "answer": "Default Spring rules roll back for unchecked exceptions and errors. Checked exceptions need an applicable rollback rule unless defaults are customized. Catching and swallowing a failure can conceal it from the transaction interceptor. A rollback cannot undo an external email.",
    "link": "https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html",
    "detail": "The two writes must use the same transaction manager and join the same transaction. In the example the IOException must leave the proxied method for the declared rollback rule to apply."
  },
  "s33": {
    "title": "REQUIRED, REQUIRES_NEW and NESTED",
    "why": "An outer checkout calls an audit service. Decide whether the audit record should survive a failed checkout before selecting a propagation rule.",
    "code": "@Transactional(propagation = Propagation.REQUIRES_NEW)\npublic void recordAttempt(long id) {\n  attempts.insert(id);\n}",
    "trace": "Suspend outer|Commit inner|Resume outer",
    "question": "Why can catching an inner error still end in UnexpectedRollbackException?",
    "answer": "REQUIRED joins the existing transaction. An inner proxy may mark it rollback-only, so the outer commit fails. REQUIRES_NEW uses a separate physical transaction and can need another pooled connection. NESTED can use savepoints where supported.",
    "link": "https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/tx-propagation.html"
  },
  "s34": {
    "title": "Isolation and concurrent updates",
    "why": "Two devices read level 2 and both compute 3. If each writes 3, one hit disappears. Wrapping each operation in its own transaction alone may not solve that race.",
    "code": "update cards\nset level = least(5, level + 1)\nwhere id = ?;",
    "trace": "A and B read 2|Both write 3|One hit lost",
    "question": "What do isolation levels control?",
    "answer": "They control what concurrent transactions can observe. Dirty reads see uncommitted data. Nonrepeatable reads see a changed row. Phantoms change a matching set. Exact behavior depends on the database. Atomic updates, locking or version checks protect specific invariants.",
    "link": "https://www.postgresql.org/docs/current/transaction-iso.html"
  },
  "s35": {
    "title": "Optimistic and pessimistic locking",
    "why": "A version check asks whether the card has changed since you read it. A row lock makes competing writers wait. Those are different ways to protect a decision.",
    "code": "@Version Long version;\n\n@Lock(LockModeType.PESSIMISTIC_WRITE)\n@Query(\"select c from CardEntity c where c.id = :id\")\nOptional<CardEntity> lock(@Param(\"id\") long id);",
    "trace": "Read version 4|Other writer saves 5|Stale write fails",
    "question": "Which lock would you choose?",
    "answer": "Use optimistic versioning for infrequent conflicts. Handle stale updates by rereading and safely reapplying the intent or returning a conflict. A pessimistic write lock can help with contention. Keep the transaction short, acquire locks consistently and handle deadlocks.",
    "link": "https://docs.spring.io/spring-data/jpa/reference/jpa/locking.html",
    "detail": "With optimistic locking the effective update includes WHERE id = ? AND version = ?. If another transaction changed the version, no row matches. Reload and reevaluate the business rule before deciding to retry."
  },
  "s36": {
    "title": "Bulk updates and stale entities",
    "why": "A bulk update changes rows directly. Objects you loaded earlier can still show the original values in memory.",
    "code": "@Modifying(flushAutomatically=true,\n           clearAutomatically=true)\n@Query(\"update CardEntity c set c.level = 0\")\nint resetAll();",
    "trace": "Load level 3|Bulk update to 0|Clear and reload",
    "question": "Why flush before clearing the persistence context?",
    "answer": "Clearing detaches managed instances. Any unflushed changes can be lost. A bulk modifying query needs a write transaction and can bypass normal managed-entity callbacks. Use an explicit scope condition unless reset really means every row.",
    "link": "https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html"
  },
  "s37": {
    "title": "Schema migrations and connection pools",
    "why": "Your next release needs a new column. Several old instances may still serve users during rollout. Add a compatible column first, migrate data, then enforce the final rule.",
    "code": "-- V2__add_due_at.sql\nalter table cards add column due_at timestamp;\n\nspring.datasource.hikari.maximum-pool-size=10",
    "trace": "Expand schema|Backfill and deploy|Tighten constraints",
    "question": "How do you prevent schema drift and pool saturation?",
    "answer": "Use versioned migrations through Flyway or Liquibase and one clear schema owner. Size pools across all replicas within database capacity. Long transactions and network waits while holding a connection can exhaust the pool even with low CPU.",
    "link": "https://docs.spring.io/spring-boot/how-to/data-initialization.html"
  },
  "s38": {
    "title": "Authentication and authorization",
    "why": "An identity check establishes who is calling. A permission check decides whether this caller may access this particular card. Signing in does not give a learner access to classmates’ notes.",
    "code": "String owner = principal.getName();\nreturn store.findByIdAndOwner(id, owner)\n    .orElseThrow(MissingCard::new);",
    "trace": "Identify caller|Check ownership|Return allowed data",
    "question": "How do 401 and 403 differ?",
    "answer": "An API typically returns 401 when authentication is missing or invalid and 403 when an authenticated caller lacks permission. A consistent 404 policy can hide the existence of someone else’s resource. Apply the ownership rule to writes too.",
    "link": "https://docs.spring.io/spring-security/reference/servlet/architecture.html"
  },
  "s39": {
    "title": "SecurityFilterChain and rule order",
    "why": "Security filters can stop a request before MVC runs. An access rule should clearly identify the scope of public endpoints and what happens to every other path.",
    "code": "@Bean SecurityFilterChain rules(HttpSecurity http)\n    throws Exception {\n  http.authorizeHttpRequests(a -> a\n      .requestMatchers(\"/help\").permitAll()\n      .requestMatchers(\"/admin/**\").hasRole(\"ADMIN\")\n      .anyRequest().authenticated());\n  http.httpBasic(Customizer.withDefaults());\n  return http.build();\n}",
    "trace": "Select chain|Authenticate|Authorize route",
    "question": "How does Spring choose among several chains and rules?",
    "answer": "FilterChainProxy uses the first matching security chain. Inside authorization rules the first matching rule decides. Put specific rules before broad ones and include a deliberate fallback. The example assumes configured users and HTTPS.",
    "link": "https://docs.spring.io/spring-security/reference/servlet/authorization/authorize-http-requests.html"
  },
  "s40": {
    "title": "Method security and roles",
    "why": "A sensitive service may be reached through a controller or another entry point. A method rule can protect the service itself when a call passes through its security proxy.",
    "code": "@Configuration\n@EnableMethodSecurity\nclass MethodRules {}\n\n@PreAuthorize(\"hasAuthority('cards:write')\")\npublic void edit(long id, String prompt) { ... }",
    "trace": "Authenticated call|Check authority|Apply ownership rule",
    "question": "How does hasRole differ from hasAuthority?",
    "answer": "With default settings hasRole(\"ADMIN\") checks for ROLE_ADMIN. hasAuthority matches the supplied authority string directly. Neither automatically proves ownership of a particular record. Method checks require method security to be enabled.",
    "link": "https://docs.spring.io/spring-security/reference/servlet/authorization/method-security.html"
  },
  "s41": {
    "title": "Browser cookies, CSRF and CORS",
    "why": "A browser may send session cookies automatically when submitting a request. A server needs a way to distinguish intended changes from unwanted cross-site submissions.",
    "code": "// A browser client sends the token issued by the server.\nPOST /cards\nX-CSRF-TOKEN: <issued value>\nContent-Type: application/json",
    "trace": "Browser sends cookie|Check CSRF token|Accept intended write",
    "question": "Does configuring CORS eliminate CSRF?",
    "answer": "No. CORS controls cross-origin browser access and preflight decisions. CSRF protection checks the intent of state-changing requests that rely on automatically attached credentials. Review how credentials are sent before changing defaults. SameSite cookies are an additional control.",
    "link": "https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html"
  },
  "s42": {
    "title": "JWT, OAuth 2 and OpenID Connect",
    "why": "OAuth 2 describes delegated authorization. OpenID Connect adds login identity. An API acts as a resource server and accepts access tokens intended for that API.",
    "code": "spring.security.oauth2.resourceserver.jwt.issuer-uri=https://id.example.org\nspring.security.oauth2.resourceserver.jwt.audiences[0]=cards-api",
    "trace": "Receive access token|Validate claims|Check scope",
    "question": "Is a decoded JWT enough to trust a caller?",
    "answer": "No. Configure a trusted issuer and verification keys. Validate the signature, time limits and expected audience. Map scopes or authorities and enforce resource ownership. Signed token contents may be readable. An ID token serves a different purpose from an API access token.",
    "link": "https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html"
  },
  "s43": {
    "title": "Sessions and password storage",
    "why": "A server session keeps login state behind an opaque identifier. Self-contained access tokens move some validation to the API. Choose based on revocation, client type and deployment needs.",
    "code": "PasswordEncoder encoder =\n    PasswordEncoderFactories.createDelegatingPasswordEncoder();\nboolean ok = encoder.matches(input, savedHash);",
    "trace": "Receive password|Check encoded value|Establish session",
    "question": "Why is encoding the same password again and comparing strings unreliable?",
    "answer": "Adaptive password encoders can use a fresh salt. Use the library’s matches method. Store only appropriate password hashes. Protect transport and avoid logging credentials. Server sessions can support immediate invalidation. Tokens need a clear expiry and revocation strategy.",
    "link": "https://docs.spring.io/spring-security/reference/servlet/authentication/passwords/password-encoder.html"
  },
  "s44": {
    "title": "Unit tests, mocks and fakes",
    "why": "The review rule needs no database. A pure unit test is the fastest way to catch an off-by-one error. A small in-memory fake can supply data to a service test.",
    "code": "@Test void capIsFive() {\n  Card c = new Card(7, \"DI?\", 5);\n  assertEquals(5, c.review(true).level());\n}",
    "trace": "Arrange level 5|Record hit|Expect 5",
    "question": "Would this test catch a method that always returns level 5?",
    "answer": "No. Add a hit below the limit and a miss that resets to zero. Mock a boundary when the external interaction matters. Avoid verifying internal helper calls when the returned value or visible state proves the behavior.",
    "link": "https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html"
  },
  "s45": {
    "title": "MockMvc, slices and full integration",
    "why": "If the route is misspelled, a perfect Card unit test will stay green. Exercise the smallest part of the application capable of exposing the failure.",
    "code": "@WebMvcTest(CardsApi.class)\nclass ApiSlice {\n  @Autowired MockMvc mvc;\n  @MockitoBean Reviews reviews;\n}",
    "trace": "Simulated HTTP|Real MVC binding|Assert response",
    "question": "How does @WebMvcTest differ from @SpringBootTest?",
    "answer": "A web slice loads selected MVC infrastructure and controllers. Supply collaborators as needed. SpringBootTest loads the full application context. Its default web environment is mocked. Add AutoConfigureMockMvc for simulated calls or use RANDOM_PORT for an actual server.",
    "link": "https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html"
  },
  "s46": {
    "title": "Repository tests and real databases",
    "why": "H2 is convenient for a fast exercise. A production PostgreSQL query may use syntax, constraints or locking that H2 handles differently. Test the important behavior on the target engine.",
    "code": "@DataJpaTest\nclass CardQueriesTest {\n  @Autowired CardRepository cards;\n}",
    "trace": "Create fixture|Flush and clear|Read via SQL",
    "question": "Can a transactional test conceal a persistence bug?",
    "answer": "Yes. A managed entity can be served from memory and some constraints are checked only on flush or commit. Flush and clear before rereading. Test real commit semantics when required. A Testcontainers database can run migrations against the target engine.",
    "link": "https://docs.spring.io/spring-boot/reference/testing/testcontainers.html"
  },
  "s47": {
    "title": "Async work and scheduled jobs",
    "why": "Emailing reminders can take much longer than saving a card. A worker can perform slow work later, but it needs capacity limits and a failure plan.",
    "code": "@Async\npublic CompletableFuture<Void> send(Reminder r) {\n  mail.send(r);\n  return CompletableFuture.completedFuture(null);\n}",
    "trace": "Submit work|Executor runs|Handle result",
    "question": "What surprises occur when moving a method to @Async?",
    "answer": "Enable async support and call through a proxy. A thread-bound transaction does not automatically transfer to a worker. Handle failures and configure bounds. An in-process task can disappear on restart. Scheduled tasks may run on every replica.",
    "link": "https://docs.spring.io/spring-framework/reference/integration/scheduling.html"
  },
  "s48": {
    "title": "Caching, keys and stale reads",
    "why": "A cache remembers an expensive answer. It can also remember yesterday’s answer or return one person’s answer to another if the key misses part of the question.",
    "code": "@Cacheable(cacheNames=\"cards\", key=\"{#owner,#id}\")\npublic CardView read(String owner, long id) { ... }\n\n@CacheEvict(cacheNames=\"cards\", key=\"{#owner,#id}\")\npublic void edit(String owner, long id, String text) { ... }",
    "trace": "Check cache key|Load on miss|Invalidate on change",
    "question": "What makes a cache unsafe for personalized data?",
    "answer": "Include all relevant visibility dimensions and ensure authorization still runs on hits. Plan eviction after successful changes, expiry and behavior across replicas. Cacheable can skip execution. CachePut executes and updates the value. Enable caching and configure a provider.",
    "link": "https://docs.spring.io/spring-framework/reference/integration/cache/annotations.html"
  },
  "s49": {
    "title": "Events, commit timing and the outbox",
    "why": "If a service sends a notification before its transaction commits, a later rollback leaves an incorrect notification. Sending after commit removes that problem but a crash can still prevent delivery.",
    "code": "@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)\npublic void onReview(Reviewed event) {\n  notifier.send(event);\n}",
    "trace": "Commit review|Process crashes|Notification lost",
    "question": "How can I reliably publish a message after a database write?",
    "answer": "Save an outbox record alongside the business row in one transaction. A relay publishes pending records and records delivery progress. Retries can duplicate delivery, so consumers should handle repeated event IDs. After-commit callbacks alone are not durable.",
    "link": "https://docs.spring.io/spring-framework/reference/data-access/transaction/event.html",
    "detail": "An outbox row and the business change commit together. A publisher retries unsent rows. If it publishes and crashes before marking a row sent, it can publish twice. Consumers still need idempotency."
  },
  "s50": {
    "title": "Actuator, readiness and liveness",
    "why": "A running process can still be unable to serve traffic. Health probes help an orchestrator decide whether to route requests or restart a broken process.",
    "code": "GET /actuator/health\nGET /actuator/health/readiness\nGET /actuator/health/liveness",
    "trace": "Process starts|App becomes ready|Traffic begins",
    "question": "Should a shared database outage make every instance fail liveness?",
    "answer": "Usually no. Restarting every instance can worsen the outage. Liveness asks whether a process needs recovery. Readiness asks whether it should get traffic. Select dependencies deliberately and enable probe groups where needed. Restrict sensitive management endpoints.",
    "link": "https://docs.spring.io/spring-boot/reference/actuator/endpoints.html"
  },
  "s51": {
    "title": "Logs, metrics and distributed traces",
    "why": "The API suddenly feels slow. Metrics tell you how widely. Traces show where time went in a request. Logs explain a particular event.",
    "code": "GET /cards/{id}\np50 = 40 ms\np95 = 180 ms\np99 = 2100 ms",
    "trace": "See slow tail|Inspect trace|Check SQL and pool",
    "question": "Why can average latency look healthy while users complain?",
    "answer": "Rare slow requests can disappear in an average. Compare percentiles, throughput and errors over the same time window. Inspect database waits, query counts, GC and downstream calls. Use low-cardinality metric tags such as route templates. Keep sensitive fields out of telemetry.",
    "link": "https://docs.spring.io/spring-boot/reference/actuator/observability.html"
  },
  "s52": {
    "title": "Timeouts, retries and overload",
    "why": "One slow downstream can hold enough threads and database connections to slow unrelated requests. Give each operation a deadline and limit concurrent calls.",
    "code": "// Illustrative request budget\ntotal = 1000 ms\nattempt1 = 350 ms\nbackoff = 100 ms\nattempt2 = 350 ms",
    "trace": "Dependency slows|Stop waiting|Recover or fail",
    "question": "When does retrying make an outage worse?",
    "answer": "Unbounded retries multiply load. Retry eligible transient failures only within a budget and where duplicate effects are safe. Use backoff and jitter. A circuit breaker can temporarily stop failing calls. A bulkhead isolates capacity. A timeout does not prove the other side stopped.",
    "link": "https://docs.spring.io/spring-framework/reference/integration/rest-clients.html"
  },
  "s53": {
    "title": "Deploying a Boot application",
    "why": "A deployment should stop accepting fresh work on an old instance before terminating its active requests. The replacement needs to be ready before traffic moves.",
    "code": "server.shutdown=graceful\nspring.lifecycle.timeout-per-shutdown-phase=20s",
    "trace": "Start replacement|Drain old instance|Stop cleanly",
    "question": "What should I check before a rolling release?",
    "answer": "Verify readiness, backward-compatible schema changes, external configuration, resource limits, request deadlines and shutdown windows. Give the process a termination signal and enough time to drain. Verify a real workflow after deployment, then watch errors and latency.",
    "link": "https://docs.spring.io/spring-boot/reference/web/graceful-shutdown.html"
  },
  "s54": {
    "title": "Migrating to Spring Boot 4",
    "why": "Old tutorials may combine framework generations. First identify the project’s Boot version, JDK and build file. Then choose examples for that generation.",
    "code": "// Jakarta servlet API\nimport jakarta.servlet.http.HttpServletRequest;\n// Spring Framework test override\nimport org.springframework.test.context.bean.override.mockito.MockitoBean;",
    "trace": "Identify versions|Replace old APIs|Run contract tests",
    "question": "What should I recognize in an older Spring project?",
    "answer": "Expect XML, javax servlet imports, older security configuration or RestTemplate. Boot 4 modularized starters and tests and uses Jackson 3 by default. Learn current APIs first. Review migration guides and test serialized JSON, filters, startup and persistence before upgrading.",
    "link": "https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide"
  }
}
