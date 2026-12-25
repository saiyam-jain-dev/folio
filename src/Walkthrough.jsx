import React from 'react'
import { ArrowRight } from 'lucide-react'
// Preserve diagrams embedded in older user notes.
const steps = [
  [
    [
      'Source',
      'First.java',
      'The file holds the instructions. The braces delimit the class and then its main method. In this classic entry point, static means the launcher needs no First object.',
    ],
    [
      'Compile',
      'First.class',
      'javac checks the program and writes bytecode. Delete the semicolon after the assignment and the compiler stops here.',
    ],
    [
      'Run',
      'Why Java?',
      'The JVM starts main. The variable prompt holds a reference to the text. println prints its contents and advances the line.',
    ],
  ],
  [
    [
      'Before',
      'level = 2',
      'int stores a whole number. A single equals sign assigns the value on the right to the name on the left.',
    ],
    [
      'Branch',
      'true',
      'A boolean holds true or false. The condition chooses one block. The else block is skipped this time.',
    ],
    [
      'After',
      'level = 3',
      'Read the old 2, add 1, then store 3. The assignment replaces the previous value.',
    ],
  ],
  [
    [
      'First',
      'hits = 1',
      'An array keeps a fixed number of slots. The enhanced for loop assigns the next element to ok. The first true runs hits++, adding one.',
    ],
    [
      'Second',
      'hits = 1',
      'The loop visits false too. It skips the increment, preserving what you already counted.',
    ],
    [
      'Third',
      'hits = 2',
      'The last true raises the count. Only after the loop does println run. An empty array would print zero.',
    ],
  ],
  [
    [
      'Caller',
      'level = 4',
      'The call evaluates its arguments. For this int, the method receives a copy of 4. The two variables with the same name are distinct.',
    ],
    [
      'Method',
      'next(4, true)',
      '! means logical negation. The early return is skipped. Math.min selects the smaller of 5 and 4 + 1.',
    ],
    [
      'Return',
      'result = 5',
      'The method frame goes away. The caller stores 5 in result and still has 4 in level.',
    ],
  ],
  [
    [
      'Construct',
      'a → A: 0',
      'new creates one object. Its int field starts at zero. A constructor can set other starting values and reject bad ones.',
    ],
    [
      'Construct',
      'b → B: 0',
      'This second new creates independent storage. Both objects know the same hit method.',
    ],
    [
      'Call',
      'A: 1 · B: 0',
      'The receiver a decides which field changes. private keeps ordinary callers from setting a.level to 900. The method protects the limit.',
    ],
  ],
  [
    [
      'Create',
      'a → A',
      'Only one new has run. Label the object A so you can track its identity separately from the variable.',
    ],
    [
      'Alias',
      'a, b → A: 1',
      'Assignment copies the reference. Calling b.hit changes the same A that a sees. A method parameter also receives a copy of the reference.',
    ],
    [
      'Reassign',
      'b → B: 0',
      'The second new makes another object. Reassigning b changes only its destination. The print through a still reads 1.',
    ],
  ],
  [
    [
      'First',
      'Card #7',
      'The declaration supplies a constructor and accessors such as a.level(). Each component is final.',
    ],
    [
      'Second',
      'Two instances',
      'The two new expressions create distinct objects. For references, == asks whether the references identify the very same object.',
    ],
    [
      'Compare',
      'false · true',
      'The generated equals compares the components of records of the same type. Both cards have the same values.',
    ],
  ],
  [
    [
      'Contract',
      'Lookup',
      'One method states what the caller can ask. An interface with one abstract method can be implemented with a lambda, the short function on the last line.',
    ],
    [
      'Compose',
      'Quiz ← Lookup',
      'The constructor receives an implementation. This is dependency injection in ordinary Java. Quiz has a lookup, so it does not need to inherit from a database class.',
    ],
    [
      'Dispatch',
      'ask(7) → DI?',
      'The runtime calls get on the supplied object. A different implementation can execute SQL behind that same method. This is polymorphism.',
    ],
  ],
  [
    [
      'List',
      '[7, 7, 9]',
      'List preserves order and duplicates. Long is the boxed reference type for long. The type argument catches an attempt to add a String at compile time.',
    ],
    [
      'Set',
      '2 unique IDs',
      'A HashSet uses equality and hashing to represent each distinct ID once. Its iteration order is unspecified.',
    ],
    [
      'Map',
      '7 → What is DI?',
      'A map associates each key with a value. Putting the same key again replaces its previous value. Use 7L because Integer and Long keys differ.',
    ],
  ],
  [
    [
      'Source',
      '0, 3, 1',
      'stream creates a pipeline. The lambda parameter n represents one element at a time. var still has a definite type inferred by the compiler.',
    ],
    [
      'Filter',
      '0 and 1 pass',
      'The predicate must return a boolean. Three fails. Intermediate operations are lazy, so this description is a logical view of the stages.',
    ],
    [
      'Collect',
      '[1, 2]',
      'toList triggers traversal. Each survivor becomes one larger. The source still contains 0, 3 and 1.',
    ],
  ],
  [
    [
      'Lookup',
      'ID 99',
      'An Optional is a container for zero or one non-null value. A database connection failure should travel as an error, not an empty result.',
    ],
    [
      'No match',
      'Optional.empty',
      'orElseThrow returns a value if present. Otherwise the constructor reference creates the exception only when needed.',
    ],
    [
      'Unwind',
      'MissingCard',
      'Normal execution stops before prompt(). The runtime looks up the call stack for a matching handler. Our web layer will turn this exception into a 404.',
    ],
  ],
  [
    [
      'Arrange',
      'level = 5',
      'Pick the edge of the allowed range. A test starting at 2 would still pass if someone removed the cap.',
    ],
    [
      'Act',
      'review(true)',
      'Call the public behavior once. No database, web server or Spring context is necessary for this decision.',
    ],
    [
      'Assert',
      'expected 5',
      'JUnit compares the expected value with the returned level. Removing the cap makes the result 6 and the test fails.',
    ],
  ],
  [
    [
      'Compile',
      'src/main/java',
      'Maven reads pom.xml and resolves dependencies. The compiler builds production classes. Test-scope libraries like JUnit stay off the production runtime classpath.',
    ],
    [
      'Test',
      'src/test/java',
      'The test phase runs selected tests. A failing test normally stops the build before packaging.',
    ],
    [
      'Package',
      'recall-1.0.0.jar',
      'package runs earlier phases too. The Boot plugin repackages the jar with its dependencies so java -jar can start it.',
    ],
  ],
  [
    [
      'Request',
      'POST /cards',
      'POST asks the collection to process a submission. Content-Type tells the receiver to read JSON. In this example the server chooses a fresh ID.',
    ],
    [
      'Create',
      'card #7',
      'The server checks the prompt, assigns 7 and saves the card. The client does not set its own starting level.',
    ],
    [
      'Response',
      '201 Created',
      'Location identifies the new resource. A later GET /cards/7 reads it. GET should not record a review.',
    ],
  ],
  [
    [
      'Cards',
      '7, 8',
      'The primary key identifies one row. Assume card 7 has two attempts and 8 has none. A foreign key keeps reviews tied to existing cards.',
    ],
    [
      'Join',
      '7+A, 7+B, 8+∅',
      'The join produces a row per match. LEFT JOIN also keeps a card without a match. The review columns for card 8 are null.',
    ],
    [
      'Group',
      '7 → 2, 8 → 0',
      'COUNT(r.id) ignores null review IDs. GROUP BY makes one count per card. COUNT(*) would count the placeholder row for 8 too.',
    ],
  ],
  [
    [
      'Bind',
      'id = 7',
      'The question mark is a parameter slot. Supply a value separately from the SQL text. The driver handles the value with the correct type.',
    ],
    [
      'Execute',
      'One row',
      'The database compares the key. Because id is a primary key this query has at most one match. A pooled connection can be reused afterwards.',
    ],
    [
      'Map',
      'Optional<Card>',
      'Column names align with the record components. One row becomes a Card. No row becomes empty. Multiple rows would violate this single-result contract.',
    ],
  ],
  [
    [
      'Repository',
      'JdbcCards',
      'A configured JdbcClient supplies database access. During component scanning, @Repository identifies JdbcCards. It implements the CardStore interface.',
    ],
    [
      'Service',
      'Reviews',
      'Spring finds the single constructor and supplies a matching CardStore bean. There is no need for @Autowired on this sole constructor.',
    ],
    [
      'Controller',
      'CardsApi',
      'The controller receives the service. A request can now travel through this graph. A direct new Reviews call alone would miss Spring’s transaction proxy.',
    ],
  ],
  [
    [
      'Request A',
      'currentId = 7',
      'A stores its own ID in a field. The thread pauses before reading it back.',
    ],
    [
      'Request B',
      'currentId = 9',
      'B uses the very same object. Its assignment replaces A’s ID. A private field is still shared by methods on this instance.',
    ],
    [
      'A resumes',
      'Reads card 9',
      'A reads the overwritten field. Passing id directly to find keeps that value local to this invocation. The store still needs its own concurrency guarantees.',
    ],
  ],
  [
    [
      'Launch',
      'Recall.main',
      'SpringApplication prepares the environment and application context. The application class sits in the learn package above the components we want to discover.',
    ],
    [
      'Configure',
      'MVC + JDBC',
      'The application annotation brings together configuration, scanning and auto-configuration. Boot checks conditions. Providing your own DataSource can make its default back off.',
    ],
    [
      'Serve',
      'Port 8080',
      'The servlet web starter supplies an embedded server. After the context starts, it can accept a request. No separate server installation is needed for this lab.',
    ],
  ],
  [
    [
      'File',
      '8080',
      'The bundled file supplies a default. The lab also sets server.address to loopback, making it a local exercise.',
    ],
    [
      'Override',
      '9090',
      'The command-line property wins over the packaged file in this setup. Use profiles for coherent sets of related options.',
    ],
    [
      'Start',
      '127.0.0.1:9090',
      'No compilation was needed. A client still calling 8080 will miss this instance. Check the startup log before debugging a route.',
    ],
  ],
  [
    [
      'Route',
      'GET /cards/7',
      'The MVC dispatcher finds a matching method and path. The class path /cards combines with the method path /{id}.',
    ],
    [
      'Convert',
      'long id = 7',
      'Spring converts the captured text into a long before invoking the method. The service asks the store for a Card.',
    ],
    [
      'Serialize',
      '200 + JSON',
      'The return value is written to the response body using a message converter. An API DTO can separate response fields from internal data.',
    ],
  ],
  [
    [
      'Parse',
      '{"prompt":" "}',
      'The JSON body is converted into the Create record. Malformed JSON would fail even before a valid object could be built.',
    ],
    [
      'Validate',
      'Blank text',
      '@Valid asks the validation provider to check the object. @NotBlank rejects a whitespace-only prompt. A length limit alone would allow it.',
    ],
    [
      'Stop',
      '400 Bad Request',
      'In this example the controller has no adjacent BindingResult parameter. MVC handles the failed validation before create runs. No insert occurs.',
    ],
  ],
  [
    [
      'Service',
      'MissingCard',
      'The path contains a valid number. The database is reachable, but find returned empty. The service raises a specific exception.',
    ],
    [
      'Handler',
      'Map to 404',
      'MVC looks for a matching exception handler. Here it is local to CardsApi. Use controller advice to share handling across controllers.',
    ],
    [
      'Client',
      'No such card',
      'ProblemDetail represents the response. Give callers useful details while keeping stack traces and database internals out of responses.',
    ],
  ],
  [
    [
      'Begin',
      'Level 2',
      'The controller calls a Spring-managed proxy. It opens a transaction here. SELECT FOR UPDATE locks the target row so competing reviews must wait.',
    ],
    [
      'Update',
      '2 → 3 pending',
      'A new record holds level 3. saveReview updates the row, then tries to insert a review. Neither change has committed yet.',
    ],
    [
      'Failure',
      'Rollback → 2',
      'Suppose the insert violates a constraint. The unchecked exception escapes the service. With default rollback rules both writes are undone. Success would commit both.',
    ],
  ],
  [
    [
      'Unit',
      'CardTest',
      'Instantiate Card and call review. This catches the wrong rule without starting Spring. It cannot tell whether the URL works.',
    ],
    [
      'MVC',
      'MockMvc',
      'A web slice with @WebMvcTest can isolate controllers with collaborators supplied for the test. MockMvc simulates servlet requests without a network port.',
    ],
    [
      'Integration',
      'Context + H2',
      'Here the full application context wires the controller, service and repository. The test covers SQL too. An H2 test alone cannot prove another database behaves identically.',
    ],
  ],
  [
    [
      'Identity',
      'Learner A',
      'Spring Security filters run before the controller. A configured authentication mechanism establishes identity. Do not accept an owner value in JSON as proof.',
    ],
    [
      'Permission',
      'Card belongs to B',
      'Requiring authentication on the route is only the first check. Scope the query by both ID and the authenticated owner. Apply this to updates too.',
    ],
    [
      'Result',
      'No row exposed',
      'This design returns a missing resource for inaccessible rows. Choose a consistent policy and test both allowed and denied cases.',
    ],
  ],
  [
    [
      'Contract',
      'findByLevel(0)',
      'The repository specifies the entity and its identifier type. Spring Data interprets the method name using properties of that entity.',
    ],
    [
      'Provider',
      'Query by level',
      'The persistence provider runs a query. Managed entities have a lifecycle. They serve a different purpose from the immutable response records in our lab.',
    ],
    [
      'Inspect',
      'Count queries',
      'Accessing lazy associations once per returned card can create many additional queries. Inspect generated SQL before deciding whether the convenience is worthwhile.',
    ],
  ],
  [
    [
      'Build',
      'Verified jar',
      'verify runs earlier phases and any additional configured checks. Check the test summary and keep the artifact you actually tested.',
    ],
    [
      'Launch',
      'Listening',
      'Verify the active port and database configuration. The lab uses an in-memory H2 database. Restarting the process intentionally clears its data.',
    ],
    [
      'Observe',
      'GET → 200',
      'Test a real create, review and read. For production, plan durable storage, migrations, backups, useful logs and health monitoring. Boot Actuator is an optional dependency.',
    ],
  ],
]
export function Flow({ index, launch }) {
  if (!steps[index]) return null
  return (
    <button className="lessonflow" onClick={() => launch(index)} title="Read Java notes">
      {steps[index].map(([name, val], i) => (
        <React.Fragment key={i}>
          {i !== 0 && <ArrowRight />}
          <span>
            {name}
            <b>{val}</b>
          </span>
        </React.Fragment>
      ))}
    </button>
  )
}
