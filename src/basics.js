export const basics = {
  "b0": {
    "title": "How a Java program starts",
    "why": "A Java program starts in a method named main. In App.java, the public class is called App. The launcher finds main and runs the statements inside its braces in order.",
    "code": "public class App {\n    public static void main(String[] args) {\n        System.out.println(args.length);\n    }\n}",
    "trace": "",
    "question": "What gets printed",
    "answer": "System.out is the standard output stream. println writes a value followed by a new line. The command passes two arguments. The quotes keep dark blue together, so args.length is 2.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-12.html"
  },
  "b1": {
    "title": "JDK, JVM, bytecode and the classpath",
    "why": "javac checks source code and produces JVM bytecode in .class files. java launches a program on a compatible Java Virtual Machine. The JDK includes the runtime and development tools such as javac, javap and jshell.",
    "code": "javac --release 21 -d out App.java\njava -cp out App\njavap -classpath out -c App",
    "trace": "App.java|App.class|JVM runs main",
    "question": "My build used JDK 25. Why can a Java 21 server reject it?",
    "answer": "A newer class file can use a version the older VM cannot read. --release 21 checks the supported API and language level as well as producing compatible class files. Dependencies must also be compatible.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-12.html",
    "detail": "JDK means Java Development Kit. JVM means Java Virtual Machine. The classpath is the set of locations searched for classes and resources. In the command above, -cp out searches the out directory."
  },
  "b2": {
    "title": "Reading Java syntax",
    "why": "A declaration gives a variable a type and a name. Assignment stores a value in it. A statement usually ends in a semicolon. Names are case sensitive.",
    "code": "",
    "trace": "",
    "question": "Names and files",
    "answer": "The conventional order in a Java file is package declaration, imports, then type declarations. A public top-level class normally belongs in a file with the same spelling and capitalization as the class. Java imports allow shorter names for types.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-3.html",
    "table": [
      [
        "Symbol",
        "Meaning"
      ],
      [
        "{ }",
        "A block of code, or the body of a class or method"
      ],
      [
        "( )",
        "Parameters, call arguments or expression grouping"
      ],
      [
        "[ ]",
        "An array type or access to one array element"
      ],
      [
        ". ",
        "Select a member of a type or object"
      ],
      [
        "= and ==",
        "Assign a value and test equality, respectively"
      ],
      [
        "// and /* */",
        "Single-line and block comments"
      ],
      [
        "Single quotes",
        "One char value"
      ],
      [
        "Double quotes",
        "A string literal"
      ]
    ]
  },
  "b3": {
    "title": "Primitive types and references",
    "why": "Java has eight primitive types. A primitive variable stores a value of its declared type. A reference variable holds a reference to an object or null. String and arrays are reference types.",
    "code": "",
    "trace": "",
    "question": "Why integer division loses the fraction",
    "answer": "The operands determine the operation. In double result = 1 / 2, Java first divides two ints, producing 0. Assignment widens that to 0.0. With 1.0 / 2 the division uses double and produces 0.5. An L suffix marks a long literal and F marks a float.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-4.html",
    "table": [
      [
        "Type",
        "Representation",
        "Wrapper"
      ],
      [
        "byte",
        "8 bits, −128 to 127",
        "Byte"
      ],
      [
        "short",
        "16 bits, −32,768 to 32,767",
        "Short"
      ],
      [
        "int",
        "32 bits, signed",
        "Integer"
      ],
      [
        "long",
        "64 bits, signed",
        "Long"
      ],
      [
        "float",
        "32-bit floating point",
        "Float"
      ],
      [
        "double",
        "64-bit floating point",
        "Double"
      ],
      [
        "char",
        "16-bit UTF-16 code unit, 0 to 65,535",
        "Character"
      ],
      [
        "boolean",
        "true or false, no fixed language size",
        "Boolean"
      ]
    ]
  },
  "b4": {
    "title": "Casts, promotion, overflow and boxing",
    "why": "A widening conversion usually needs no cast, although an integer converted to floating point may lose precision. A narrowing conversion can discard bits or a fractional part. Boxing converts a primitive into a wrapper. Unboxing reads the primitive value back.",
    "code": "int n = 130;\nbyte b = (byte) n;\nInteger empty = null;\n// int x = empty;  // would throw\nlong total = 100_000L * 100_000;\n// 10,000,000,000",
    "trace": "130 as int|keep 8 bits|byte = -126",
    "question": "Why is long total = 100000 * 100000 still risky?",
    "answer": "Multiplying two ints happens in 32 bits. Here the result would wrap to 1,410,065,408 before conversion to long. Widen one operand first or use Math.multiplyExact to detect overflow. For the byte cast, the low 8 bits of 130 represent 130 − 256 = −126. Unboxing null throws NullPointerException.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-5.html"
  },
  "b5": {
    "title": "Operators, short circuits and evaluation order",
    "why": "Java evaluates operands from left to right. Precedence determines grouping. With && the right side runs only if the left is true. With || it runs only if the left is false. This allows a null check to protect a later method call.",
    "code": "String name = null;\nboolean ok = name != null && !name.isBlank();\nint i = 2;\nint before = i++;\nint after = ++i;",
    "trace": "i = 2|before = 2, i = 3|after = 4",
    "question": "What changes if you replace && with & here?",
    "answer": "With boolean operands & evaluates both sides. The second side calls a method on null and throws. || stops on true. Parentheses can make mixed arithmetic, comparisons and conditions clear.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-15.html",
    "detail": "With int i = 2, i++ produces 2 and then stores 3. The next expression ++i stores 4 first and produces 4. At the end, before is 2 and after is 4."
  },
  "b6": {
    "title": "Conditions and switch expressions",
    "why": "Use if for conditions and ranges. Use switch to choose among cases for one value. A switch expression must return a value or throw for every possible input it handles.",
    "code": "int price = switch (size) {\n    case \"S\", \"M\" -> 5;\n    case \"L\" -> { int fee = 3; yield 5 + fee; }\n    default -> throw new IllegalArgumentException();\n};",
    "trace": "size = L|5 + fee|price = 8",
    "question": "How do arrow cases differ from older colon cases?",
    "answer": "Arrow cases do not fall through. Older statement cases can continue without break. yield returns a value from a switch-expression block. A null selector needs explicit handling if null is allowed.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-14.html",
    "detail": "The expression supplies one value to price. In the L branch, yield exits the switch expression with 8. Using return there would attempt to leave the surrounding method."
  },
  "b7": {
    "title": "Loops, boundaries and early exits",
    "why": "A for loop groups initialization, condition and update. A while loop checks its condition first. A do-while loop executes at least once. break exits the loop. continue skips to the next iteration.",
    "code": "",
    "trace": "",
    "question": "Loop boundaries",
    "answer": "For an array of length n, valid indices are 0 through n − 1. A loop using i <= n will attempt one extra access if it reaches n. An enhanced for loop reads each element. Reassigning its loop variable does not replace the element.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-14.html",
    "table": [
      [
        "Form",
        "When to use it"
      ],
      [
        "for (init; test; update)",
        "Index, step size or reverse traversal matters"
      ],
      [
        "for (Type value : values)",
        "Read each element in order"
      ],
      [
        "while (test)",
        "May run zero times"
      ],
      [
        "do { ... } while (test);",
        "Must run once before checking"
      ],
      [
        "break",
        "Exit the nearest enclosing loop or switch"
      ],
      [
        "continue",
        "Skip the rest of this iteration"
      ]
    ]
  },
  "b8": {
    "title": "Arrays, matrices and shallow copies",
    "why": "An array has fixed length and zero-based indexes. An int[][] holds references to int[] rows. The rows can have different lengths. Cloning the outer array copies those references.",
    "code": "int[][] a = {{2, 4}, {9}};\nint[][] b = a.clone();\nb[0][1] = 7;\nSystem.out.println(a[0][1]);",
    "trace": "two outer arrays|row 0 shared|prints 7",
    "question": "Why is a.clone() not an independent matrix?",
    "answer": "Only the outer slots were copied. They still point at the same row arrays. Clone each row for independent primitive rows. A reference element can itself be mutable.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-10.html"
  },
  "b9": {
    "title": "Strings, the pool and StringBuilder",
    "why": "String is immutable. Calling toUpperCase returns a result without modifying the original string. For objects, == compares references. String.equals compares the character sequences.",
    "code": "String a = \"java\";\nString b = new String(a);\na.toUpperCase(java.util.Locale.ROOT);\nSystem.out.println(a.equals(b));\nSystem.out.println(a == b);",
    "trace": "same characters|separate objects|true then false",
    "question": "Why can == seem to work in some string tests?",
    "answer": "Literals with the same content share an interned value. Other equal strings may be distinct. Use equals for content. For repeated appends, one local StringBuilder avoids repeatedly copying growing strings.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/String.html",
    "detail": "The result of toUpperCase is discarded. Both variables still refer to lowercase text. The two comparisons therefore print true and then false."
  },
  "b10": {
    "title": "Passing arguments by value",
    "why": "Java always passes arguments by value. For an object or array, that value is a reference. Both the caller and the method can initially refer to the same object. Assigning a new reference to the parameter does not change the caller’s variable.",
    "code": "static void change(int[] values) {\n    values[0] = 8;\n    values = new int[]{3};\n}\n\nstatic void run() {\n    int[] original = {1};\n    change(original);\n    System.out.println(original[0]); // 8\n}",
    "trace": "",
    "question": "Why the caller still sees 8",
    "answer": "The first assignment writes into the shared array. The second changes only the local parameter. The caller still holds its original reference. A varargs parameter such as int... values is received as an array and must be the last parameter.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-8.html"
  },
  "b11": {
    "title": "Scope, defaults, var and final",
    "why": "Instance and static fields receive default values. Local variables must be assigned before reading. Scope determines where a name is available. An inner block can use a name from the enclosing block.",
    "code": "",
    "trace": "",
    "question": "What final guarantees",
    "answer": "A final variable can be assigned only once. A final reference can still refer to a mutable object. A final method prevents overriding. A final class prevents subclassing. Local var infers a fixed type from the initializer, so bare null gives the compiler too little information.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-16.html",
    "table": [
      [
        "Declaration",
        "Initial value before explicit assignment"
      ],
      [
        "Numeric field",
        "Zero of its declared type"
      ],
      [
        "char field",
        "Code unit zero"
      ],
      [
        "boolean field",
        "false"
      ],
      [
        "Reference field",
        "null"
      ],
      [
        "Array element",
        "The corresponding field default"
      ],
      [
        "Local variable",
        "No automatic default"
      ]
    ]
  },
  "b12": {
    "title": "Objects, constructors and this",
    "why": "A class declares state and behavior. An object is an instance of that class. A constructor initializes the instance and can reject invalid arguments. this identifies the current object.",
    "code": "class Balance {\n    private int cents;\n    Balance(int cents) {\n        if (cents < 0) throw new IllegalArgumentException();\n        this.cents = cents;\n    }\n    int cents() { return cents; }\n}",
    "trace": "new Balance(50)|check 50 ≥ 0|field cents = 50",
    "question": "Does Java still add a no-argument constructor here?",
    "answer": "No. For an ordinary class Java supplies a default constructor only when you declare no constructors. this.cents selects the field. cents alone refers to the parameter here.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-8.html",
    "detail": "A constructor has the class name and no return type. Writing void Balance(int cents) would declare a method. It would no longer initialize objects automatically."
  },
  "b13": {
    "title": "Access modifiers, packages and imports",
    "why": "An access modifier controls which code can use a type or member. A package groups related types. An import only shortens the name used in source code.",
    "code": "",
    "trace": "",
    "question": "Package and module boundaries",
    "answer": "With no access modifier, a member is package-private. Outside the package, a subclass can use an inherited protected instance member through itself or a qualifying subclass reference. Importing a class grants no extra access. Named modules must also expose the package to the caller.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-6.html",
    "table": [
      [
        "Access",
        "Same class",
        "Same package",
        "Subclass outside",
        "Others"
      ],
      [
        "private",
        "Yes",
        "No",
        "No",
        "No"
      ],
      [
        "Package",
        "Yes",
        "Yes",
        "No",
        "No"
      ],
      [
        "protected",
        "Yes",
        "Yes",
        "Limited",
        "No"
      ],
      [
        "public",
        "Yes",
        "Yes",
        "Yes",
        "Yes"
      ]
    ]
  },
  "b14": {
    "title": "Overloading and overriding",
    "why": "Two decisions happen at different times. The compiler picks an available signature from declared types. For an overridable instance method, the actual object picks the implementation at run time.",
    "code": "class A { String say(Object x) { return \"A\"; } }\nclass B extends A {\n    @Override String say(Object x) { return \"B\"; }\n    String say(String x) { return \"specific\"; }\n}\nA a = new B();\nString result = a.say(\"hello\");",
    "trace": "A exposes say(Object)|actual receiver B|result = B",
    "question": "Why the result is B",
    "answer": "Overloads share a name but differ in their parameter lists. The compiler can only see say(Object) through type A. At runtime B overrides that exact signature. Declaring the variable as B instead would make say(String) visible and more specific. Return type alone cannot distinguish two overloads.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-8.html",
    "detail": "The JVM does not repeat overload resolution after it discovers the runtime class. It looks up the implementation of the signature that the compiler already selected."
  },
  "b15": {
    "title": "Abstract classes, interfaces and composition",
    "why": "An abstract class can share implementation and state across closely related classes. An interface defines a contract that unrelated classes can implement. Neither can be instantiated directly.",
    "code": "",
    "trace": "",
    "question": "When to use composition",
    "answer": "Use inheritance when a subtype can keep the whole parent contract. Use composition when a class needs a collaborator it can replace. If two unrelated interfaces provide the same default method, the implementing class must resolve the conflict explicitly.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-9.html",
    "table": [
      [
        "Feature",
        "Abstract class",
        "Interface"
      ],
      [
        "State",
        "Instance and static fields",
        "Public static final fields"
      ],
      [
        "Construction",
        "Constructor for subclasses",
        "No constructor"
      ],
      [
        "Implemented methods",
        "Instance or static methods",
        "Default, static and private methods"
      ],
      [
        "Inheritance",
        "A class extends one class",
        "A class may implement several interfaces"
      ]
    ]
  },
  "b16": {
    "title": "Static members and initialization order",
    "why": "A static field is shared by all instances of a loaded class. An instance field belongs to a single object. Two objects created by the same class can have different IDs while sharing a single counter.",
    "code": "class Basket {\n    static int made;\n    final int id = ++made;\n}\nvar a = new Basket();\nvar b = new Basket();",
    "trace": "made = 0|a.id = 1|b.id = 2",
    "question": "When does a static initializer run?",
    "answer": "During class initialization, usually on first active use. Static field initializers and blocks run in source order after required superclass initialization. Instance field initializers run for each construction. A shared ++ is unsafe under concurrent access.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-8.html"
  },
  "b17": {
    "title": "The equals and hashCode contract",
    "why": "A hash-based collection uses a hash to narrow the search, then equality to identify a matching key. The two Key objects below are distinct instances. Both record components match, so the generated equality and hash methods agree.",
    "code": "record Key(int customer, int order) {}\nvar m = new java.util.HashMap<Key, String>();\nm.put(new Key(3, 8), \"ready\");\nString value = m.get(new Key(3, 8));",
    "trace": "Key(3, 8) inserted|Equal key found|value = \"ready\"",
    "question": "Why collisions are valid",
    "answer": "A collision can put different keys in one bucket. Equal keys must have equal hashes. Equality must be reflexive, symmetric, transitive and consistent. Use stable key data and override equals and hashCode together.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Object.html"
  },
  "b18": {
    "title": "Enums, records and sealed families",
    "why": "An enum declares a fixed set of named instances. A record describes a value by its components. A sealed interface restricts its direct implementations. A switch over every permitted variant can be exhaustive without a default branch.",
    "code": "sealed interface Result permits Found, Missing {}\nrecord Found(String text) implements Result {}\nrecord Missing() implements Result {}\nString describe(Result r) {\n    return switch(r) {\n        case Found(var s) -> s;\n        case Missing m -> \"absent\";\n    };\n}",
    "trace": "Found(\"yes\")|pattern binds s|returns yes",
    "question": "When should I use an enum instead?",
    "answer": "Use an enum for a fixed set of instances such as PENDING or PAID. A sealed family can have variants with different data. Records supply value-oriented behavior and final components but do not deep-copy their contents.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-8.html"
  },
  "b19": {
    "title": "Nested classes and inner references",
    "why": "A helper used only inside an order can live inside that class. A static nested helper needs no order object. A non-static inner instance normally has an enclosing instance it can read.",
    "code": "class Order {\n    int id = 4;\n    class Line { int parent() { return id; } }\n    static class Parser {}\n}\nvar line = new Order().new Line();",
    "trace": "Order #4|create Line|parent() = 4",
    "question": "Why might a long-lived inner object keep more memory alive?",
    "answer": "The enclosing object can be retained through the inner instance. Use a static nested class when no enclosing state is needed. Local and anonymous classes can also capture effectively final locals.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-8.html",
    "detail": "A static nested class has no implicit enclosing instance. A local class is scoped to a block. An anonymous class defines and constructs an unnamed implementation in one expression."
  },
  "b20": {
    "title": "Exceptions, catch order and cleanup",
    "why": "Opening a file can fail for reasons outside your code. Decide which caller can take a useful action. Use try-with-resources so an exception during reading does not leak the handle.",
    "code": "String first(java.nio.file.Path path) throws java.io.IOException {\n    try (var reader = java.nio.file.Files.newBufferedReader(path)) {\n        return reader.readLine();\n    }\n}",
    "trace": "open reader|read first line|close reader",
    "question": "Both reading and closing failed. Which exception reaches the caller?",
    "answer": "The body failure is primary. Close failures are suppressed and available with getSuppressed(). Resources close in reverse order. Checked exceptions must be caught or declared. RuntimeException and Error families are unchecked.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-11.html"
  },
  "b22": {
    "title": "Choosing a collection",
    "why": "A List preserves position and permits duplicates. A Set enforces uniqueness. A Map stores one value per key. A Queue exposes the next item according to its ordering rule. A Deque supports operations at both ends.",
    "code": "",
    "trace": "",
    "question": "Is LinkedList automatically faster for insertion?",
    "answer": "Only when you already have the insertion position as a usable node or iterator. Finding an index is linear. ArrayList has constant indexed access and amortized constant append. ArrayDeque is often the simplest stack or queue.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/ArrayList.html",
    "table": [
      [
        "Implementation",
        "Main operation",
        "Usual cost"
      ],
      [
        "ArrayList",
        "Indexed read, append",
        "O(1), amortized O(1)"
      ],
      [
        "LinkedList",
        "Read by index",
        "O(n)"
      ],
      [
        "ArrayDeque",
        "Insert or remove at either end",
        "Amortized O(1)"
      ],
      [
        "HashMap / HashSet",
        "Lookup by key",
        "Expected O(1)"
      ],
      [
        "TreeMap / TreeSet",
        "Lookup in sorted order",
        "O(log n)"
      ],
      [
        "LinkedHashMap",
        "Ordered key lookup",
        "Expected O(1)"
      ],
      [
        "PriorityQueue",
        "Peek, insert or poll",
        "O(1), O(log n)"
      ]
    ]
  },
  "b23": {
    "title": "HashMap internals and ordering",
    "why": "HashMap uses a hash to select a bucket and equality to identify the key. With the default load factor of 0.75, a table of capacity 16 typically grows when a thirteenth distinct key is added. That threshold is an implementation detail.",
    "code": "var counts = new HashMap<String, Integer>();\ncounts.merge(\"GET\", 1, Integer::sum);   // 1\ncounts.merge(\"POST\", 1, Integer::sum);  // 1\ncounts.merge(\"GET\", 1, Integer::sum);   // 2",
    "trace": "GET absent|Insert 1|Next GET adds 1",
    "question": "When would I choose LinkedHashMap or TreeMap?",
    "answer": "HashMap offers expected constant-time basic operations under good dispersion and no order guarantee. LinkedHashMap preserves encounter order and can track access order. TreeMap keeps keys sorted, typically with logarithmic operations. Heavy collision bins can become trees in OpenJDK.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/HashMap.html",
    "detail": "When a key is absent, merge installs the given value. For an existing non-null value it calls the combining function. A null result removes the mapping."
  },
  "b24": {
    "title": "Sorting, iteration and safe removal",
    "why": "A leaderboard needs a rule for equal scores. Without a second rule, two users may trade places unexpectedly when you fetch the next page.",
    "code": "record Player(int id,int score) {}\nvar order = java.util.Comparator.comparingInt(Player::score)\n    .reversed().thenComparingInt(Player::id);\nplayers.sort(order);\nplayers.removeIf(p -> p.score() < 0);",
    "trace": "10 points each|compare IDs|lower ID first",
    "question": "Why avoid returning a.score() - b.score() in a comparator?",
    "answer": "Subtraction can overflow and reverse the ordering. Use Integer.compare. Comparable defines natural order. Comparator is an external rule. Structural modification during ordinary iteration may throw ConcurrentModificationException. Use removeIf or supported iterator removal.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Collections.html"
  },
  "b25": {
    "title": "Lambdas and functional interfaces",
    "why": "A lambda supplies an implementation of a functional interface. The target type determines the parameter and result types. A method reference can replace a lambda that simply delegates to an existing method.",
    "code": "java.util.function.Predicate<String> ok = s -> !s.isBlank();\njava.util.function.Function<String,Integer> len = String::length;\nint limit = 2;\nvar keep = ok.and(s -> len.apply(s) >= limit);",
    "trace": "input \"go\"|not blank, length 2|true",
    "question": "Why can I read limit inside the lambda but not reassign it in the outer method?",
    "answer": "Captured local variables must be final or effectively final. A Predicate tests, Function transforms, Consumer acts without returning a result and Supplier produces a value without an argument.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/function/Function.html",
    "detail": "The reference to a captured object must stay fixed. Its contents can still change. A lambda that updates a shared mutable list needs the same concurrency precautions as an ordinary method."
  },
  "b26": {
    "title": "Streams, collectors and duplicate keys",
    "why": "A stream processes a sequence of values. filter keeps matching elements. map transforms each element. flatMap combines multiple resulting streams. A terminal operation requests the result. A stream can only be consumed once.",
    "code": "var counts = List.of(\"GET\", \"POST\", \"GET\").stream()\n    .collect(Collectors.groupingBy(\n        method -> method, Collectors.counting()));",
    "trace": "GET, POST, GET|Group by method|GET 2, POST 1",
    "question": "Why can Collectors.toMap fail on this input?",
    "answer": "The same key occurs twice. The two-argument toMap collector throws on a duplicate key. Use a merge rule such as Integer::sum or groupingBy with counting as above. The final map holds Long counts. Its iteration order is unspecified.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/stream/Collectors.html"
  },
  "b28": {
    "title": "Money, rounding and decimal equality",
    "why": "BigDecimal stores an unscaled integer and a scale. A decimal string preserves the written decimal value. Constructing directly from a double can include its binary approximation.",
    "code": "var a = new java.math.BigDecimal(\"2.00\");\nvar b = new java.math.BigDecimal(\"2.0\");\nboolean equalValue = a.compareTo(b) == 0;\nboolean sameScaleToo = a.equals(b);",
    "trace": "2.00 and 2.0|compareTo returns 0|equals is false",
    "question": "Why can HashSet and TreeSet behave differently here?",
    "answer": "BigDecimal.equals includes scale. Natural ordering compares numeric value. HashSet uses equality while TreeSet uses comparison for keys. Choose a consistent normalization policy. Use a scale and rounding mode for repeating decimal division.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/math/BigDecimal.html"
  },
  "b29": {
    "title": "Date ranges, time zones and Clock",
    "why": "Instant identifies a point on the timeline. LocalDate represents a calendar date. A day filter needs a zone to turn its two local boundaries into precise instants. Include the start and exclude the start of the next day.",
    "code": "var z = java.time.ZoneId.of(\"Asia/Kolkata\");\nvar day = java.time.LocalDate.of(2026, 1, 1);\nvar from = day.atStartOfDay(z).toInstant();\nvar until = day.plusDays(1).atStartOfDay(z).toInstant();",
    "trace": "local day|start and next start|from ≤ t < until",
    "question": "Why not add 24 hours or end at 23:59:59?",
    "answer": "Some local days have different lengths. An upper bound at the final whole second misses fractional timestamps. A half-open interval joins adjacent days without overlap. Use Clock.fixed for repeatable tests.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/time/ZonedDateTime.html"
  },
  "b31": {
    "title": "Annotations and reflection",
    "why": "An annotation supplies metadata for a compiler, a build tool or code running in the JVM. Reflection lets a program inspect types, fields and methods at runtime. The retention policy determines whether a runtime reader can see an annotation.",
    "code": "",
    "trace": "",
    "question": "Where reflection is used",
    "answer": "Reflection can discover constructors, methods and fields after the class has loaded. A framework can use that information to inject dependencies or map request handlers. Even a runtime annotation has no effect unless some code reads it. Module boundaries can restrict reflective access.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-9.html",
    "table": [
      [
        "Annotation",
        "Meaning"
      ],
      [
        "@Target",
        "Where an annotation can be applied"
      ],
      [
        "@Retention(SOURCE)",
        "Available in source, discarded by compilation"
      ],
      [
        "@Retention(CLASS)",
        "Retained in the class file by default"
      ],
      [
        "@Retention(RUNTIME)",
        "Available through reflection"
      ],
      [
        "@Override",
        "Checks that a method overrides or implements a declaration"
      ],
      [
        "@Deprecated",
        "Marks an API that callers should move away from"
      ]
    ]
  },
  "b32": {
    "title": "Modules, packages and dependency boundaries",
    "why": "A package groups related types. A named module declares which other modules it reads and which packages it exports. A public class in an unexported package is normally inaccessible to other modules.",
    "code": "module example.app {\n    requires java.sql;\n    exports example.api;\n    opens example.model to framework.core;\n}",
    "trace": "requires → read|exports → call|opens → reflect",
    "question": "How are a classpath and module path different?",
    "answer": "Classpath code generally belongs to an unnamed module. Named modules on the module path use explicit readability and export rules. opens is for deep reflection, an issue frameworks may encounter.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-7.html"
  }
}
