export const modules = [
  [
    'Java foundations',
    'Trace a small program without running it. Explain what each name holds.',
    'Leave JVM tuning, bytecode instructions and custom class loaders for later.',
  ],
  [
    'Objects and contracts',
    'Change how a card is stored without changing the rule for reviewing it.',
    'Skip inheritance puzzles and pattern catalogs. Come back when you have two real implementations.',
  ],
  [
    'Data and tests',
    'Filter and look up cards, handle a missing result and prove the rule with JUnit.',
    'Parallel streams, generic wildcards and custom collectors can wait.',
  ],
  [
    'The backend boundary',
    'Draw the path from an HTTP request to a row in a table.',
    'Start with one process and one relational database. Defer messaging, caching and microservices.',
  ],
  [
    'Spring and Boot',
    'Wire the same classes by hand, then let Spring build them and Boot start the application.',
    'Defer XML configuration, custom starters, AOP internals and native images.',
  ],
  [
    'A working API',
    'Create a card, validate input, return a useful error and prove the operation is atomic.',
    'Learn JDBC before introducing ORM. Add reactive WebFlux only if you have a reason.',
  ],
  [
    'Beyond localhost',
    'Test the app, then plan how to protect, diagnose and evolve it.',
    'Study a modular application before Kubernetes or distributed tracing.',
  ],
]
const java = 'https://dev.java/learn/',
  spring = 'https://docs.spring.io/spring-framework/reference/',
  boot = 'https://docs.spring.io/spring-boot/reference/'
const links = {
  start: java,
  basics: java + 'language-basics/',
  oop: java + 'language/oop/classes/',
  args: java + 'language/oop/classes-objects/calling-methods-constructors/',
  record: java + 'using-record-to-model-immutable-data/',
  generic: java + 'language/fp/generics/intro/',
  list: java + 'api/collections-and-streams/collections-framework/lists/',
  stream: java + 'api/streams/map-filter-reduce/',
  error: java + 'language/annotations-exceptions/exceptions/what-is-an-exception/',
  maven: 'https://maven.apache.org/guides/introduction/introduction-to-the-lifecycle.html',
  junit: 'https://docs.junit.org/current/writing-tests/assertions.html',
  http: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods/PUT',
  sql: 'https://www.postgresql.org/docs/current/tutorial-join.html',
  index: 'https://www.postgresql.org/docs/current/using-explain.html',
  jdbc: spring + 'data-access/jdbc/core.html',
  di: spring + 'core/beans/dependencies/factory-collaborators.html',
  scope: spring + 'core/beans/factory-scopes.html',
  auto: boot + 'using/auto-configuration.html',
  config: boot + 'features/external-config.html',
  mvc: 'https://spring.io/guides/gs/rest-service/',
  valid: spring + 'web/webmvc/mvc-controller/ann-validation.html',
  problem: spring + 'web/webmvc/mvc-ann-rest-exceptions.html',
  tx: spring + 'data-access/transaction/declarative/annotations.html',
  test: 'https://spring.io/guides/gs/spring-boot/',
  security:
    'https://docs.spring.io/spring-security/reference/servlet/authorization/authorize-http-requests.html',
  health: boot + 'actuator/endpoints.html',
  jpa: 'https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html',
}
const lessons = []
function add(
  group,
  key,
  title,
  why,
  code,
  steps,
  question,
  options,
  reason,
  task,
  priority = 'Essential',
) {
  const answers = options.split('|'),
    correct = answers.shift()
  answers.splice((title.length + group) % 3, 0, correct)
  lessons.push({
    group,
    key,
    title,
    why,
    code,
    steps: steps.map((s) => s.split('|')),
    question,
    answers,
    correct,
    reason,
    task,
    priority,
    link: links[key],
  })
}
add(
  0,
  'start',
  'Your first Java program',
  'A flashcard needs a prompt. Start by making one appear on screen. The JDK is the toolkit you install. Its compiler translates your source and its runtime executes the result.',
  `class First {
  public static void main(String[] args) {
    String prompt = "Why Java?";
    System.out.println(prompt);
  }
}
// Save as First.java
// javac First.java
// java First`,
  [
    'Source|First.java|The file holds the instructions. The braces delimit the class and then its main method. In this classic entry point, static means the launcher needs no First object.',
    'Compile|First.class|javac checks the program and writes bytecode. Delete the semicolon after the assignment and the compiler stops here.',
    'Run|Why Java?|The JVM starts main. The variable prompt holds a reference to the text. println prints its contents and advances the line.',
  ],
  'After editing the message, you only run java First again. What appears?',
  'The old message|The new message|A blank line',
  'This two-command workflow runs the class file from your last compilation. The separate command java First.java uses source-file mode.',
  'Install JDK 21 or 25. Check java -version and javac -version. Run the example twice, then change the message and compile again.',
)
add(
  0,
  'basics',
  'Values, types and decisions',
  'Our first rule is simple. A correct answer moves the card up one level. A miss brings it back to zero. A type tells Java which operations make sense.',
  `int level = 2;
boolean remembered = true;
if (remembered) {
  level = level + 1;
} else {
  level = 0;
}
System.out.println(level);`,
  [
    'Before|level = 2|int stores a whole number. A single equals sign assigns the value on the right to the name on the left.',
    'Branch|true|A boolean holds true or false. The condition chooses one block. The else block is skipped this time.',
    'After|level = 3|Read the old 2, add 1, then store 3. The assignment replaces the previous value.',
  ],
  'Set remembered to false with level at 4. What prints?',
  '0|4|5',
  'The else branch assigns zero. A false condition does not leave level unchanged here.',
  'Put the snippet inside main. Try 5 and true. You have just found a missing upper limit. Fix it with Math.min(5, level + 1).',
)
add(
  0,
  'basics',
  'Loops and a running total',
  'A study session contains several answers. One variable can summarize all the answers processed so far. This is the same pattern you will later see in a database count.',
  `boolean[] answers = {true, false, true};
int hits = 0;
for (boolean ok : answers) {
  if (ok) hits++;
}
System.out.println(hits);`,
  [
    'First|hits = 1|An array keeps a fixed number of slots. The enhanced for loop assigns the next element to ok. The first true runs hits++, adding one.',
    'Second|hits = 1|The loop visits false too. It skips the increment, preserving what you already counted.',
    'Third|hits = 2|The last true raises the count. Only after the loop does println run. An empty array would print zero.',
  ],
  'What changes if int hits = 0 moves inside the loop and println stays outside?',
  'It fails to compile|It prints 1|It prints 0',
  'A local name exists only within its enclosing block. The final print cannot see a variable declared inside the loop.',
  'Print ok and hits during each iteration. Then count misses. For an empty array, decide what accuracy should mean before dividing.',
)
add(
  0,
  'args',
  'Methods and the call stack',
  'Put one decision behind a name. A method receives inputs, runs with its own local variables, and can return one result. A call suspends the caller until that result is ready.',
  `static int next(int level, boolean ok) {
  if (!ok) return 0;
  return Math.min(5, level + 1);
}
// Inside main
int level = 4;
int result = next(level, true);`,
  [
    'Caller|level = 4|The call evaluates its arguments. For this int, the method receives a copy of 4. The two variables with the same name are distinct.',
    'Method|next(4, true)|! means logical negation. The early return is skipped. Math.min selects the smaller of 5 and 4 + 1.',
    'Return|result = 5|The method frame goes away. The caller stores 5 in result and still has 4 in level.',
  ],
  'What does next(5, true) return?',
  '5|6|0',
  'The expression considers 6 but selects the cap of 5. Test the boundary itself as well as a normal input.',
  'Make a table of outputs for (0,false), (0,true), (4,true) and (5,true). Hide the method and write it from your table.',
)
add(
  1,
  'oop',
  'Objects and encapsulation',
  'Two cards can share a rule and have different progress. A class describes the state each instance owns and the operations allowed to change it.',
  `class Progress {
  private int level;
  void hit() { level = Math.min(5, level + 1); }
  int level() { return level; }
}
// Inside main
Progress a = new Progress();
Progress b = new Progress();
a.hit();`,
  [
    'Construct|a → A: 0|new creates one object. Its int field starts at zero. A constructor can set other starting values and reject bad ones.',
    'Construct|b → B: 0|This second new creates independent storage. Both objects know the same hit method.',
    'Call|A: 1 · B: 0|The receiver a decides which field changes. private keeps ordinary callers from setting a.level to 900. The method protects the limit.',
  ],
  'Which change would make every Progress share a single level?',
  'Make level static|Make hit public|Add another constructor',
  'A static field belongs to the class. It is a poor place for one learner’s individual progress.',
  'Add miss() to reset the level. Write a check that calling miss on a leaves b unchanged.',
)
add(
  1,
  'args',
  'References and shared objects',
  'If two screens show the same mutable card, editing one can change the other. Trace the reference separately from the object it points to.',
  `Progress a = new Progress();
Progress b = a;
b.hit();
b = new Progress();
System.out.println(a.level());`,
  [
    'Create|a → A|Only one new has run. Label the object A so you can track its identity separately from the variable.',
    'Alias|a, b → A: 1|Assignment copies the reference. Calling b.hit changes the same A that a sees. A method parameter also receives a copy of the reference.',
    'Reassign|b → B: 0|The second new makes another object. Reassigning b changes only its destination. The print through a still reads 1.',
  ],
  'What would b.level() print at the end?',
  '0|1|2',
  'The second object has not received a hit. Reassignment cannot undo the first hit on A.',
  'Draw two arrows for the second line. Then replace the last assignment with a method that only reassigns its parameter. Explain why b still points at A.',
)
add(
  1,
  'record',
  'Records and equality',
  'An immutable snapshot lets us compare before and after. The course API uses a record because a card response is a set of values we want to read together.',
  `record Card(long id, String prompt, int level) {}
Card a = new Card(7, "DI?", 2);
Card b = new Card(7, "DI?", 2);
boolean same = a == b;
boolean equal = a.equals(b);`,
  [
    'First|Card #7|The declaration supplies a constructor and accessors such as a.level(). Each component is final.',
    'Second|Two instances|The two new expressions create distinct objects. For references, == asks whether the references identify the very same object.',
    'Compare|false · true|The generated equals compares the components of records of the same type. Both cards have the same values.',
  ],
  'Create a third Card with id 7 and level 3. Is it equal to a?',
  'No|Yes, the IDs match|Only after saving it',
  'Record equality includes level too. Use the id to track a database identity across versions. A record containing a mutable list is only shallowly immutable.',
  'Open FirstCard.java. Predict whether start == current after a hit and a miss. Explain how two snapshots can have the same level.',
)
add(
  1,
  'di',
  'Interfaces and composition',
  'A review needs a card. It should be possible to get that card from memory during a fast test and from SQL in the real API. Give the two implementations a shared contract.',
  `interface Lookup {
  Card get(long id);
}
class Quiz {
  private final Lookup cards;
  Quiz(Lookup cards) { this.cards = cards; }
  String ask(long id) { return cards.get(id).prompt(); }
}
Quiz quiz = new Quiz(id -> new Card(id, "DI?", 0));`,
  [
    'Contract|Lookup|One method states what the caller can ask. An interface with one abstract method can be implemented with a lambda, the short function on the last line.',
    'Compose|Quiz ← Lookup|The constructor receives an implementation. This is dependency injection in ordinary Java. Quiz has a lookup, so it does not need to inherit from a database class.',
    'Dispatch|ask(7) → DI?|The runtime calls get on the supplied object. A different implementation can execute SQL behind that same method. This is polymorphism.',
  ],
  'Where do you choose the implementation for a test?',
  'At construction|Inside ask|Inside Card',
  'Passing the dependency in makes the choice visible and easy to replace. Avoid an interface if it adds no useful boundary.',
  'Make two Quiz objects with different prompt suppliers. Call ask(7) on both. Then find the equivalent constructor in Reviews.java.',
)
add(
  2,
  'generic',
  'Collections and generics',
  'A review history can repeat an ID. A unique set of topics cannot repeat one. Looking up a card by its ID needs a third operation. Choose a collection by the question you will ask it.',
  `List<Long> history = List.of(7L, 7L, 9L);
Set<Long> unique = new HashSet<>(history);
Map<Long, String> prompts = new HashMap<>();
prompts.put(7L, "DI?");
prompts.put(7L, "What is DI?");`,
  [
    'List|[7, 7, 9]|List preserves order and duplicates. Long is the boxed reference type for long. The type argument catches an attempt to add a String at compile time.',
    'Set|2 unique IDs|A HashSet uses equality and hashing to represent each distinct ID once. Its iteration order is unspecified.',
    'Map|7 → What is DI?|A map associates each key with a value. Putting the same key again replaces its previous value. Use 7L because Integer and Long keys differ.',
  ],
  'How many entries are in prompts?',
  '1|2|3',
  'Both puts use the same Long key. List.of also returns an unmodifiable list. Make an ArrayList when appending is required.',
  'Count attempts by ID with Map<Long,Integer>. Loop over history and call counts.merge(id, 1, Integer::sum). Explain why the result for 7L is 2.',
)
add(
  2,
  'stream',
  'Lambdas and stream pipelines',
  'Which cards need more practice? First picture a loop with a condition. A stream names the selection and transformation separately, keeping the original collection available.',
  `List<Integer> levels = List.of(0, 3, 1);
var next = levels.stream()
    .filter(n -> n < 2)
    .map(n -> n + 1)
    .toList();`,
  [
    'Source|0, 3, 1|stream creates a pipeline. The lambda parameter n represents one element at a time. var still has a definite type inferred by the compiler.',
    'Filter|0 and 1 pass|The predicate must return a boolean. Three fails. Intermediate operations are lazy, so this description is a logical view of the stages.',
    'Collect|[1, 2]|toList triggers traversal. Each survivor becomes one larger. The source still contains 0, 3 and 1.',
  ],
  'Swap map and filter. Which values reach the end?',
  '[1]|[1, 2]|[0, 1]',
  'Mapping first yields 1, 4 and 2. Only 1 is strictly below 2. Pipeline order changes the question.',
  'Rewrite this as a for loop. Then insert a level of 2 into the source and check both versions agree.',
  'Important',
)
add(
  2,
  'error',
  'Missing values and exceptions',
  'A search can legitimately return no card. The storage layer can express absence, while the service decides whether absence should end the operation.',
  `Optional<Card> result = store.find(99L);
Card card = result.orElseThrow(MissingCard::new);
return card.prompt();`,
  [
    'Lookup|ID 99|An Optional is a container for zero or one non-null value. A database connection failure should travel as an error, not an empty result.',
    'No match|Optional.empty|orElseThrow returns a value if present. Otherwise the constructor reference creates the exception only when needed.',
    'Unwind|MissingCard|Normal execution stops before prompt(). The runtime looks up the call stack for a matching handler. Our web layer will turn this exception into a 404.',
  ],
  'What if card 99 exists?',
  'The prompt is returned|An exception is still built|The method returns null',
  'The exception supplier is lazy. MissingCard is unchecked. A checked exception such as IOException must be caught or declared.',
  'Compare a missing row with a disconnected database. Write down why returning a 404 for both would mislead a caller.',
)
add(
  2,
  'junit',
  'Prove the review rule',
  'A test should catch forgetting to cap progress even if you completely rewrite the implementation. Test a result another caller can observe.',
  `@Test void levelStopsAtFive() {
  Card card = new Card(7, "DI?", 5);
  Card next = card.review(true);
  assertEquals(5, next.level());
}`,
  [
    'Arrange|level = 5|Pick the edge of the allowed range. A test starting at 2 would still pass if someone removed the cap.',
    'Act|review(true)|Call the public behavior once. No database, web server or Spring context is necessary for this decision.',
    'Assert|expected 5|JUnit compares the expected value with the returned level. Removing the cap makes the result 6 and the test fails.',
  ],
  'Which extra test catches a rule that always returns 5?',
  'A miss at level 4 resets to 0|A hit at level 5|Repeat the same test',
  'Choose a case where the wrong implementation disagrees with the intended rule. Compute expected values yourself.',
  'Run mvn -Dtest=CardTest test in lab. Remove Math.min in Card.java, run again and read the failure. Restore the rule and rerun.',
)
add(
  3,
  'maven',
  'From files to a build',
  'Our single file now needs a test library, an HTTP server and a database driver. Maven gives everyone the same build instructions. The POM lists dependencies and configures plugins.',
  `# From the lab directory
mvn test
mvn package
java -jar target/recall-1.0.0.jar`,
  [
    'Compile|src/main/java|Maven reads pom.xml and resolves dependencies. The compiler builds production classes. Test-scope libraries like JUnit stay off the production runtime classpath.',
    'Test|src/test/java|The test phase runs selected tests. A failing test normally stops the build before packaging.',
    'Package|recall-1.0.0.jar|package runs earlier phases too. The Boot plugin repackages the jar with its dependencies so java -jar can start it.',
  ],
  'Do you have to run mvn test separately before mvn package?',
  'No|Yes|Only with Spring',
  'package includes the earlier test phase. verify also runs later checks when configured. A successful build alone cannot prove untested behavior.',
  'Open pom.xml. Identify the H2 dependency and the test starter. Run mvn dependency:tree and find the server pulled in by the web starter.',
)
add(
  3,
  'http',
  'HTTP is a conversation',
  'A browser cannot call a Java method directly across the internet. It sends a method, path, headers and sometimes a body. Decide the contract before writing an annotation.',
  `POST /cards HTTP/1.1
Content-Type: application/json

{"prompt":"What is DI?"}

HTTP/1.1 201 Created
Location: /cards/7

{"id":7,"prompt":"What is DI?","level":0}`,
  [
    'Request|POST /cards|POST asks the collection to process a submission. Content-Type tells the receiver to read JSON. In this example the server chooses a fresh ID.',
    'Create|card #7|The server checks the prompt, assigns 7 and saves the card. The client does not set its own starting level.',
    'Response|201 Created|Location identifies the new resource. A later GET /cards/7 reads it. GET should not record a review.',
  ],
  'If a client retries this POST after losing the response, what can happen?',
  'Two cards are created|It always replaces #7|The retry is ignored',
  'Creation here has no deduplication rule. Repeating a PUT that replaces a known resource has an idempotent intended effect. Repeating a review POST can increment twice.',
  'Write the JSON for a successful review. Decide whether it belongs at GET /cards/7 or POST /cards/7/reviews. Predict the result of sending it twice.',
)
add(
  3,
  'sql',
  'Rows, keys and joins',
  'A card can have many review attempts. Repeating the prompt in every attempt makes editing it error-prone. Keep one card and link the attempts by ID.',
  `SELECT c.id, COUNT(r.id) AS attempts
FROM cards c
LEFT JOIN reviews r ON r.card_id = c.id
GROUP BY c.id;`,
  [
    'Cards|7, 8|The primary key identifies one row. Assume card 7 has two attempts and 8 has none. A foreign key keeps reviews tied to existing cards.',
    'Join|7+A, 7+B, 8+∅|The join produces a row per match. LEFT JOIN also keeps a card without a match. The review columns for card 8 are null.',
    'Group|7 → 2, 8 → 0|COUNT(r.id) ignores null review IDs. GROUP BY makes one count per card. COUNT(*) would count the placeholder row for 8 too.',
  ],
  'Replace LEFT JOIN with INNER JOIN. Which card disappears?',
  'Card 8|Card 7|Neither',
  'An inner join requires a matching row on both sides. A new, unreviewed card has no right-side match.',
  'Read schema.sql. Sketch one card with three attempts. Add a second card with none and write the result of both join types.',
)
add(
  3,
  'jdbc',
  'Bind SQL to Java',
  'JDBC lets Java exchange commands and rows with a database driver. Spring’s JdbcClient handles repetitive setup and cleanup. You still decide the query and its expected number of rows.',
  `return db.sql("select id, prompt, level from cards where id = ?")
    .param(id)
    .query(Card.class)
    .optional();`,
  [
    'Bind|id = 7|The question mark is a parameter slot. Supply a value separately from the SQL text. The driver handles the value with the correct type.',
    'Execute|One row|The database compares the key. Because id is a primary key this query has at most one match. A pooled connection can be reused afterwards.',
    'Map|Optional<Card>|Column names align with the record components. One row becomes a Card. No row becomes empty. Multiple rows would violate this single-result contract.',
  ],
  'What if you need every card at level 0?',
  'Return a list|Call optional anyway|Read an arbitrary first row',
  'Level can match several cards. Pick a terminal operation that expresses the expected cardinality, such as list().',
  'Find find() and lock() in JdbcCards. Circle the extra SQL words. Predict why a review needs different behavior from reading.',
)
add(
  4,
  'di',
  'What Spring actually wires',
  'Constructors already express which objects are required. Spring’s application context creates and connects managed objects, called beans. First understand the same wiring written by hand.',
  `// Equivalent manual construction
CardStore store = new JdbcCards(db);
Reviews service = new Reviews(store);
CardsApi api = new CardsApi(service);`,
  [
    'Repository|JdbcCards|A configured JdbcClient supplies database access. During component scanning, @Repository identifies JdbcCards. It implements the CardStore interface.',
    'Service|Reviews|Spring finds the single constructor and supplies a matching CardStore bean. There is no need for @Autowired on this sole constructor.',
    'Controller|CardsApi|The controller receives the service. A request can now travel through this graph. A direct new Reviews call alone would miss Spring’s transaction proxy.',
  ],
  'Two beans implement CardStore and neither is preferred. What can happen?',
  'Ambiguous dependency|Spring always picks the first|Both stores receive every call',
  'A single dependency needs a unique candidate. Use @Qualifier for a particular choice or @Primary for a sensible default.',
  'Temporarily remove @Repository in the lab. Read the first missing dependency message during startup. Restore it and name the three links in order.',
)
add(
  4,
  'scope',
  'One service, many requests',
  'Two learners may hit the same service at once. Spring’s usual singleton scope shares one instance per bean definition in a container. Keep request data in parameters and locals.',
  `// Unsafe design for a shared service
private long currentId;
Card load(long id) {
  currentId = id;
  return store.find(currentId).orElseThrow();
}`,
  [
    'Request A|currentId = 7|A stores its own ID in a field. The thread pauses before reading it back.',
    'Request B|currentId = 9|B uses the very same object. Its assignment replaces A’s ID. A private field is still shared by methods on this instance.',
    'A resumes|Reads card 9|A reads the overwritten field. Passing id directly to find keeps that value local to this invocation. The store still needs its own concurrency guarantees.',
  ],
  'Which value is appropriate as a service field?',
  'A thread-safe store dependency|The active learner ID|The latest request body',
  'Reusing an appropriate dependency avoids per-request state. final prevents reassignment of the reference but does not make the referenced object thread-safe.',
  'Fix the snippet without locks. Draw the same interleaving again using two separate method frames.',
)
add(
  4,
  'auto',
  'What Spring Boot adds',
  'Spring supplies the container. Boot chooses common defaults from the dependencies, settings and beans you already have. A starter groups compatible libraries so you can begin with less setup.',
  `@SpringBootApplication
public class Recall {
  public static void main(String[] args) {
    SpringApplication.run(Recall.class, args);
  }
}`,
  [
    'Launch|Recall.main|SpringApplication prepares the environment and application context. The application class sits in the learn package above the components we want to discover.',
    'Configure|MVC + JDBC|The application annotation brings together configuration, scanning and auto-configuration. Boot checks conditions. Providing your own DataSource can make its default back off.',
    'Serve|Port 8080|The servlet web starter supplies an embedded server. After the context starts, it can accept a request. No separate server installation is needed for this lab.',
  ],
  'Move the controller outside the scanned package tree. What might happen?',
  'The route returns 404|The Java compiler fails|The database deletes rows',
  'A class can compile without being registered as a bean. Check package placement and mappings before blaming the database.',
  'Run mvn spring-boot:run. Locate the server port and the database startup messages. Explain which of them came from the web starter.',
)
add(
  4,
  'config',
  'Configuration without recompiling',
  'The same jar might need a different port on your laptop. Keep deployment-specific choices outside the review algorithm. Boot combines several sources in a defined order.',
  `# application.properties
server.port=8080

# Start from your terminal
java -jar target/recall-1.0.0.jar --server.port=9090`,
  [
    'File|8080|The bundled file supplies a default. The lab also sets server.address to loopback, making it a local exercise.',
    'Override|9090|The command-line property wins over the packaged file in this setup. Use profiles for coherent sets of related options.',
    'Start|127.0.0.1:9090|No compilation was needed. A client still calling 8080 will miss this instance. Check the startup log before debugging a route.',
  ],
  'After restarting without the flag or another override, which port wins?',
  '8080|9090|A random port',
  'The flag affected that launch only. Avoid committing passwords and private connection strings to configuration files.',
  'Run the jar on 9090. Change an HTTP request to match. Explain why an in-memory database loses this exercise’s cards when the process stops.',
  'Important',
)
add(
  5,
  'mvc',
  'From a URL to a method',
  'Trace GET /cards/7. The controller is an adapter between HTTP and a Java call. The service can make the same decision without knowing anything about HTTP.',
  `@RestController
@RequestMapping("/cards")
class CardsApi {
  // reviews is constructor-injected
  @GetMapping("/{id}")
  Card get(@PathVariable long id) {
    return reviews.get(id);
  }
}`,
  [
    'Route|GET /cards/7|The MVC dispatcher finds a matching method and path. The class path /cards combines with the method path /{id}.',
    'Convert|long id = 7|Spring converts the captured text into a long before invoking the method. The service asks the store for a Card.',
    'Serialize|200 + JSON|The return value is written to the response body using a message converter. An API DTO can separate response fields from internal data.',
  ],
  'With this mapping, what happens for GET /cards/abc?',
  '400 before the service|404 from the database|An ID of zero',
  'abc cannot be converted to long. A valid numeric ID with no matching card is a different case.',
  'In the lab, compare GET /cards/abc, GET /cards/999999 and GET /missing. Identify the first layer that can determine each outcome.',
)
add(
  5,
  'valid',
  'Validate a request body',
  'A JSON object can be well-formed and still be a bad request. Validate its shape at the boundary. Keep business decisions like level progression in the domain.',
  `record Create(@NotBlank @Size(max = 160) String prompt) {}

@PostMapping
ResponseEntity<Card> create(@Valid @RequestBody Create request) {
  Card card = reviews.create(request.prompt());
  return ResponseEntity.created(URI.create("/cards/" + card.id())).body(card);
}`,
  [
    'Parse|{"prompt":" "}|The JSON body is converted into the Create record. Malformed JSON would fail even before a valid object could be built.',
    'Validate|Blank text|@Valid asks the validation provider to check the object. @NotBlank rejects a whitespace-only prompt. A length limit alone would allow it.',
    'Stop|400 Bad Request|In this example the controller has no adjacent BindingResult parameter. MVC handles the failed validation before create runs. No insert occurs.',
  ],
  'Why use @NotNull Boolean for remembered instead of primitive boolean?',
  'Distinguish missing from false|Make true impossible|Reduce JSON size',
  'A nullable wrapper can represent an absent value for validation. False is a legitimate answer and must not be rejected.',
  'Send an empty object, a blank prompt and a valid prompt. Predict each response before running the requests.',
)
add(
  5,
  'problem',
  'Errors people can act on',
  'Clients need to distinguish a missing resource from an invalid request or a broken database. Translate known domain failures at the web boundary.',
  `@ExceptionHandler(MissingCard.class)
ProblemDetail missing() {
  return ProblemDetail.forStatusAndDetail(
      HttpStatus.NOT_FOUND, "No such card");
}`,
  [
    'Service|MissingCard|The path contains a valid number. The database is reachable, but find returned empty. The service raises a specific exception.',
    'Handler|Map to 404|MVC looks for a matching exception handler. Here it is local to CardsApi. Use controller advice to share handling across controllers.',
    'Client|No such card|ProblemDetail represents the response. Give callers useful details while keeping stack traces and database internals out of responses.',
  ],
  'Should a failed database connection also use MissingCard?',
  'No|Yes, no row returned|Only on GET',
  'Absence is a known result. A connection failure leaves the result unknown. Treat unexpected server failures separately.',
  'Run the unknownCardIsMissing test. Add an assertion for $.detail and make the test fail by changing the message.',
  'Important',
)
add(
  5,
  'tx',
  'Two writes, one transaction',
  'A successful review changes the level and logs an attempt. If the second write fails after the first has committed, your history contradicts your card. A transaction makes the two writes one unit.',
  `@Transactional
public Card review(long id, boolean remembered) {
  Card before = store.lock(id).orElseThrow(MissingCard::new);
  Card after = before.review(remembered);
  store.saveReview(after, remembered);
  return after;
}`,
  [
    'Begin|Level 2|The controller calls a Spring-managed proxy. It opens a transaction here. SELECT FOR UPDATE locks the target row so competing reviews must wait.',
    'Update|2 → 3 pending|A new record holds level 3. saveReview updates the row, then tries to insert a review. Neither change has committed yet.',
    'Failure|Rollback → 2|Suppose the insert violates a constraint. The unchecked exception escapes the service. With default rollback rules both writes are undone. Success would commit both.',
  ],
  'What if another method calls this.review inside the same bean with no existing transaction?',
  'The proxy can be bypassed|A new transaction always starts|SQL stops compiling',
  'In the usual proxy mode, self-invocation does not pass through the proxy. Also check rollback rules for checked exceptions.',
  'Open failedLogInsertRollsBackLevelChange in ApiTest. Explain why checking the exception alone cannot prove atomicity.',
)
add(
  6,
  'test',
  'Choose the right test',
  'The level calculation can be right while the HTTP mapping is broken. Test the smallest boundary that can expose the failure, then connect the pieces in an integration test.',
  `@SpringBootTest
@AutoConfigureMockMvc
class ApiTest {
  @Autowired MockMvc mvc;
  @Test void missing() throws Exception {
    mvc.perform(get("/cards/999999"))
       .andExpect(status().isNotFound());
  }
}`,
  [
    'Unit|CardTest|Instantiate Card and call review. This catches the wrong rule without starting Spring. It cannot tell whether the URL works.',
    'MVC|MockMvc|A web slice with @WebMvcTest can isolate controllers with collaborators supplied for the test. MockMvc simulates servlet requests without a network port.',
    'Integration|Context + H2|Here the full application context wires the controller, service and repository. The test covers SQL too. An H2 test alone cannot prove another database behaves identically.',
  ],
  'Which test catches an incorrect SQL column name?',
  'Integration using the query|A mocked store|A pure Card test',
  'Only the real query reaches the database. Add tests against the target database before relying on database-specific behavior.',
  'Run mvn test. Identify the three unit checks and four integration checks. Add a case where remembered is missing.',
)
add(
  6,
  'security',
  'Who may read this card?',
  'The local teaching API has no accounts. Before sharing it, establish who the caller is and check access to the actual card. Those are separate decisions.',
  `// A design sketch for a multi-user version
var learner = principal.getName();
return store.findByIdAndOwner(id, learner)
    .orElseThrow(MissingCard::new);`,
  [
    'Identity|Learner A|Spring Security filters run before the controller. A configured authentication mechanism establishes identity. Do not accept an owner value in JSON as proof.',
    'Permission|Card belongs to B|Requiring authentication on the route is only the first check. Scope the query by both ID and the authenticated owner. Apply this to updates too.',
    'Result|No row exposed|This design returns a missing resource for inaccessible rows. Choose a consistent policy and test both allowed and denied cases.',
  ],
  'Learner A sends B’s ID in a request. Which decision matters?',
  'Does A own this card?|Is the ID numeric?|Is A signed in only?',
  'A valid identifier says nothing about permission. This lesson describes an extension. Keep the provided unauthenticated lab bound to localhost.',
  'Design tests for an anonymous user, an owner and a different learner. State which data must remain unchanged after a denied review.',
)
add(
  6,
  'jpa',
  'When to learn JPA',
  'After you can trace SQL, Spring Data JPA becomes easier to evaluate. You describe a repository for a mapped entity. The persistence provider translates operations into database work.',
  `// Separate extension with a mapped CardEntity
interface Cards extends JpaRepository<CardEntity, Long> {
  List<CardEntity> findByLevel(int level);
}`,
  [
    'Contract|findByLevel(0)|The repository specifies the entity and its identifier type. Spring Data interprets the method name using properties of that entity.',
    'Provider|Query by level|The persistence provider runs a query. Managed entities have a lifecycle. They serve a different purpose from the immutable response records in our lab.',
    'Inspect|Count queries|Accessing lazy associations once per returned card can create many additional queries. Inspect generated SQL before deciding whether the convenience is worthwhile.',
  ],
  'Will a repository method remove the need to understand joins?',
  'No|Always|Only with H2',
  'Fetching strategies still decide how much data is loaded and how often. A derived method is helpful for simple lookups.',
  'Write the equivalent SQL for findByLevel. Decide which columns an overview screen really needs.',
  'Later',
)
add(
  6,
  'health',
  'Run and diagnose the API',
  'Finish by running the packaged application, making a request and tracing a failure. A running process can still fail a real workflow.',
  `mvn verify
java -jar target/recall-1.0.0.jar
# From a second terminal, after creating card 1
curl http://127.0.0.1:8080/cards/1`,
  [
    'Build|Verified jar|verify runs earlier phases and any additional configured checks. Check the test summary and keep the artifact you actually tested.',
    'Launch|Listening|Verify the active port and database configuration. The lab uses an in-memory H2 database. Restarting the process intentionally clears its data.',
    'Observe|GET → 200|Test a real create, review and read. For production, plan durable storage, migrations, backups, useful logs and health monitoring. Boot Actuator is an optional dependency.',
  ],
  'The server responds but every new card disappears on restart. What should you inspect first?',
  'Database URL and storage|Controller name|Java loop syntax',
  'In-memory storage is tied to the process. A health check can succeed even if the storage choice is wrong for your goal.',
  'Build a due-cards endpoint yourself. Define due, write a failing test, implement the SQL and API, then explain your request path without looking at the code.',
  'Important',
)

export default lessons
