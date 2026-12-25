const spec = 'https://docs.oracle.com/javase/specs/jls/se25/html/'
const docs = 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/'
const sql = 'https://www.postgresql.org/docs/current/'
function note(title, why, detail, question, answer, link) {
  const body = detail.includes('~')
    ? { table: detail.split('|').map((r) => r.split('~')) }
    : { code: detail }
  return { title, why, ...body, question, answer, link }
}
export const essentials = {
  methods: note(
    'Reading a method declaration',
    'A method has a name, a return type, parameters and a body. A call supplies arguments. Java checks their types and selects an applicable method before the program runs.',
    'Part~Meaning|Access modifier~Where the method is visible|static~The call belongs to the class|Return type~The value the caller receives, or void|Parameter list~Ordered inputs, each with a type and a local name|throws~Exceptions a caller may need to handle|return~Exits the method and can supply the result',
    'What counts as a signature?',
    'For ordinary non-generic methods, the signature consists of the name and ordered parameter types. Parameter names, return type, access level and throws do not distinguish overloads. An instance method also has a receiver, available inside the body as this. A static method has no current instance.',
    spec + 'jls-8.html#jls-8.4',
  ),
  operators: note(
    'Operators and numeric promotion',
    'Precedence decides how an expression groups. Evaluation order decides which operand runs first. Parentheses override precedence. Most binary operators of equal precedence group from the left. Assignment groups from the right.',
    'High to low~Operation|postfix ++ and --~Use current value, then update|prefix ++ and --, !~Update first, logical negation|* / % then + and −~Multiply, divide, remainder, then add or subtract|<< >> >>>~Left shift, signed and unsigned right shift|< <= > >= instanceof~Comparison and type test|== !=~Equality and inequality|& then ^ then OR~Bitwise or eager boolean operations|&& then logical OR~Conditional evaluation|? : then assignment~Conditional value, then store',
    'Why byte + byte produces int',
    'Binary numeric promotion usually converts byte, short and char operands to int before arithmetic. A compound assignment such as b += 1 includes a conversion back to the type of b. That conversion may silently discard high bits.',
    spec + 'jls-15.html',
  ),
  object: note(
    'Object and identity',
    'Every class ultimately extends Object. The inherited equality test uses identity. A value type usually overrides equals and hashCode together. Records generate both from their components.',
    'Method~Contract|equals~Reflexive, symmetric, transitive and consistent. False for null.|hashCode~Equal objects must have equal hashes. Collisions are possible.|toString~Text for diagnostics. Exclude sensitive fields.|getClass~Runtime class of the object|clone~Default implementation makes a shallow copy for Cloneable objects.|wait~Releases this monitor and waits. Recheck the condition on return.|notify / notifyAll~Wake one or all waiters. They must reacquire the monitor.',
    'Why a record can still change',
    'A final component reference can point at a mutable list. Defensively copy the list in the constructor with List.copyOf. This protects the structure of the list. Mutable elements still need their own protection.',
    docs + 'java/lang/Object.html',
  ),
  oop: note(
    'Encapsulation, inheritance and polymorphism',
    'Encapsulation means a class controls changes to its own state. An invariant is a condition that must remain true after every public operation. A private field with an unrestricted setter can still break that invariant.',
    'Term~Design meaning|Abstraction~Expose the operations a caller needs, keeping implementation details internal.|Inheritance~A subclass inherits behavior from one superclass and can specialize it.|Interface~A contract that several unrelated classes can implement.|Polymorphism~The same method call through a common type can run different implementations.|Composition~An object delegates part of its work to another object that it holds.',
    'Where inheritance breaks a contract',
    'If a repository promises that a successful save is durable, a subclass that only stores values in memory breaks that promise. The signature still compiles. Substitutability also requires preserving documented behavior, including failure conditions.',
    spec + 'jls-8.html',
  ),
  constructors: note(
    'Constructor chaining and initialization',
    'Every new instance starts with default field values. Constructor chaining connects the selected constructor to a superclass constructor. Within a class, field initializers and instance initializer blocks run in source order before the remaining constructor body.',
    `class Parent {
    Parent() { print(); }
    void print() { }
}
class Child extends Parent {
    int count = 7;
    @Override void print() { System.out.println(count); }
}
// new Child() prints 0`,
    'Why calling an override here is unsafe',
    'The receiver is already a Child when Parent calls print. Dynamic dispatch reaches the child implementation before its initializer has run. Keep constructors independent of overridable behavior. this(...) delegates within a class. super(...) selects a parent constructor.',
    spec + 'jls-12.html#jls-12.5',
  ),
  dispatch: note(
    'How an overload wins',
    'The compiler first considers fixed-arity calls without boxing or unboxing. It then considers loose invocation, which permits both. Variable arity is the last phase. Within the first successful phase it seeks the most specific applicable method.',
    `static String pick(long n)    { return "long"; }
static String pick(Integer n) { return "boxed"; }
static String pick(int... n)  { return "array"; }

pick(1);                   // "long"
pick(Integer.valueOf(1));  // "boxed"
pick(1, 2);                // "array"`,
    'What makes a call ambiguous?',
    'With overloads accepting String and Integer, null can be passed to either. Neither type is more specific than the other. The call fails at compile time. A typed variable or explicit cast supplies the missing information.',
    spec + 'jls-15.html#jls-15.12',
  ),
  types: note(
    'Generic classes and type parameters',
    'A type parameter represents a type chosen by the caller. In List<String>, String replaces the element type. Type checking prevents inserting an Integer through that reference. Primitive values use wrapper types as generic arguments.',
    `static <T extends Comparable<? super T>>
T larger(T a, T b) {
    return a.compareTo(b) >= 0 ? a : b;
}`,
    'Reading the bound from the inside out',
    'Comparable supplies compareTo. The argument may be T or a supertype that accepts T. The bound guarantees that a can compare itself with b. The first T inside angle brackets declares the type parameter. The T before larger is the return type. A raw List removes checks and can move a type error to a later read.',
    spec + 'jls-4.html',
  ),
  fun: note(
    'Functional interfaces and method references',
    'A functional interface has one abstract operation after inheritance and the rules for Object methods are considered. It may also have static and default methods. @FunctionalInterface makes the compiler verify the contract.',
    'Interface~Method~Meaning|Predicate<T>~test(T)~T to boolean|Function<T,R>~apply(T)~T to R|Consumer<T>~accept(T)~T to void|Supplier<T>~get()~No input to T|UnaryOperator<T>~apply(T)~T to T|BinaryOperator<T>~apply(T,T)~Two T values to T|Runnable~run()~No input or result',
    'Bound and unbound references',
    'String::length needs a String supplied as the receiver and can implement ToIntFunction<String>. A reference such as text::length already has its receiver and can implement IntSupplier. A constructor reference such as ArrayList::new creates a new instance when called.',
    docs + 'java/util/function/package-summary.html',
  ),
  errors: note(
    'Checked and unchecked failures',
    'Throwable is the parent of Error and Exception. RuntimeException is a branch of Exception. Error and RuntimeException, including their subclasses, are unchecked. Other Throwable types are checked.',
    'Mechanism~Effect|throw~Signals a particular exception object now|throws~Declares what may leave a method|catch~Handles the first compatible exception type|finally~Runs when control leaves the protected code in normal execution or unwinding|try with resources~Closes acquired resources in reverse order',
    'What belongs in an error response?',
    'A malformed request may map to 400. Missing data may map to 404. An unavailable dependency may justify 503. Preserve the original cause in internal diagnostics. Expose a stable error code and a safe message to the caller. A return from finally can discard an exception and hide a failure.',
    spec + 'jls-11.html',
  ),
  complexity: note(
    'How to calculate complexity',
    'Define the input first. Let n be the number of elements. Count how often the dominant operation can run as n grows. Auxiliary space counts temporary storage, including recursive calls. State separately whether you count the output.',
    'Growth~Typical work~At n = 1,024, roughly|O(1)~One indexed read~1|O(log n)~Halve the remaining range~10 halvings|O(n)~Scan once~1,024|O(n log n)~Linear work at each split level~10,240|O(n²)~Every ordered pair~1,048,576|O(2ⁿ)~Include or exclude~2¹⁰²⁴ subsets',
    'Why two loops can still be linear',
    'If the right boundary advances n times and the left boundary only moves forward, all executions of the inner loop together cost at most n left moves. That gives at most 2n boundary moves. A hash table adds an expected constant cost per lookup under normal hashing assumptions.',
    'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/',
  ),
  sort: note(
    'Sorting choices and stability',
    'A stable sort preserves the input order of elements that compare equal. It matters when a list is already ordered by a secondary key. In Java, a comparator can express both keys explicitly with thenComparing.',
    'Algorithm~Time~Extra space~Stable¹|Insertion~O(n²), best O(n)~O(1)~Yes|Selection~O(n²)~O(1)~No|Merge on arrays~O(n log n)~O(n)~Yes|Quick, random pivot~Expected O(n log n), worst O(n²)~Expected O(log n) stack~No|Heap~O(n log n)~O(1)~No|Counting~O(n + k)~O(n + k)~Yes¹',
    'Which details are implementation choices?',
    'These are typical implementations. Counting sort is stable when equal items are placed in input order, and k is the key range. Arrays.sort on object arrays guarantees stability. A comparator must be transitive. Use Integer.compare to avoid overflow when comparing extreme integers.',
    docs + 'java/util/Arrays.html',
  ),
  sql: note(
    'SQL statements and joins',
    'A table holds rows. A primary key identifies a row and a foreign key links rows. A transaction groups changes into a single unit of work. SELECT reads data. INSERT, UPDATE and DELETE change it. CREATE and ALTER define or change the schema.',
    'Join~Which rows remain|INNER~Matching pairs only|LEFT~Every left row, with nulls for missing right values|RIGHT~Every right row, with nulls for missing left values|FULL~All matches plus unmatched rows on both sides|CROSS~Every pair, giving m × n rows',
    'Why the filter position changes a LEFT JOIN',
    'A condition on the right table in ON limits which rows match. A condition such as WHERE review.passed = true runs after the join. Unmatched rows have null there, so the condition removes them. Keep that filter in ON when every card must remain in the result.',
    sql + 'queries-table-expressions.html',
  ),
  acid: note(
    'ACID and concurrent reads',
    'Atomicity groups changes so a failure can undo all of them. Consistency depends on constraints and application rules preserving valid state. Isolation governs interference between transactions. Durability protects committed changes according to the configured storage guarantees.',
    'Anomaly~What changes|Dirty read~A transaction reads an uncommitted change.|Non-repeatable read~Reading the same row twice returns different committed values.|Phantom~The set of rows matching a condition changes.|Lost update~One write overwrites another calculation based on stale data.|Write skew~Transactions update different rows and jointly violate a rule.',
    'Why a transaction alone can be insufficient',
    'Two transactions each see two doctors available and each removes a different doctor from duty. Each local decision leaves one person available, yet together they leave zero. A serializable transaction with retries or a shared locking protocol can preserve the rule.',
    sql + 'transaction-iso.html',
  ),
  design: note(
    'SOLID in a Spring service',
    'The five principles describe how responsibilities and dependencies affect change. A useful review starts by identifying the specific change that would force several unrelated classes to be edited.',
    'Principle~What it means in a service|Single responsibility~Keep HTTP mapping separate from business policy.|Open / closed~Add a new policy through an existing contract if variation is expected.|Liskov substitution~Each implementation must preserve the contract, including failure behavior.|Interface segregation~A query service should only depend on the read operations it uses.|Dependency inversion~The core policy depends on a storage interface. An adapter supplies the database details.',
    'Common patterns in the framework',
    'A Strategy supplies interchangeable behavior. A Factory creates objects. A Proxy intercepts a call for transactions or authorization. An Adapter translates an external API to a local contract. A Spring singleton is scoped to its bean definition within a container. More than one instance of a class can exist.',
    'https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html',
  ),
  threads: note(
    'Thread states and scheduling',
    'A thread is an independently scheduled path of execution. The JVM reports six states. A snapshot shows where a thread was at one instant. Multiple snapshots help distinguish a temporary wait from a sustained block.',
    'State~What it means|NEW~Created, start has not run|RUNNABLE~Executing or eligible to execute in the JVM|BLOCKED~Waiting to acquire an intrinsic monitor|WAITING~Waiting indefinitely for another action|TIMED_WAITING~Waiting with a time limit, including sleep|TERMINATED~The run method completed normally or failed',
    'sleep, wait and join',
    'sleep pauses the calling thread while retaining its monitors. Object.wait requires ownership and releases the specified monitor while waiting. join waits for another thread to terminate. A thread parked for a ReentrantLock may show WAITING even though it is waiting for a lock.',
    docs + 'java/lang/Thread.State.html',
  ),
  junit: note(
    'A regression test that checks rollback',
    'The contract is that a failed review must leave the stored level unchanged. The test must exercise the real transaction boundary. A mock of the repository cannot prove that the database rolled back.',
    `@Test
void failedReviewLeavesLevelUnchanged() {
    long id = fixtures.cardAtLevel(2);
    fixtures.failNextReviewInsert();

    assertThrows(ReviewException.class,
        () -> service.recordHit(id));

    assertEquals(2, jdbcLevel(id));
    assertEquals(0, jdbcReviewCount(id));
}`,
    'What would make this test pass for the wrong reason?',
    'This is a test sketch. The fixture must fail on the second write after the first succeeded. Use a proxied service and committed setup. Read back through a fresh transaction. A surrounding test transaction can mask the real boundary. Include a successful case to prove the insert and update normally happen.',
    'https://docs.spring.io/spring-framework/reference/testing/testcontext-framework/tx.html',
  ),
}
