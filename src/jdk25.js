export const jdk25 = {
  "j0": {
    "title": "Java 25 LTS and release compatibility",
    "why": "Long-term support (LTS) refers to the support period offered by a vendor. A project may build on JDK 25 and still target Java 21. The compiler target, API level and deployment runtime all matter.",
    "code": "java -version\njavac -version\nmvn -version\njavac --release 21 Main.java",
    "trace": "Build with JDK 25|Target Java 21|Test on Java 21",
    "question": "Does installing JDK 25 make every project use Java 25?",
    "answer": "No. Your shell, IDE and build can select different JDKs. The --release option checks the target language, class format and supported Java platform APIs. Dependencies also need compatible versions.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/specs/man/javac.html"
  },
  "j1": {
    "title": "JEP 512 · Compact files and instance main · final",
    "why": "A Java 25 program can begin with just one method. The compiler supplies the surrounding class in a compact file. A classic entry point remains a good choice for projects that also run on older JDKs.",
    "code": "// Hello.java, JDK 25\nvoid main() { IO.println(\"Hi\"); }\n// Run with java Hello.java",
    "trace": "Hello.java|Create an instance|Print Hi",
    "question": "Must main always be public static void main(String[] args)?",
    "answer": "That familiar form works across releases. Java 25 also accepts eligible non-private instance methods returning void, with no parameters or a String array. An instance entry point needs a suitable no-argument constructor.",
    "link": "https://openjdk.org/jeps/512"
  },
  "j2": {
    "title": "JEP 511 · Module imports · final",
    "why": "A module import makes names from exported packages available on demand. It can include exports reached through transitive dependencies. It does not import private implementation classes.",
    "code": "import module java.base;\nclass Deck { List<String> cards = List.of(\"A\"); }",
    "trace": "Module java.base|Export java.util|Resolve List",
    "question": "Does importing a module grant access to private packages?",
    "answer": "No. Readability and export rules still apply. Two modules may expose the same short class name. An explicit single-type import can settle the ambiguity.",
    "link": "https://openjdk.org/jeps/511"
  },
  "j3": {
    "title": "JEP 513 · Flexible constructor bodies · final",
    "why": "Suppose a parent constructor saves an ID. Reject a bad ID before the parent sees it. Java 25 permits a restricted opening section before super or this.",
    "code": "class Base { Base(int n) {} }\nclass Card extends Base {\n  Card(int id) {\n    if (id < 1) throw new IllegalArgumentException();\n    super(id);\n  }\n}",
    "trace": "Input 0|Fail validation|Skip parent",
    "question": "Can I call any instance method before super?",
    "answer": "No. Early construction restricts use of the unfinished object. It permits local calculations and certain assignments to fields declared by this class. Calling an instance method on this still fails.",
    "link": "https://openjdk.org/jeps/513"
  },
  "j4": {
    "title": "JEP 506 · Scoped values · final",
    "why": "A request ID may be useful deep in a call chain. Bind it for the duration of a call and read it from nested methods. The previous binding returns automatically when the call ends.",
    "code": "var id = ScopedValue.<String>newInstance();\nScopedValue.where(id, \"A7\").run(() -> IO.println(id.get()));\nIO.println(id.isBound());",
    "trace": "Unbound|Read A7|Unbound again",
    "question": "Why prefer this to a ThreadLocal for read-only request data?",
    "answer": "The binding has a defined lifetime and callers cannot overwrite it in place. Nested code may temporarily rebind it. Structured child tasks can inherit it. Do not assume arbitrary executor tasks do. Keep the bound object immutable too.",
    "link": "https://openjdk.org/jeps/506"
  },
  "j5": {
    "title": "Preview, incubator and experimental features",
    "why": "Treat a preview as a design under evaluation. A Java 25 LTS build still requires explicit opt-in to its previews. An incubating API ships in a separate module. Experimental VM features have their own controls.",
    "code": "javac --enable-preview --release 25 Demo.java\njava --enable-preview Demo\njava --list-modules",
    "trace": "Opt in at compile|Use matching runtime|Opt in at launch",
    "question": "Can a class using Java 25 preview features safely move unchanged to JDK 26?",
    "answer": "Revisit its source and recompile for the new version. Preview bytecode depends on its release, and features may change or disappear. Incubator modules generally use --add-modules.",
    "link": "https://docs.oracle.com/en/java/javase/25/language/java-language-changes-summary.html"
  },
  "j6": {
    "title": "JEP 505 · Structured concurrency · fifth preview",
    "why": "Structured concurrency groups related tasks inside one scope. The owner starts subtasks and joins them together. This is a preview API in Java 25. Both javac --release 25 --enable-preview and java --enable-preview are required.",
    "code": "// JDK 25 preview, enclosing method throws InterruptedException\ntry (var s = StructuredTaskScope.open()) {\n  var a = s.fork(() -> 20);\n  var b = s.fork(() -> 22);\n  s.join();\n  IO.println(a.get() + b.get());\n}",
    "trace": "Fork 20 and 22|Join both|Read 42",
    "question": "What happens if one child fails?",
    "answer": "With the default policy the scope cancels unfinished siblings and join reports failure. Cancellation asks threads to stop through interruption. A task ignoring interruption can delay scope closure.",
    "link": "https://openjdk.org/jeps/505"
  },
  "j7": {
    "title": "JEP 502 · Stable values · preview",
    "why": "Expensive settings may never be needed. A stable holder can be created now and filled once later. The JVM can optimize reads after successful initialization.",
    "code": "StableValue<String> label = StableValue.of();\nIO.println(label.orElseSet(() -> \"Java\"));\nIO.println(label.trySet(\"SQL\"));",
    "trace": "Empty|Set Java|Second set false",
    "question": "Why is a final field alone different?",
    "answer": "A final field receives its reference by the end of construction. A stable value can acquire its contents on first use. Neither feature turns a mutable payload into a deeply immutable object.",
    "link": "https://openjdk.org/jeps/502"
  },
  "j8": {
    "title": "JEP 507 · Primitive patterns · third preview",
    "why": "A count stored as a long might overflow an int. A primitive pattern tests whether the actual value fits exactly before binding the narrower variable.",
    "code": "long n = 3_000_000_000L;\nif (n instanceof int i) IO.println(i);\nelse IO.println(\"Too large\");",
    "trace": "3 billion|Outside int range|Too large",
    "question": "How is this different from (int) n?",
    "answer": "The explicit narrowing cast discards high bits and can change the value. This pattern takes the success branch only if the primitive conversion preserves the value exactly.",
    "link": "https://openjdk.org/jeps/507"
  },
  "j9": {
    "title": "JEP 508 · Vector API · tenth incubator",
    "why": "A CPU can sometimes apply one arithmetic instruction to several values at once. A vector species describes the type and number of lanes. This API is for measured numeric bottlenecks.",
    "code": "// Compile and run with --add-modules jdk.incubator.vector\nimport jdk.incubator.vector.IntVector;\n// Inside a method\nint lanes = IntVector.SPECIES_PREFERRED.length();",
    "trace": "Load several ints|Add by lane|Store results",
    "question": "Why handle a tail in a vector loop?",
    "answer": "An input of ten values leaves two after two groups of four. Process the remainder with a mask or scalar code. The preferred lane count can vary with hardware.",
    "link": "https://openjdk.org/jeps/508"
  },
  "j10": {
    "title": "JEP 470 · PEM encodings · preview",
    "why": "A certificate file often wraps encoded bytes in labeled text. The preview API can translate this representation into a supported Java object and back.",
    "code": "var reader = java.security.PEMDecoder.of();\nvar writer = java.security.PEMEncoder.of();",
    "trace": "PEM text|Decode object|Inspect certificate",
    "question": "Does successful parsing establish that a certificate is trusted?",
    "answer": "No. Decoding answers a format question. Trust depends on separate certificate validation and the application context.",
    "link": "https://openjdk.org/jeps/470"
  },
  "j11": {
    "title": "JEP 510 · Key derivation function API · final",
    "why": "A protocol may require separate keys for separate jobs. Java 25 provides a standard way to obtain a key derivation implementation from a provider.",
    "code": "// Inside a method that handles NoSuchAlgorithmException\nvar kdf = javax.crypto.KDF.getInstance(\"HKDF-SHA256\");",
    "trace": "Protocol specifies KDF|Provider lookup|Configured operation",
    "question": "What does getInstance give you?",
    "answer": "It gives an implementation of the requested algorithm. It has not yet derived a key. Applications should follow a vetted protocol and its prescribed parameters.",
    "link": "https://openjdk.org/jeps/510"
  },
  "j12": {
    "title": "JEP 503 · 32-bit x86 port removed",
    "why": "A Java application may ship platform-independent bytecode alongside a platform-specific launcher or native library. JDK 25 removed the remaining 32-bit x86 port from OpenJDK.",
    "code": "java -XshowSettings:properties -version",
    "trace": "Check os.arch|Check native libraries|Test matching runtime",
    "question": "Did Java int become 64 bits?",
    "answer": "No. int still uses 32 bits and long uses 64. The removed port concerns the VM build for a CPU architecture.",
    "link": "https://openjdk.org/jeps/503"
  },
  "j13": {
    "title": "JEP 514 · Simpler ahead-of-time cache creation",
    "why": "An app repeats some setup every time it starts. Run a representative training session and save reusable work in an ahead-of-time cache. JDK 25 simplifies the creation command.",
    "code": "java -XX:AOTCacheOutput=app.aot -cp app.jar app.Main\njava -XX:AOTCache=app.aot -cp app.jar app.Main",
    "trace": "Train|Create app.aot|Reuse at launch",
    "question": "Is app.aot a standalone executable?",
    "answer": "No. The application still runs on a compatible JVM with its application files. Regenerate the cache when changing the runtime or application and verify reuse.",
    "link": "https://openjdk.org/jeps/514"
  },
  "j14": {
    "title": "JEP 515 · Ahead-of-time method profiling",
    "why": "The just-in-time compiler needs evidence about frequently executed methods and branches. A training run can contribute method profiles to later launches.",
    "code": "java -XX:AOTCacheOutput=app.aot -cp app.jar app.Main",
    "trace": "Observe hot calls|Cache profiles|Earlier JIT decisions",
    "question": "Is this the same as caching compiled machine code?",
    "answer": "No. The cache carries observations that guide runtime compilation. A training run exercising only startup may miss the work real requests perform.",
    "link": "https://openjdk.org/jeps/515"
  },
  "j15": {
    "title": "JEP 509 · JFR CPU-time profiling · experimental",
    "why": "A request may spend 900 ms waiting and 100 ms computing. CPU-time sampling helps identify the code actually consuming processor time. This JDK 25 experimental feature is Linux-specific.",
    "code": "java -XX:StartFlightRecording=jdk.CPUTimeSample#enabled=true,filename=cpu.jfr app.Main",
    "trace": "1 s elapsed|100 ms CPU|Sample busy stacks",
    "question": "Can a slow endpoint have a small CPU footprint?",
    "answer": "Yes. Database waits, queueing or I/O can dominate elapsed time. Compare CPU observations with the request trace and blocking events.",
    "link": "https://openjdk.org/jeps/509"
  },
  "j16": {
    "title": "JEP 518 · JFR cooperative sampling",
    "why": "Reading a thread stack at an arbitrary instant is delicate. JFR coordinates stack walking with a safe execution point while working to retain the original sample context.",
    "code": "jfr summary run.jfr",
    "trace": "Request sample|Reach safe point|Walk stack",
    "question": "Why not simply sample only where the JVM feels safe?",
    "answer": "Some code reaches safe points more often. Sampling only there can skew the profile. This runtime improvement aims to improve stability while limiting that bias.",
    "link": "https://openjdk.org/jeps/518"
  },
  "j17": {
    "title": "JEP 519 · Compact object headers · product option",
    "why": "A tiny object still needs VM bookkeeping. Across millions of objects that overhead matters. HotSpot promotes compact headers to a product option in JDK 25.",
    "code": "java -XX:+UseCompactObjectHeaders -version",
    "trace": "Many small objects|Smaller headers|Measure live heap",
    "question": "Is every object guaranteed to become smaller?",
    "answer": "No. Padding and field layout affect allocated size. This option is off by default in JDK 25. Compare the same workload and heap settings.",
    "link": "https://openjdk.org/jeps/519"
  },
  "j18": {
    "title": "JEP 520 · JFR method timing and tracing",
    "why": "A sampled profile may miss a rare but slow call. JFR can instrument selected methods for invocation timing or detailed traces. Filter narrowly to limit cost.",
    "code": "jcmd <pid> JFR.start method-timing=app.Reviews::review filename=methods.jfr duration=30s\njfr view method-timing methods.jfr",
    "trace": "Select method|Record calls|Inspect statistics",
    "question": "When would you choose tracing instead of aggregate timing?",
    "answer": "Timing summarizes how often and how long a method ran. Tracing helps investigate individual invocations and their calling context. More detail can increase overhead.",
    "link": "https://openjdk.org/jeps/520"
  },
  "j19": {
    "title": "JEP 521 · Generational Shenandoah · product option",
    "why": "Short-lived request objects often die together. Generational Shenandoah can collect young objects more frequently while doing much work concurrently. A supporting JDK build is required.",
    "code": "java -XX:+UseShenandoahGC -XX:ShenandoahGCMode=generational -version",
    "trace": "Young objects|Collect frequently|Survivors age",
    "question": "Does enabling Shenandoah alone select this mode in JDK 25?",
    "answer": "No. The generational mode is a product option and remains opt-in. A product feature can be fully supported without becoming the default.",
    "link": "https://openjdk.org/jeps/521"
  },
  "j20": {
    "title": "Heap, stack, metaspace and call frames",
    "why": "Each thread has its own sequence of method frames containing local variables and an operand stack. Several threads can hold references to one heap object. HotSpot uses native metaspace for class metadata.",
    "code": "static long sum(int n) {\n  return n == 0 ? 0 : n + sum(n - 1);\n}",
    "trace": "sum(2) waits|sum(1) waits|Return 0, 1, 3",
    "question": "How do StackOverflowError and OutOfMemoryError differ?",
    "answer": "Deep recursion can exhaust a thread stack. OutOfMemoryError means an allocation failed. Check the detail for heap, metaspace or other resources before increasing a memory limit.",
    "link": "https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html"
  },
  "j21": {
    "title": "Class loading, linking and initialization",
    "why": "Loading locates a class. Linking verifies bytecode, prepares storage and resolves references, sometimes lazily. Initialization runs static initializers and explicit static field assignments on active use.",
    "code": "class Deck {\n  static final int MAX = 5;\n  static { IO.println(\"ready\"); }\n  static int level = 2;\n}",
    "trace": "Read MAX|Access level|Initializer runs once",
    "question": "Why might reading Deck.MAX print nothing?",
    "answer": "The compile-time constant can be inlined. Reading that constant alone does not force initialization. Reading level does. Classes with the same name and different defining loaders also have separate identities.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-12.html"
  },
  "j22": {
    "title": "Bytecode, JIT, inlining and warmup",
    "why": "javac produces bytecode. HotSpot can interpret it first, then compile frequently used paths into machine code. Inlining a method body can expose further optimizations.",
    "code": "javap -c -p Main\njava -XX:+PrintCompilation Main",
    "trace": "Bytecode|Observe hot paths|Optimize hot code",
    "question": "Why is one System.nanoTime measurement a weak benchmark?",
    "answer": "Warmup, class loading, garbage collection and dead-code elimination can distort results. Use a benchmark harness with multiple forks, representative inputs and consumed results.",
    "link": "https://openjdk.org/projects/code-tools/jmh/"
  },
  "j23": {
    "title": "Garbage collection and reachable memory leaks",
    "why": "Garbage collection follows references from live roots. A strong reference in a static map can keep an object alive after its request finishes. When new keys accumulate without eviction, live heap usage grows.",
    "code": "static final Map<Long, byte[]> cache = new HashMap<>();\n// Each new ID retains another value\ncache.put(id, new byte[4096]);",
    "trace": "Static map|Retain unique IDs|Live heap grows",
    "question": "Can GC collect two objects that refer to each other?",
    "answer": "Yes, if no live root reaches them through strong references. Reference cycles alone are fine. Unbounded caches or listeners held by a live owner can retain otherwise unused objects.",
    "link": "https://docs.oracle.com/en/java/javase/25/gctuning/garbage-collector-implementation.html",
    "detail": "A high allocation rate and a memory leak look different after collection. Compare the retained heap after similar completed collections under stable load. A steadily increasing baseline warrants a look at the retaining references."
  },
  "j24": {
    "title": "G1, ZGC, Serial and Parallel collectors",
    "why": "Serial uses one collection thread. Parallel favors throughput. G1 divides the heap into regions and aims for a pause target. ZGC performs much work concurrently to keep pauses low. JDK 25 ZGC is generational.",
    "code": "java -Xlog:gc -version\njava -XX:+UseG1GC -Xlog:gc* Main\njava -XX:+UseZGC -Xlog:gc* Main",
    "trace": "Replay load|Observe pauses|Compare p99 and CPU",
    "question": "Does a shorter GC pause guarantee a faster API?",
    "answer": "No. Database waits can dominate a request, and concurrent collection consumes CPU. Compare throughput, tail latency, allocation rate and memory headroom.",
    "link": "https://docs.oracle.com/en/java/javase/25/gctuning/available-collectors.html"
  },
  "j25": {
    "title": "JDK incident tools and Flight Recorder",
    "why": "When request latency increases, first separate CPU time, waiting, garbage collection and lock contention. Use a short recording and compare it with a healthy period under similar load.",
    "code": "jcmd -l\njcmd <pid> Thread.print\njcmd <pid> JFR.start duration=30s filename=run.jfr settings=profile\njfr summary run.jfr",
    "trace": "Find process|Record 30 seconds|Compare events",
    "question": "What evidence distinguishes lock contention from a CPU-heavy loop?",
    "answer": "Check multiple thread snapshots and correlate lock events with CPU samples. For virtual threads use Thread.dump_to_file. Recordings and dumps can contain private data.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html"
  },
  "j26": {
    "title": "Threads, start, run, join and interruption",
    "why": "Calling run directly on an ordinary Thread built from a Runnable executes on the caller. start schedules a new thread. join waits until it terminates. Interruption is a cooperative signal.",
    "code": "Thread t = new Thread(() -> IO.println(\"work\"));\nt.start();\nt.join();\nIO.println(\"done\");",
    "trace": "Start worker|Worker prints work|Join returns",
    "question": "What if a blocking operation throws InterruptedException?",
    "answer": "Propagate it if possible. When an API prevents that, restore the interrupt status with Thread.currentThread().interrupt() and unwind the operation. Swallowing it can defeat cancellation.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Thread.html"
  },
  "j27": {
    "title": "Java memory model and volatile visibility",
    "why": "Two threads need an agreed handoff. When a reader observes a published volatile flag, earlier writes by its publisher are visible too. This illustrates the happens-before relationship.",
    "code": "// Shared fields, one publisher\nint value;\nvolatile boolean ready;\n// Publisher\nvalue = 42; ready = true;\n// Reader\nif (ready) IO.println(value);",
    "trace": "Store 42|Publish ready|Read 42",
    "question": "Would volatile int count make count++ safe for two writers?",
    "answer": "No. Increment reads, adds and writes. Both writers could read 4 and store 5. A volatile access gives ordering and visibility, while an increment needs an atomic update or shared lock.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html"
  },
  "j28": {
    "title": "AtomicInteger, compare-and-set and LongAdder",
    "why": "For a single counter, a compare-and-set operation replaces a value only if the current value matches the expected one. AtomicInteger provides atomic increments.",
    "code": "var count = new AtomicInteger(4);\nint before = count.getAndIncrement();\nint after = count.incrementAndGet();",
    "trace": "Start 4|Return 4, store 5|Return 6",
    "question": "Would you use LongAdder for the last available seat?",
    "answer": "No. LongAdder suits busy statistics counters, but sum does not form an atomic snapshot across concurrent updates. A capacity decision needs an atomic conditional update or transaction.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/atomic/AtomicInteger.html",
    "detail": "Compare-and-set updates a value only if it still equals the expected one. A competing writer can cause a retry. Keep the update function free of side effects because it may be evaluated more than once."
  },
  "j29": {
    "title": "Mutual exclusion and deadlocks",
    "why": "A synchronized block gives one thread temporary ownership of a monitor. Unlocking publishes changes to a later acquisition of that monitor. Requests can deadlock when each holds a lock the other needs.",
    "code": "// Use the same ordering rule in both callers\nsynchronized (lowerIdLock) {\n  synchronized (higherIdLock) { transfer(); }\n}",
    "trace": "A holds lock 1|B holds lock 2|Both wait forever",
    "question": "How would you prevent this two-lock deadlock?",
    "answer": "Choose one global acquisition order across every code path and handle equal IDs. Keep the critical section short. ReentrantLock supports timed attempts but requires unlock in finally after successful acquisition.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html"
  },
  "j30": {
    "title": "Coordination with wait, queues and semaphores",
    "why": "A bounded queue hands work from producers to consumers. A semaphore limits the number of users of a scarce resource. A countdown latch opens once a chosen number of tasks finish.",
    "code": "var queue = new ArrayBlockingQueue<String>(2);\nqueue.put(\"A\");\nString job = queue.take();",
    "trace": "Queue empty|Producer adds A|Consumer takes A",
    "question": "Why recheck a condition in a loop around wait?",
    "answer": "A thread can wake spuriously, or another thread may consume the resource first. Object.wait releases and then reacquires its monitor. Thread.sleep does not release held monitors.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/BlockingQueue.html"
  },
  "j31": {
    "title": "Executors, queues and overload",
    "why": "An executor separates submitting a task from choosing which thread runs it. If incoming work consistently outruns the workers, a queue grows. A bounded queue forces an explicit overload decision.",
    "code": "var pool = new ThreadPoolExecutor(2, 2, 0L, TimeUnit.SECONDS,\n    new ArrayBlockingQueue<>(4));\n// Submit tasks and close the pool when its owner stops.",
    "trace": "2 workers busy|4 tasks queued|Next task rejected",
    "question": "What happens to the seventh task if none has finished?",
    "answer": "The default rejection policy throws RejectedExecutionException. A fixed pool from Executors uses an unbounded queue, so it can accumulate latency and retained work instead.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html",
    "detail": "With core size 2 and maximum size 2, two long tasks occupy the workers. Four more fit the queue. Submitting a seventh before anything finishes invokes the default rejection policy and throws RejectedExecutionException."
  },
  "j32": {
    "title": "CompletableFuture composition and timeouts",
    "why": "A future represents a result that may arrive later. Transform one result with thenApply. Chain a second asynchronous operation with thenCompose. Combine independent results with thenCombine.",
    "code": "var a = CompletableFuture.supplyAsync(() -> 20);\nvar b = CompletableFuture.supplyAsync(() -> 22);\nint n = a.thenCombine(b, Integer::sum)\n    .orTimeout(1, TimeUnit.SECONDS).join();",
    "trace": "Start both|Combine results|42 or failure",
    "question": "Does orTimeout guarantee the underlying HTTP request stops?",
    "answer": "No. The future can complete exceptionally while work continues. Set deadlines at the actual client and propagate cancellation where supported. join normally wraps a failure in CompletionException.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/CompletableFuture.html",
    "detail": "Use thenApply for a plain transformation, thenCompose when the next call already returns a future, and thenCombine for independent results. A timeout on the future may leave the underlying operation running."
  },
  "j33": {
    "title": "Virtual threads from Java 21 and pinning changes in 24",
    "why": "Many requests spend most of their time waiting. A virtual thread can release its carrier during many blocking operations so another request can run. JDK 24 removed the usual synchronized-monitor pinning limitation.",
    "code": "try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {\n  var f = pool.submit(() -> \"done\");\n  IO.println(f.get());\n}",
    "trace": "Request waits|Carrier runs another|Request resumes",
    "question": "Will 10,000 virtual threads make ten database connections handle 10,000 queries at once?",
    "answer": "No. Bound access to the scarce dependency. Virtual threads improve concurrency for blocking work, while CPU-heavy work still competes for cores. Some native calls can still cause pinning.",
    "link": "https://openjdk.org/jeps/491",
    "detail": "A database with 20 available connections can still run only 20 checked-out operations at once. Bound access to the scarce resource even if the service can start many virtual threads."
  },
  "j34": {
    "title": "ThreadLocal and request cleanup",
    "why": "A pool reuses a worker for many requests. A value left on that worker can appear in a later request. Remove it even when a handler throws.",
    "code": "ThreadLocal<String> id = new ThreadLocal<>();\ntry { id.set(\"R1\"); handle(); }\nfinally { id.remove(); }",
    "trace": "Worker handles R1|Remove binding|Worker handles R2",
    "question": "Does ThreadLocal automatically follow a task submitted to an executor?",
    "answer": "No. It belongs to a thread. Pass necessary data explicitly or use appropriate context propagation. A large per-thread cache can be expensive with many virtual threads.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/ThreadLocal.html"
  },
  "j35": {
    "title": "ConcurrentHashMap and compound operations",
    "why": "A map can make individual operations safe while a sequence of calls still races. Express a per-key decision as one merge, compute or putIfAbsent operation.",
    "code": "var hits = new ConcurrentHashMap<String,Integer>();\nhits.merge(\"a\", 1, Integer::sum);\nhits.merge(\"a\", 1, Integer::sum);",
    "trace": "Missing key|Insert 1|Replace with 2",
    "question": "Can a thread-safe map make transfers between two keys atomic?",
    "answer": "No. Per-key updates do not supply an all-or-nothing transaction over two entries. Keep mapping functions short. Iterators are weakly consistent. Null keys and values are disallowed.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html",
    "detail": "A get followed by put has two separate points where another thread can run. Two readers can both see 4 and both store 5. A single merge applies the update atomically for that key."
  },
  "j37": {
    "title": "Stream laziness and parallel reduction",
    "why": "A terminal operation starts the stream traversal. A reduction combines elements into one result. A parallel reduction splits the input into parts, processes each part independently and combines the partial results.",
    "code": "var numbers = List.of(9, 4, 2);\nint total = numbers.parallelStream()\n    .reduce(0, Integer::sum); // 15",
    "trace": "9 + 4 = 13|13 + 2 = 15|9 + (4 + 2) = 15",
    "question": "Why is parallel reduce(0, (a,b) -> a-b) unreliable?",
    "answer": "Subtraction is not associative. Grouping partial results differently changes the answer, and zero is not a two-sided identity for subtraction. Prefer an associative operation and its true identity.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/stream/Stream.html",
    "detail": "A parallel reduction may group elements differently. For subtraction, (9 − 4) − 2 gives 3, but 9 − (4 − 2) gives 7. Addition of integers preserves the result under regrouping."
  },
  "j38": {
    "title": "Optional, map and flatMap",
    "why": "An Optional describes one result that may be absent. Here userId returns Optional<Long> and findById returns Optional<User>. Use map for a plain transformation. Use flatMap if the function already returns an Optional.",
    "code": "Optional<User> user = request.userId()\n    .flatMap(users::findById);\nString title = user.map(User::displayName)\n    .filter(s -> !s.isBlank())\n    .orElseGet(this::defaultName);",
    "trace": "Present text|Strip spaces|Ada",
    "question": "Will orElse(expensiveLookup()) call the lookup when a value exists?",
    "answer": "Yes. Java evaluates arguments before invoking a method. orElseGet accepts a supplier and asks for its value only if the Optional is empty.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Optional.html",
    "detail": "If lookup returns Optional<User>, map(lookup) wraps that result again. flatMap(lookup) leaves a single Optional<User>. It skips the lookup entirely when the original value is absent."
  },
  "j39": {
    "title": "Java 8 · Instant, local time, zones and duration",
    "why": "A server event needs a precise instant. A birthday needs a date. A future 9 am appointment needs a local date, time and region with rules. These are different questions.",
    "code": "var z = ZoneId.of(\"America/New_York\");\nvar t = LocalDate.of(2025,3,8).atTime(12,0).atZone(z);\nIO.println(t.plusDays(1));\nIO.println(t.plusHours(24));",
    "trace": "Saturday noon|Clock jumps ahead|Noon versus 1 pm",
    "question": "Why is tomorrow at noon sometimes 23 hours away?",
    "answer": "Calendar arithmetic follows the local date and time. Elapsed hours follow the timeline. The example crosses daylight-saving time. Use a Clock dependency to test time-sensitive code.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/time/ZonedDateTime.html"
  },
  "j41": {
    "title": "Generics, wildcards, PECS and erasure",
    "why": "A list acting as a source can hold a subtype. A destination must accept what you insert. Remember producer extends, consumer super. Java erases most type arguments from runtime operations.",
    "code": "static void copy(List<? extends Number> from,\n                 List<? super Number> to) {\n  for (Number n : from) to.add(n);\n}",
    "trace": "List<Integer>|Read as Number|Write to List<Object>",
    "question": "Why can I not pass List<Integer> as a List<Number>?",
    "answer": "A List<Number> would allow adding a Double. Generic types are invariant. Erasure also prevents overloading two methods distinguished only by List<String> versus List<Integer>.",
    "link": "https://docs.oracle.com/javase/specs/jls/se25/html/jls-4.html"
  },
  "j42": {
    "title": "HashMap, equal keys and mutable state",
    "why": "A hash table uses the hash to narrow a search and equality to identify the key. Equal keys must have the same hash. Unequal keys can share one. Keep equality-relevant fields stable while a key is stored.",
    "code": "var key = new ArrayList<>(List.of(7));\nvar map = new HashMap<List<Integer>,String>();\nmap.put(key, \"card\");\nkey.add(9);\nSystem.out.println(map.get(key)); // May print null",
    "trace": "Hash of [7]|Key becomes [7,9]|Lookup can fail",
    "question": "Why could get(key) fail for the same reference?",
    "answer": "Changing list contents changes its hash. A new lookup may search elsewhere. The map contract does not promise useful behavior after a key mutation. An immutable snapshot makes a safer key.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Map.html"
  },
  "j43": {
    "title": "Java 9 and 10 · Unmodifiable copies versus views",
    "why": "An unmodifiable view reflects later changes made through the original list. A copy captures the elements present at the time of copying. Neither operation recursively copies mutable elements.",
    "code": "var data = new ArrayList<>(List.of(\"A\"));\nvar view = Collections.unmodifiableList(data);\nvar snapshot = List.copyOf(data);\ndata.add(\"B\");",
    "trace": "Start [A]|Append B|View 2, copy 1",
    "question": "Can you add an element through the unmodifiable view?",
    "answer": "No. That throws UnsupportedOperationException. List.of and List.copyOf also reject null elements. Arrays.asList is fixed-size and normally allows replacing an element.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/List.html"
  },
  "j45": {
    "title": "Java 10 and 11 · var and type inference",
    "why": "The compiler infers a local variable type from its initializer. It still checks every later assignment. Java 11 also allows var in lambda parameters for consistent syntax and annotations.",
    "code": "",
    "trace": "",
    "question": "Why does var items = new ArrayList<>() infer an Object element type?",
    "answer": "The diamond operator has no target element type or constructor arguments to constrain it. Supply a type argument. A bare null initializer also gives var too little information.",
    "link": "https://openjdk.org/jeps/286",
    "table": [
      [
        "Declaration",
        "Inferred type"
      ],
      [
        "var n = 1",
        "int"
      ],
      [
        "var n = 1L",
        "long"
      ],
      [
        "var ids = new ArrayList<Long>()",
        "ArrayList<Long>"
      ],
      [
        "var ids = new ArrayList<>()",
        "ArrayList<Object>"
      ],
      [
        "var value = null",
        "Compile error"
      ],
      [
        "var f = x -> x",
        "Compile error, no target interface"
      ]
    ]
  },
  "j46": {
    "title": "Java 11 · HTTP client, timeouts and response codes",
    "why": "Reuse an HttpClient for connection pooling. A request defines the address, method and deadline. A response with status 404 is still a completed HTTP exchange.",
    "code": "var client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build();\nvar req = HttpRequest.newBuilder(URI.create(\"http://localhost:8080/cards/7\"))\n    .timeout(Duration.ofSeconds(4)).GET().build();\nvar reply = client.send(req, HttpResponse.BodyHandlers.ofString());",
    "trace": "GET /cards/7|Receive headers|Check status and body",
    "question": "Is a connection timeout the entire request deadline?",
    "answer": "No. It concerns establishing a new connection. Configure a request timeout too. Handle status codes separately from transport exceptions and respect interrupts.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.net.http/java/net/http/HttpClient.html"
  },
  "j47": {
    "title": "Java 14 and 15 · Switch expressions and text blocks",
    "why": "A switch expression gives you a value. Arrow arms avoid accidental fall-through, and a block can produce a value with yield. Text blocks keep multi-line SQL legible.",
    "code": "String sql = \"\"\"\n    SELECT id FROM cards\n    WHERE level = ?\n    \"\"\";\nint limit = switch (mode) {\n  case \"quick\" -> 5;\n  default -> { int n = 10; yield n; }\n};",
    "trace": "Read mode|Match quick|Return 5",
    "question": "Why does a switch expression need complete coverage?",
    "answer": "Every successful evaluation must produce a value. An exhaustive enum switch can cover all enum constants without default. A text block still produces a String and does not bind SQL parameters.",
    "link": "https://docs.oracle.com/en/java/javase/25/language/java-language-changes-summary.html"
  },
  "j48": {
    "title": "Java 16 and 17 · Records, pattern variables and sealed types",
    "why": "A record is handy for a value like an API response. A sealed interface lists permitted direct implementations. Together they describe a small set of outcomes with different data.",
    "code": "sealed interface Result permits Found, Missing {}\nrecord Found(String text) implements Result {}\nrecord Missing() implements Result {}\n// In a method\nif (r instanceof Found f) IO.println(f.text());",
    "trace": "Result r|Test Found|Use f safely",
    "question": "Can a record contain a list whose contents later change?",
    "answer": "Yes. Component fields are final references. Copy mutable inputs in a compact constructor when a snapshot is required. Record classes are final and can implement interfaces.",
    "link": "https://openjdk.org/jeps/409"
  },
  "j49": {
    "title": "Java 21 and 22 · Record patterns, guards and unnamed values",
    "why": "A switch can unpack a record as it checks its type. A when guard narrows a case further. An underscore discards a component you do not need to name.",
    "code": "record Card(int id, String text) {}\nString label = switch (value) {\n  case null -> \"missing\";\n  case Card(_, String t) when !t.isBlank() -> t;\n  default -> \"other\";\n};",
    "trace": "Object is Card|Ignore ID|Use nonblank text",
    "question": "Why put a guarded case before a broad type case?",
    "answer": "An earlier unconditional match can dominate a later narrower case and cause a compilation error. Handle null explicitly when needed. The unnamed pattern is permanent from Java 22.",
    "link": "https://openjdk.org/jeps/456"
  },
  "j50": {
    "title": "Java 21 · Sequenced collections",
    "why": "A sequenced collection has encounter order with first and last positions. A reversed view lets you traverse the same elements from the opposite end.",
    "code": "var a = new ArrayList<>(List.of(1, 2, 3));\nvar b = a.reversed();\na.addLast(4);\nIO.println(b.getFirst());",
    "trace": "View 3, 2, 1|Append 4 to original|First is 4",
    "question": "Is reversed a snapshot?",
    "answer": "No. Changes to the underlying collection are visible through the view. Operations that change positions can be unsupported on sorted or unmodifiable collections.",
    "link": "https://openjdk.org/jeps/431"
  },
  "j51": {
    "title": "Java 24 · Stream gatherers",
    "why": "A gatherer is an intermediate stream operation that can hold state across inputs. Grouping a batch needs information about several elements, unlike a simple one-to-one map.",
    "code": "var batches = Stream.of(1,2,3,4,5)\n    .gather(Gatherers.windowFixed(2)).toList();",
    "trace": "Read 1 and 2|Read 3 and 4|Keep final [5]",
    "question": "How would windowSliding(2) differ?",
    "answer": "Fixed windows here yield [1,2], [3,4], [5]. Sliding pairs overlap and yield [1,2], [2,3], [3,4], [4,5]. Choose based on whether adjacent pairs or disjoint batches matter.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/stream/Gatherers.html"
  },
  "j52": {
    "title": "I/O, NIO.2, UTF-8 and try-with-resources",
    "why": "A byte stream carries raw bytes. A Reader decodes them as characters using a charset. A Path names a location and Files offers operations on it. Close open streams even when processing fails.",
    "code": "var path = Path.of(\"notes.txt\");\ntry (var lines = Files.lines(path, StandardCharsets.UTF_8)) {\n  IO.println(lines.filter(s -> !s.isBlank()).count());\n}",
    "trace": "Open file|Count nonblank lines|Close stream",
    "question": "If reading and closing both throw, which failure reaches the caller?",
    "answer": "The exception from the try body remains primary. Closing failures are suppressed and available via getSuppressed(). Multiple resources close in reverse declaration order. JDK 18 made UTF-8 the standard default charset for many APIs.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/nio/file/Files.html"
  },
  "j53": {
    "title": "Strings, Unicode and regular expressions",
    "why": "A String counts UTF-16 code units. Some Unicode characters need a pair. A visible symbol can contain multiple code points. Text handling depends on which unit the requirement counts.",
    "code": "String s = \"A😀\";\nIO.println(s.length());                    // 3\nIO.println(s.codePointCount(0, s.length())); // 2",
    "trace": "A plus emoji|3 code units|2 code points",
    "question": "Why can splitting a String at index 2 damage this example?",
    "answer": "It separates the two code units representing the emoji. Use code-point-aware operations for code points. For regex searches compile a reusable Pattern and give each operation its own Matcher.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/String.html"
  },
  "j54": {
    "title": "Annotations, reflection and runtime proxies",
    "why": "An annotation is metadata. Framework code must read and act on it. RUNTIME retention makes an annotation visible to ordinary runtime reflection. A dynamic proxy can intercept calls through an interface.",
    "code": "@Retention(RetentionPolicy.RUNTIME)\n@interface Audited {}\n@Audited class Reviews {}\n// Inside a method\nIO.println(Reviews.class.isAnnotationPresent(Audited.class));",
    "trace": "Mark Reviews|Inspect Class|Detect annotation",
    "question": "Will adding a custom annotation automatically log calls?",
    "answer": "No. Something must discover it and implement the behavior. Standard JDK dynamic proxies implement interfaces. A direct internal call on the target can bypass a surrounding proxy.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/reflect/Proxy.html"
  },
  "j55": {
    "title": "Serialization and schema evolution",
    "why": "An object graph can be encoded to bytes and restored later. Native Java serialization ties that representation to class details. An explicit API schema makes a service boundary easier to evolve.",
    "code": "class Note implements java.io.Serializable {\n  private static final long serialVersionUID = 1L;\n  String title;\n  transient String scratch;\n}",
    "trace": "Serialize title|Skip scratch|Restore scratch as null",
    "question": "Does keeping serialVersionUID constant guarantee compatibility?",
    "answer": "No. Some structural changes remain incompatible or alter the meaning of restored state. Keep untrusted input away from native object deserialization. Use explicit data formats and validation at network boundaries.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/io/Serializable.html"
  },
  "j56": {
    "title": "Java 22 · Foreign Function and Memory API",
    "why": "A Java application can interact with native libraries and memory outside the Java heap. An Arena controls the lifetime of its allocations. A MemorySegment describes a bounded region.",
    "code": "try (var a = Arena.ofConfined()) {\n  var m = a.allocate(ValueLayout.JAVA_INT);\n  m.set(ValueLayout.JAVA_INT, 0, 42);\n  IO.println(m.get(ValueLayout.JAVA_INT, 0));\n}",
    "trace": "Allocate segment|Write and read 42|Close arena",
    "question": "Can another thread freely use this confined segment?",
    "answer": "No. A confined arena associates access with its owning thread. Access after close is invalid too. Native calls have additional access rules and can rely on platform-specific layouts.",
    "link": "https://openjdk.org/jeps/454"
  },
  "j57": {
    "title": "Java 24 · Class-File API",
    "why": "Build tools and instrumentation agents need to inspect bytecode. The standard Class-File API lets a tool read or generate class files using a JDK-maintained model.",
    "code": "var file = Path.of(\"Main.class\");\nvar model = java.lang.classfile.ClassFile.of().parse(file);\nIO.println(model.methods().size());",
    "trace": "Read Main.class|Parse model|Count methods",
    "question": "Why inspect bytes instead of using reflection?",
    "answer": "A bytecode tool can inspect instructions and metadata without loading the target class into the running application. Reflection primarily describes loaded types and their members.",
    "link": "https://openjdk.org/jeps/484"
  },
  "j58": {
    "title": "Migration checks, deprecated APIs and runtime images",
    "why": "A successful compilation is only one part of moving an older backend to JDK 25. Check bytecode dependencies, old JVM flags, internal APIs, native libraries, generated code and runtime behavior.",
    "code": "jdeps --jdk-internals app.jar\njdeprscan --release 25 app.jar\njava --list-modules",
    "trace": "Inspect dependencies|Build and test|Exercise real startup",
    "question": "Can jdeps prove every reflection-based lookup still works?",
    "answer": "No. Static inspection can miss dynamically chosen class names. Run integration checks. jlink builds a tailored modular runtime, so verify any modules discovered only at runtime are included.",
    "link": "https://docs.oracle.com/en/java/javase/25/migrate/significant-changes-jdk-25.html"
  },
  "j59": {
    "title": "Java SE modules and the JDK tools index",
    "why": "Java SE contains more than backend interview material. The module summary groups APIs by responsibility. java.base covers the common foundation, java.sql database access, java.xml XML processing and java.management metrics.",
    "code": "java --describe-module java.se\njava --describe-module java.base\njava --list-modules",
    "trace": "Inspect java.se|Select a module|Find its packages",
    "question": "Which lower-priority APIs are worth recognizing even if the role never uses them?",
    "answer": "Know where to look for desktop and clipboard APIs, JNDI naming, RMI, scripting, preferences, logging, XML signatures, JAAS, GSS, SASL, smart cards, instrumentation, row sets and XA transactions. Prioritize by the job description.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/index.html"
  }
}
