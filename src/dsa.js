export const dsa = {
  "d0": {
    "title": "Big O and a one-pass maximum",
    "why": "Read a line of response times. Remember the slowest one seen so far. One scan costs O(n) time and a single extra number costs O(1) space. Doubling the requests roughly doubles the comparisons.",
    "code": "static int maximum(int[] a) {\n    if (a.length == 0) throw new IllegalArgumentException();\n    int best = a[0];\n    for (int x : a) best = Math.max(best, x);\n    return best;\n}",
    "trace": "Read 8|See 12, keep 12|See 3, answer 12",
    "question": "Why not sort first?",
    "answer": "The maximum needs one pass. Comparison sorting typically takes O(n log n). Any unseen value might beat the current maximum, so the scan is already optimal.",
    "link": "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/"
  },
  "d1": {
    "title": "Two Sum with a hash map",
    "why": "Find two distinct indexes whose values add to a target. For each value x, look up target minus x among the earlier values. Store each value with its index. Expected time O(n), space O(n).",
    "code": "static int[] pair(int[] a, int target) {\n    Map<Long, Integer> seen = new HashMap<>();\n    for (int i = 0; i < a.length; i++) {\n        Integer left = seen.get((long) target - a[i]);\n        if (left != null) return new int[]{left, i};\n        seen.put((long) a[i], i);\n    }\n    return new int[0];\n}",
    "trace": "Target 10|Store 3 at index 0|7 finds 3 at index 0",
    "question": "Why look up the partner before adding the current number?",
    "answer": "Otherwise a single 5 could pair with itself. Looking back uses distinct positions. Casting before subtraction prevents int overflow from inventing a match.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/HashMap.html"
  },
  "d2": {
    "title": "Frequency maps and anagrams",
    "why": "Two strings are anagrams when each code point occurs equally often. Increment counts for the first string and decrement for the second. All final counts must be zero. Expected time O(n + m), space O(u) for u distinct code points.",
    "code": "static boolean anagram(String a, String b) {\n    Map<Integer, Integer> count = new HashMap<>();\n    a.codePoints().forEach(c -> count.merge(c, 1, Integer::sum));\n    b.codePoints().forEach(c -> count.merge(c, -1, Integer::sum));\n    return count.values().stream().allMatch(n -> n == 0);\n}",
    "trace": "eat adds e a t|tea subtracts t e a|Every count is zero",
    "question": "Would a set prove two strings are anagrams?",
    "answer": "No. “aab” and “abb” share a set yet counts differ. Java codePoints() treats supplementary Unicode characters as individual code points. Normalization and case folding are separate decisions.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/String.html"
  },
  "d3": {
    "title": "Two pointers on sorted input",
    "why": "Start at the first and last positions of a sorted array. If the sum is too small, increase the left index. If too large, decrease the right index. Every step rules out one position. Time O(n), extra space O(1).",
    "code": "static boolean sortedPair(int[] a, int target) {\n    int lo = 0, hi = a.length - 1;\n    while (lo < hi) {\n        long sum = (long) a[lo] + a[hi];\n        if (sum == target) return true;\n        if (sum < target) lo++;\n        else hi--;\n    }\n    return false;\n}",
    "trace": "[1,2,7,9], target 9|1+9 too large|2+7 hits after 1+7",
    "question": "Why is sorted order essential?",
    "answer": "Only ordering guarantees that replacing the right end cannot increase the sum. If the input is unsorted, sort a copy or use a hash map.",
    "link": "https://usaco.guide/silver/two-pointers"
  },
  "d4": {
    "title": "Fixed sliding window",
    "why": "Find the largest sum of k consecutive elements. Move one position at a time. Add the value entering the window and subtract the value leaving it. The first window supplies the initial maximum, even if all numbers are negative. O(n) time and O(1) extra space.",
    "code": "static long peak(int[] a, int k) {\n    if (k <= 0 || k > a.length) throw new IllegalArgumentException();\n    long sum = 0, best = Long.MIN_VALUE;\n    for (int i = 0; i < a.length; i++) {\n        sum += a[i];\n        if (i >= k) sum -= a[i - k];\n        if (i >= k - 1) best = Math.max(best, sum);\n    }\n    return best;\n}",
    "trace": "[2,5] totals 7|[5,1] totals 6|[1,8] wins with 9",
    "question": "What if all totals are negative?",
    "answer": "Zero would be an imaginary empty interval. Start below all valid totals and only score a complete window. In a live stream keep the last k entries for eviction.",
    "link": "https://usaco.guide/silver/two-pointers"
  },
  "d5": {
    "title": "Variable window and duplicate IDs",
    "why": "Keep the longest run of unique events. When an ID repeats within the window, move the left edge one past its previous position. Expected O(n) time, O(u) space for u IDs.",
    "code": "static int uniqueRun(int[] ids) {\n    Map<Integer, Integer> last = new HashMap<>();\n    int left = 0, best = 0;\n    for (int i = 0; i < ids.length; i++) {\n        Integer j = last.put(ids[i], i);\n        if (j != null) left = Math.max(left, j + 1);\n        best = Math.max(best, i - left + 1);\n    }\n    return best;\n}",
    "trace": "[1,2] length 2|Second 2 moves left to 2|Last 1 leaves left at 2",
    "question": "Why use Math.max when updating the left edge?",
    "answer": "A previous occurrence may already be outside the window. Moving backwards on [1,2,2,1] would include both copies of 2.",
    "link": "https://usaco.guide/silver/two-pointers"
  },
  "d6": {
    "title": "Prefix sums with negative values",
    "why": "A subarray sum equals the current prefix sum minus an earlier prefix sum. For a target k, count previous sums equal to current minus k. Repeated sums represent different start positions. Expected time O(n), space O(n).",
    "code": "static long countSlices(int[] a, int target) {\n    Map<Long, Long> freq = new HashMap<>();\n    freq.put(0L, 1L);\n    long sum = 0, hits = 0;\n    for (int x : a) {\n        sum += x;\n        hits += freq.getOrDefault(sum - target, 0L);\n        freq.merge(sum, 1L, Long::sum);\n    }\n    return hits;\n}",
    "trace": "[1, -1, 1], target 1|Prefix sums 0, 1, 0, 1|3 matching slices",
    "question": "Why seed the map with zero once?",
    "answer": "It represents the prefix sum before the first item. Without it you miss every valid slice starting at index zero. Count matches before adding this balance so an empty slice never counts.",
    "link": "https://usaco.guide/silver/prefix-sums",
    "detail": "For prefix sums 0, 1, 0, 1, the first 1 finds one earlier 0. The final 1 finds two earlier zeros. Together those give three subarrays whose sum is 1."
  },
  "d7": {
    "title": "Kadane’s maximum subarray",
    "why": "The maximum subarray ending at index i either starts there or extends the best subarray ending at i − 1. Keep that value and the best overall value separately. Time O(n), space O(1).",
    "code": "static long bestSlice(int[] a) {\n    if (a.length == 0) throw new IllegalArgumentException();\n    long end = a[0], best = end;\n    for (int i = 1; i < a.length; i++) {\n        end = Math.max(a[i], end + a[i]);\n        best = Math.max(best, end);\n    }\n    return best;\n}",
    "trace": "[-5,4,-1,3]|Ending sums -5,4,3,6|Best = 6",
    "question": "Why can a negative running prefix be abandoned?",
    "answer": "A negative prefix lowers the sum of every subarray that includes it. Starting again at the current element produces a better result.",
    "link": "https://cp-algorithms.com/others/maximum_average_segment.html"
  },
  "d8": {
    "title": "Merge intervals",
    "why": "Sort booked slots by starting time. Once a new start lies beyond the last merged end, no future booking can reconnect the two. Sorting costs O(n log n) and the merged list needs O(n) space.",
    "code": "record Span(int start, int end) {}\n\nstatic List<Span> merge(Span[] spans) {\n    Arrays.sort(spans, Comparator.comparingInt(Span::start));\n    List<Span> out = new ArrayList<>();\n    for (Span s : spans) {\n        if (out.isEmpty() || out.getLast().end < s.start) out.add(s);\n        else {\n            Span t = out.removeLast();\n            out.add(new Span(t.start, Math.max(t.end, s.end)));\n        }\n    }\n    return out;\n}",
    "trace": "[1,3] [2,4] [3,5]|Extend last end to 4|Finish with [1,5]",
    "question": "When do touching endpoints count as overlap?",
    "answer": "For closed intervals [1,3] and [3,5] share 3. For half-open bookings [1,3) and [3,5), equality permits a new meeting. State the convention first.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Arrays.html"
  },
  "d9": {
    "title": "Binary search for a boundary",
    "why": "Find the first sorted position whose value is at least x. Keep lo inclusive and hi exclusive. All positions before lo are too small. A match can have an earlier equal element. Time O(log n), space O(1).",
    "code": "static int lowerBound(int[] a, int x) {\n    int lo = 0, hi = a.length;\n    while (lo < hi) {\n        int mid = lo + (hi - lo) / 2;\n        if (a[mid] < x) lo = mid + 1;\n        else hi = mid;\n    }\n    return lo;\n}",
    "trace": "[2,4,4,8], x=4|Mid 2 matches, keep left|First match at 1",
    "question": "Why keep searching after an exact hit?",
    "answer": "The key might repeat earlier. Setting hi to mid keeps that boundary possible. At termination lo may equal n, so check bounds before reading.",
    "link": "https://cp-algorithms.com/num_methods/binary_search.html",
    "detail": "On [2, 4, 4, 8], the half-open range changes from [0, 4) to [0, 2), then [0, 1), then [1, 1). The answer is index 1. If every value were smaller than 4, the answer would be the array length."
  },
  "d10": {
    "title": "Binary search on the answer",
    "why": "Partition positive workloads in order into at most k batches. Minimize the maximum batch sum. Search between the largest single job and the total S. Each candidate takes one scan. Time O(n log(S + 1)), extra space O(1).",
    "code": "static long capacity(int[] jobs, int k) {\n    if (jobs.length == 0 || k < 1) throw new IllegalArgumentException();\n    long lo = maximum(jobs), hi = Arrays.stream(jobs).asLongStream().sum();\n    while (lo < hi) {\n        long cap = lo + (hi - lo) / 2;\n        int batches = 1;\n        long used = 0;\n        for (int job : jobs) {\n            if (used + job > cap) {\n                batches++;\n                used = 0;\n            }\n            used += job;\n        }\n        if (batches <= k) hi = cap;\n        else lo = cap + 1;\n    }\n    return lo;\n}",
    "trace": "Jobs [3, 2, 4], k = 2|Limit 4 needs 3 batches|Limit 5 needs 2",
    "question": "Why is binary search valid without a sorted input array?",
    "answer": "The yes/no answers are ordered. Once a capacity works, any larger capacity works too. For positive jobs, extending each batch as far as possible minimizes batch count.",
    "link": "https://cp-algorithms.com/num_methods/binary_search.html"
  },
  "d11": {
    "title": "Stack for nested brackets",
    "why": "The most recent unmatched opening bracket must close first. Store the expected closing character on a stack. Reject an unmatched or incorrect closing character immediately. Time O(n), worst-case space O(n).",
    "code": "static boolean balanced(String s) {\n    Deque<Character> want = new ArrayDeque<>();\n    for (int i = 0; i < s.length(); i++) {\n        char c = s.charAt(i);\n        switch (c) {\n            case '(' -> want.push(')');\n            case '[' -> want.push(']');\n            case '{' -> want.push('}');\n            default -> {\n                if (want.isEmpty() || want.pop() != c) return false;\n            }\n        }\n    }\n    return want.isEmpty();\n}",
    "trace": "Read ( then [|Expect ] before )|([)] fails at )",
    "question": "Why do matching totals miss invalid strings?",
    "answer": "The counts can be right while the order is wrong. A stack records nesting. A remaining expected closer at the end also signals failure.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/ArrayDeque.html"
  },
  "d12": {
    "title": "Monotonic stack for next greater",
    "why": "Store indexes whose next higher temperature is still unknown. When a warmer day appears, remove all colder indexes from the top of the stack and subtract their indexes from the current index. Time O(n), space O(n).",
    "code": "static int[] warmer(int[] t) {\n    int[] wait = new int[t.length];\n    Deque<Integer> pending = new ArrayDeque<>();\n    for (int i = 0; i < t.length; i++) {\n        while (!pending.isEmpty() && t[pending.peek()] < t[i]) {\n            int j = pending.pop();\n            wait[j] = i - j;\n        }\n        pending.push(i);\n    }\n    return wait;\n}",
    "trace": "Read 3,3|Both days still waiting|4 resolves waits 2 and 1",
    "question": "Does a loop inside a loop make this quadratic?",
    "answer": "Each index is pushed once and popped at most once. All pops across the whole scan cost O(n). Equal values stay because the question says strictly warmer.",
    "link": "https://cp-algorithms.com/data_structures/stack_queue_modification.html"
  },
  "d13": {
    "title": "Deque for sliding maxima",
    "why": "Return the maximum of every consecutive group of k elements. A later value at least as large stays in the window longer. Drop smaller or equal values at the back and expired indices at the front. O(n) time, O(k) working space plus output.",
    "code": "static int[] rollingMax(int[] a, int k) {\n    if (k <= 0 || k > a.length) throw new IllegalArgumentException();\n    int[] out = new int[a.length - k + 1];\n    Deque<Integer> q = new ArrayDeque<>();\n    for (int i = 0; i < a.length; i++) {\n        while (!q.isEmpty() && q.getFirst() <= i - k) q.removeFirst();\n        while (!q.isEmpty() && a[q.getLast()] <= a[i]) q.removeLast();\n        q.addLast(i);\n        if (i >= k - 1) out[i - k + 1] = a[q.getFirst()];\n    }\n    return out;\n}",
    "trace": "[5,1] max 5|[1,4] loses 5|[4,2] max 4",
    "question": "Why store positions rather than just values?",
    "answer": "The index says when each candidate expires. Each enters once and can leave only once. A Java ArrayDeque supports both ends efficiently.",
    "link": "https://cp-algorithms.com/data_structures/stack_queue_modification.html"
  },
  "d14": {
    "title": "Reverse a linked list",
    "why": "Each node knows only its next neighbor. Save that neighbor, turn the arrow around and move forward. O(n) time and O(1) extra space.",
    "code": "static class Node {\n    int value;\n    Node next;\n    Node(int value) { this.value = value; }\n}\n\nstatic Node reverse(Node head) {\n    Node prev = null;\n    while (head != null) {\n        Node next = head.next;\n        head.next = prev;\n        prev = head;\n        head = next;\n    }\n    return prev;\n}",
    "trace": "A → B → C|A → null, save B|C → B → A",
    "question": "What happens if you reverse the arrow before saving next?",
    "answer": "You lose the only path to the untouched suffix. At each step prev heads the reversed prefix and head starts the remaining list.",
    "link": "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/"
  },
  "d15": {
    "title": "Fast and slow pointers",
    "why": "Move one pointer by one node and a second pointer by two nodes. If a cycle exists, their relative distance changes by one on each iteration and they eventually meet. Time O(n), space O(1).",
    "code": "static boolean cyclic(Node head) {\n    Node slow = head, fast = head;\n    while (fast != null && fast.next != null) {\n        slow = slow.next;\n        fast = fast.next.next;\n        if (slow == fast) return true;\n    }\n    return false;\n}",
    "trace": "A → B → C → B|Slow B, fast C|Both reach C",
    "question": "What do you compare when two nodes store the same number?",
    "answer": "Compare node identity with ==. Equal payloads do not imply a cycle. If the fast pointer reaches the end the list is acyclic.",
    "link": "https://cp-algorithms.com/others/tortoise_and_hare.html"
  },
  "d16": {
    "title": "Tree depth with recursion",
    "why": "Define the height of an empty tree as zero. Each nonempty subtree contributes one plus the greater child height. This version counts nodes. Time O(n), recursion space O(h) for height h.",
    "code": "record Tree(int value, Tree left, Tree right) {}\n\nstatic int depth(Tree t) {\n    if (t == null) return 0;\n    return 1 + Math.max(depth(t.left), depth(t.right));\n}",
    "trace": "Missing child gives 0|Leaf gives 1|Parent of two leaves gives 2",
    "question": "What happens on a tree shaped like a linked list?",
    "answer": "The height may equal the number of nodes. Deep recursion can throw StackOverflowError. An explicit stack avoids relying on call-stack depth.",
    "link": "https://cp-algorithms.com/graph/depth-first-search.html"
  },
  "d17": {
    "title": "Validate a binary search tree",
    "why": "Every ancestor narrows the allowed range. A node in the left branch must stay below the root even after taking a right turn. O(n) time, O(h) stack space.",
    "code": "static boolean valid(Tree t, long low, long high) {\n    if (t == null) return true;\n    return low < t.value && t.value < high\n        && valid(t.left, low, t.value)\n        && valid(t.right, t.value, high);\n}",
    "trace": "Root 4|Left child 2|Right of 2 is 6, invalid",
    "question": "Why pass long bounds to an int tree?",
    "answer": "Open bounds must admit the smallest and largest int keys. Start with Long.MIN_VALUE and Long.MAX_VALUE. This version rejects duplicates.",
    "link": "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/"
  },
  "d18": {
    "title": "Heap for top K",
    "why": "Find the kth largest value, counting duplicates. A min-heap keeps the largest k values seen so far. When it grows past k, removing the minimum restores that property. The root then gives the answer. O(n log(k + 1)) time and O(k) space.",
    "code": "static int kthLargest(int[] a, int k) {\n    if (k <= 0 || k > a.length) throw new IllegalArgumentException();\n    Queue<Integer> top = new PriorityQueue<>();\n    for (int x : a) {\n        top.add(x);\n        if (top.size() > k) top.remove();\n    }\n    return top.element();\n}",
    "trace": "k=2, keep 7 and 3|Next 7 evicts 3|2 drops out, answer 7",
    "question": "Why use a min-heap for the largest values?",
    "answer": "Its root is the weakest shortlisted value. Replacing that one keeps the best k. Iterating a PriorityQueue does not promise sorted order.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/PriorityQueue.html"
  },
  "d19": {
    "title": "Breadth-first search for minimum hops",
    "why": "Find the fewest edges from one vertex to another in an unweighted graph. Process the queue in distance order. All vertices one step away are processed before vertices two steps away. O(V + E) time and O(V) space for V vertices and E edges.",
    "code": "static int hops(int[][] edges, int from, int to) {\n    int[] d = new int[edges.length];\n    Arrays.fill(d, -1);\n    Queue<Integer> q = new ArrayDeque<>();\n    d[from] = 0;\n    q.add(from);\n    while (!q.isEmpty()) {\n        int u = q.remove();\n        if (u == to) return d[u];\n        for (int v : edges[u]) {\n            if (d[v] != -1) continue;\n            d[v] = d[u] + 1;\n            q.add(v);\n        }\n    }\n    return -1;\n}",
    "trace": "0 reaches 1 and 2|Both receive distance 1|0 → 2 costs one hop",
    "question": "When should a vertex be marked visited?",
    "answer": "At enqueue time. Otherwise several parents can queue the same neighbor. The first discovery gives the shortest path when every edge has equal cost.",
    "link": "https://cp-algorithms.com/graph/breadth-first-search.html"
  },
  "d20": {
    "title": "Grid flood fill and depth-first search",
    "why": "Every unseen land square starts one island. Follow all its neighbors with a stack, marking land as water as you go. For r rows and c columns, O(rc) time and O(rc) worst-case extra space.",
    "code": "record Cell(int r, int c) {}\n\nstatic int islands(int[][] grid) {\n    int count = 0;\n    int[] move = {1, 0, -1, 0, 1};\n    Deque<Cell> stack = new ArrayDeque<>();\n    for (int r = 0; r < grid.length; r++) {\n        for (int c = 0; c < grid[r].length; c++) {\n            if (grid[r][c] == 0) continue;\n            count++;\n            stack.push(new Cell(r, c));\n            grid[r][c] = 0;\n            while (!stack.isEmpty()) {\n                Cell cell = stack.pop();\n                for (int i = 0; i < 4; i++) {\n                    int x = cell.r + move[i], y = cell.c + move[i + 1];\n                    if (x < 0 || x >= grid.length || y < 0 || y >= grid[x].length) continue;\n                    if (grid[x][y] == 1) {\n                        grid[x][y] = 0;\n                        stack.push(new Cell(x, y));\n                    }\n                }\n            }\n        }\n    }\n    return count;\n}",
    "trace": "110 over 001|Erase upper pair|Last 1 starts island 2",
    "question": "Why does the lower-right square count separately?",
    "answer": "The rule allows only horizontal and vertical movement. A diagonal would connect them under an eight-neighbor rule. The method changes the original grid.",
    "link": "https://usaco.guide/silver/flood-fill"
  },
  "d21": {
    "title": "Topological order for dependencies",
    "why": "Each service waits for a count of prerequisites. Start all zero-count services. Each completed one reduces the counters of its dependents. O(V + E) time and O(V) extra space.",
    "code": "static List<Integer> order(int[][] edges) {\n    int[] needs = new int[edges.length];\n    for (int[] row : edges) for (int v : row) needs[v]++;\n    Queue<Integer> ready = new ArrayDeque<>();\n    for (int i = 0; i < needs.length; i++) if (needs[i] == 0) ready.add(i);\n    List<Integer> done = new ArrayList<>();\n    while (!ready.isEmpty()) {\n        int u = ready.remove();\n        done.add(u);\n        for (int v : edges[u]) if (--needs[v] == 0) ready.add(v);\n    }\n    if (done.size() < edges.length) throw new IllegalArgumentException(\"Cycle\");\n    return done;\n}",
    "trace": "0 → 1, 0 → 2, 1 → 2|Finish 0, unlock 1|Finish 1, unlock 2",
    "question": "What proves there is a cycle?",
    "answer": "If work remains while the ready queue is empty, every remaining vertex needs an unfinished predecessor. Following predecessors in a finite graph must repeat a vertex.",
    "link": "https://cp-algorithms.com/graph/topological-sort.html"
  },
  "d22": {
    "title": "Dijkstra for weighted paths",
    "why": "Find the cheapest cost from one start vertex to every vertex. All edge weights must be nonnegative. Expand the cheapest known distance first. With duplicate heap entries, time is O(V + E log(E + 1)) and extra space is O(V + E).",
    "code": "record Edge(int to, int cost) {}\nrecord Visit(int vertex, long cost) {}\n\nstatic long[] distances(Edge[][] graph, int src) {\n    long[] d = new long[graph.length];\n    Arrays.fill(d, Long.MAX_VALUE);\n    d[src] = 0;\n    Queue<Visit> pq = new PriorityQueue<>(\n        Comparator.comparingLong(Visit::cost));\n    pq.add(new Visit(src, 0));\n    while (!pq.isEmpty()) {\n        Visit p = pq.remove();\n        if (p.cost != d[p.vertex]) continue;\n        for (Edge e : graph[p.vertex]) {\n            long candidate = p.cost + e.cost;\n            if (candidate < d[e.to]) {\n                d[e.to] = candidate;\n                pq.add(new Visit(e.to, candidate));\n            }\n        }\n    }\n    return d;\n}",
    "trace": "Direct route costs 9|Via node 2 costs 2+3|Choose 5, ignore old 9",
    "question": "Why skip an old heap entry when it finally comes out?",
    "answer": "A cheaper route already replaced it. The proof that a minimum-distance visit is final relies on nonnegative weights. For negative edges consider Bellman-Ford and check for reachable negative cycles.",
    "link": "https://cp-algorithms.com/graph/dijkstra_sparse.html"
  },
  "d23": {
    "title": "Union-find for connected groups",
    "why": "Each connected component has one representative root. A union links the smaller tree under the larger root. Path compression shortens later lookups. O(n) setup and space, amortized O(α(n)) per operation.",
    "code": "static class Groups {\n    final int[] parent, size;\n    Groups(int n) {\n        parent = new int[n];\n        size = new int[n];\n        Arrays.setAll(parent, i -> i);\n        Arrays.fill(size, 1);\n    }\n    int root(int i) {\n        while (i != parent[i]) {\n            parent[i] = parent[parent[i]];\n            i = parent[i];\n        }\n        return i;\n    }\n    boolean join(int a, int b) {\n        int x = root(a), y = root(b);\n        if (x == y) return false;\n        if (size[x] < size[y]) {\n            int tmp = x;\n            x = y;\n            y = tmp;\n        }\n        parent[y] = x;\n        size[x] += size[y];\n        return true;\n    }\n}",
    "trace": "Join 0 and 1|Join 1 and 2|Joining 2 and 0 is redundant",
    "question": "What does an unsuccessful union mean?",
    "answer": "The endpoints already belong to one component. In an undirected graph the extra connection closes a cycle. α is the inverse Ackermann function and grows very slowly.",
    "link": "https://cp-algorithms.com/data_structures/disjoint_set_union.html"
  },
  "d24": {
    "title": "Backtracking over subsets",
    "why": "Each position gives two recursive calls. One excludes the current value and one includes it. Undo the inclusion before returning. Copying all subsets costs O(n · 2ⁿ) time and output space, plus O(n) recursion and path space.",
    "code": "static List<List<Integer>> subsets(int[] a) {\n    List<List<Integer>> out = new ArrayList<>();\n    choose(a, 0, new ArrayList<>(), out);\n    return out;\n}\n\nstatic void choose(int[] a, int i, List<Integer> path, List<List<Integer>> out) {\n    if (i == a.length) {\n        out.add(List.copyOf(path));\n        return;\n    }\n    choose(a, i + 1, path, out);\n    path.add(a[i]);\n    choose(a, i + 1, path, out);\n    path.removeLast();\n}",
    "trace": "Start []|Skip or take 1|Add choices for 2, four sets",
    "question": "Why save List.copyOf(path)?",
    "answer": "The recursive calls share one mutable list. Saving its reference would let later changes rewrite completed answers. A snapshot preserves each branch’s result.",
    "link": "https://usaco.guide/bronze/intro-complete"
  },
  "d25": {
    "title": "Greedy interval scheduling",
    "why": "Choose the meeting that ends first. It leaves the most room for later meetings. Sorting costs O(n log n) time and Java’s object-array sort may use O(n) auxiliary space.",
    "code": "static int meetings(Span[] spans) {\n    Arrays.sort(spans, Comparator.comparingInt(Span::end));\n    int free = Integer.MIN_VALUE, count = 0;\n    for (Span s : spans) {\n        if (s.start < free) continue;\n        free = s.end;\n        count++;\n    }\n    return count;\n}",
    "trace": "[1,3] [2,4] [3,5]|Choose [1,3], skip [2,4]|Choose [3,5], count 2",
    "question": "How do you prove this greedy choice?",
    "answer": "Replace the first meeting of an optimal schedule with the earliest-ending one. It ends no later, so every subsequent meeting still fits. Repeat on the remainder.",
    "link": "https://usaco.guide/bronze/intro-greedy"
  },
  "d26": {
    "title": "Coin change and dynamic programming",
    "why": "Find the fewest coins that sum to an amount, with unlimited copies of each positive denomination. For each possible last coin c, a solution costs one plus the minimum for amount − c. Ignore unreachable remainders. O(amount × denominations) time and O(amount) space.",
    "code": "static int coins(int[] values, int amount) {\n    int[] best = new int[amount + 1];\n    Arrays.fill(best, amount + 1);\n    best[0] = 0;\n    for (int t = 1; t <= amount; t++) {\n        for (int v : values) {\n            if (v <= t) best[t] = Math.min(best[t], 1 + best[t - v]);\n        }\n    }\n    return best[amount] > amount ? -1 : best[amount];\n}",
    "trace": "Amount 6, coins 1, 3, 4|Greedy 4 + 1 + 1|Optimal 3 + 3",
    "question": "What should the base case and impossible case mean?",
    "answer": "Zero costs zero coins. Any feasible positive total needs at most amount coins because each coin is worth at least one. Use amount + 1 as an unreachable marker and return -1 for failure.",
    "link": "https://cp-algorithms.com/dynamic_programming/intro-to-dp.html",
    "detail": "For 1, 3 and 4, the minimum counts for amounts 0 through 6 are 0, 1, 2, 1, 1, 2 and 2. At 6, taking 4 leaves 2, which needs two more coins. Taking 3 leaves 3, which needs only one."
  },
  "d27": {
    "title": "Longest common subsequence",
    "why": "Compare two revisions while allowing skipped characters. Matching final characters extend a smaller answer. Otherwise remove one final character and take the better option. O(mn) time and O(n) working memory for the second string length n.",
    "code": "static int lcs(String a, String b) {\n    int[] prev = new int[b.length() + 1];\n    for (int i = 1; i <= a.length(); i++) {\n        int[] row = new int[prev.length];\n        for (int j = 1; j <= b.length(); j++) {\n            row[j] = a.charAt(i - 1) == b.charAt(j - 1)\n                ? 1 + prev[j - 1] : Math.max(prev[j], row[j - 1]);\n        }\n        prev = row;\n    }\n    return prev[b.length()];\n}",
    "trace": "abcde versus ace|Keep a, c and e|Length 3",
    "question": "How does a common substring differ?",
    "answer": "A substring has to stay contiguous. Subsequence matches may skip letters. Two rows suffice for length, but reconstructing the actual sequence usually needs more information.",
    "link": "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/"
  },
  "d28": {
    "title": "Longest increasing subsequence",
    "why": "For every achievable length, remember its smallest possible final value. A smaller tail gives future numbers more room. Binary search updates one slot per number in O(n log n) time and O(n) space.",
    "code": "static int lis(int[] a) {\n    int[] tails = new int[a.length];\n    int len = 0;\n    for (int x : a) {\n        int lo = 0, hi = len;\n        while (lo < hi) {\n            int mid = lo + (hi - lo) / 2;\n            if (tails[mid] < x) lo = mid + 1;\n            else hi = mid;\n        }\n        tails[lo] = x;\n        if (lo == len) len++;\n    }\n    return len;\n}",
    "trace": "3 starts [3]|1 replaces 3, second 1 ties|2 extends to [1,2]",
    "question": "Why replace the first tail greater than or equal to x?",
    "answer": "Equal values cannot extend a strictly increasing sequence. The tails table keeps options for different lengths and may contain entries from different histories.",
    "link": "https://cp-algorithms.com/dynamic_programming/longest_increasing_subsequence.html"
  },
  "d29": {
    "title": "0/1 knapsack and iteration order",
    "why": "Each item has a weight and a value and may be used once. Maximize total value without exceeding capacity C. For each capacity compare the previous result with the value obtained by adding this item. O(nC) time and O(C) space for integer capacity C.",
    "code": "static long pack(int[] weights, int[] values, int cap) {\n    long[] best = new long[cap + 1];\n    for (int i = 0; i < weights.length; i++) {\n        for (int c = cap; c >= weights[i]; c--) {\n            best[c] = Math.max(best[c], best[c - weights[i]] + values[i]);\n        }\n    }\n    return best[cap];\n}",
    "trace": "One item, weight 2|Capacity 4, value 9|One copy earns 9",
    "question": "Why loop over capacities backwards?",
    "answer": "This stops an item from seeing an update it made during the same pass. Iterating upwards would reuse the same item, wrongly reporting 18 here.",
    "link": "https://cp-algorithms.com/dynamic_programming/knapsack.html"
  },
  "d30": {
    "title": "Trie for prefix search",
    "why": "A dictionary can share the first few letters of many words. Follow one edge per character and mark word endings. Expected O(L) time per operation for length L and O(total characters) storage.",
    "code": "static class Trie {\n    final Map<Character, Trie> children = new HashMap<>();\n    boolean terminal;\n    void add(String word) {\n        Trie node = this;\n        for (int i = 0; i < word.length(); i++) {\n            node = node.children.computeIfAbsent(word.charAt(i), c -> new Trie());\n        }\n        node.terminal = true;\n    }\n    boolean contains(String word) {\n        Trie node = this;\n        for (int i = 0; i < word.length(); i++) {\n            node = node.children.get(word.charAt(i));\n            if (node == null) return false;\n        }\n        return node.terminal;\n    }\n}",
    "trace": "Insert cart|Path car exists|car is not yet a word",
    "question": "Why keep a separate terminal flag?",
    "answer": "A path can lead to longer words without being a stored word itself. An exact match needs the terminal flag. Prefix existence only requires the path.",
    "link": "https://cp-algorithms.com/string/aho_corasick.html"
  },
  "d31": {
    "title": "LRU cache with access order",
    "why": "A cache keeps recently touched pages. Reading a page moves it to the newest end. When full, evict the oldest entry. Expected O(1) get and put, O(capacity) storage.",
    "code": "static class Cache {\n    private final int limit;\n    private final LinkedHashMap<Integer, String> map = new LinkedHashMap<>(16, 0.75f, true);\n    Cache(int limit) {\n        if (limit < 0) throw new IllegalArgumentException();\n        this.limit = limit;\n    }\n    String get(int id) { return map.get(id); }\n    void put(int id, String item) {\n        map.put(id, Objects.requireNonNull(item));\n        if (map.size() > limit) map.pollFirstEntry();\n    }\n}",
    "trace": "Cache A then B|Read A, B becomes oldest|Insert C, evict B",
    "question": "Why can an ordinary get require coordination between threads?",
    "answer": "In an access-ordered LinkedHashMap, a read may change ordering. This teaching example assumes one thread. A concurrent map by itself cannot make compound eviction and ordering atomic.",
    "link": "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/LinkedHashMap.html"
  },
  "d32": {
    "title": "Bit operations and XOR cancellation",
    "why": "Each bit toggles whenever a number contains a one in that position. Matching pairs cancel. A single scan costs O(n) time and O(1) space.",
    "code": "static int singleton(int[] a) {\n    int value = 0;\n    for (int x : a) value ^= x;\n    return value;\n}",
    "trace": "9 XOR 4 = 13|13 XOR 9 = 4|Only 4 survives",
    "question": "Why can identical values cancel when far apart?",
    "answer": "XOR is associative and commutative. Every pair x XOR x gives zero, and x XOR zero leaves x. This solution relies on the stated multiplicities.",
    "link": "https://cp-algorithms.com/algebra/bit-manipulation.html"
  },
  "d33": {
    "title": "KMP substring search",
    "why": "A partial match already tells you about repeated beginnings. On a mismatch, keep the longest known ending that is also a beginning. Time O(n + m) and O(m) space for a pattern of length m.",
    "code": "static int match(String text, String needle) {\n    if (needle.isEmpty()) return 0;\n    int[] border = new int[needle.length()];\n    for (int i = 1, j = 0; i < needle.length(); i++) {\n        while (j > 0 && needle.charAt(i) != needle.charAt(j)) j = border[j - 1];\n        if (needle.charAt(i) == needle.charAt(j)) j++;\n        border[i] = j;\n    }\n    for (int i = 0, j = 0; i < text.length(); i++) {\n        while (j > 0 && text.charAt(i) != needle.charAt(j)) j = border[j - 1];\n        if (text.charAt(i) == needle.charAt(j)) j++;\n        if (j == needle.length()) return i - j + 1;\n    }\n    return -1;\n}",
    "trace": "Find aab in aaab|Third a reuses one a|Match begins at index 1",
    "question": "What information does the border array retain?",
    "answer": "For each pattern prefix it stores the length of its longest proper prefix that is also a suffix. Falling back to that length avoids rewinding the text pointer.",
    "link": "https://cp-algorithms.com/string/prefix-function.html"
  },
  "d34": {
    "title": "Fenwick tree for mutable totals",
    "why": "A dashboard needs running sums while old counters change. Keep overlapping blocks whose sizes are powers of two. Both updates and prefix queries take O(log n) time with O(n) space.",
    "code": "static class Fenwick {\n    private final long[] sums;\n    Fenwick(int size) { sums = new long[size + 1]; }\n    void add(int i, int delta) {\n        if (i < 1 || i >= sums.length) throw new IndexOutOfBoundsException();\n        while (i > 0 && i < sums.length) {\n            sums[i] += delta;\n            i += i & -i;\n        }\n    }\n    long prefix(int i) {\n        if (i < 0 || i >= sums.length) throw new IndexOutOfBoundsException();\n        long sum = 0;\n        while (i > 0) {\n            sum += sums[i];\n            i -= i & -i;\n        }\n        return sum;\n    }\n}",
    "trace": "Add 5 at 2, 8 at 3|Subtract 2 from slot 2|Prefix 4 = 11",
    "question": "Why use one-based indices?",
    "answer": "The low bit i & -i chooses the block size. At zero it would be zero and an update would never advance. A range sum [l,r] is prefix(r) minus prefix(l - 1).",
    "link": "https://cp-algorithms.com/data_structures/fenwick.html"
  },
  "d35": {
    "title": "Merge sort and divide and conquer",
    "why": "Divide the array into halves until each subarray has at most one element. Merge sorted halves by taking the smaller next value. Time O(n log n), auxiliary space O(n) including the shared temporary array.",
    "code": "static void mergeSort(int[] a) {\n    sort(a, new int[a.length], 0, a.length);\n}\n\nstatic void sort(int[] a, int[] tmp, int lo, int hi) {\n    if (hi - lo <= 1) return;\n    int mid = lo + (hi - lo) / 2;\n    sort(a, tmp, lo, mid);\n    sort(a, tmp, mid, hi);\n    int i = lo, j = mid;\n    for (int k = lo; k < hi; k++) {\n        if (j == hi || (i < mid && a[i] <= a[j])) tmp[k] = a[i++];\n        else tmp[k] = a[j++];\n    }\n    System.arraycopy(tmp, lo, a, lo, hi - lo);\n}",
    "trace": "Split [3,1,3,2]|[1,3] and [2,3]|Merge [1,2,3,3]",
    "question": "Why take the left value on a tie?",
    "answer": "It preserves the input order of equal keys, which makes the merge stable. At each recursion level all merges together visit n elements. There are about log₂ n levels.",
    "link": "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/"
  },
  "d36": {
    "title": "Quickselect for a rank",
    "why": "Pick a pivot and partition into smaller, equal and larger values. Keep only the region containing the requested rank. Random pivots give expected O(n) time, worst O(n²), and O(1) extra space here.",
    "code": "static int select(int[] a, int k) {\n    Objects.checkIndex(k, a.length);\n    int lo = 0, hi = a.length;\n    while (true) {\n        int pivot = a[ThreadLocalRandom.current().nextInt(lo, hi)];\n        int less = lo, i = lo, greater = hi;\n        while (i < greater) {\n            if (a[i] < pivot) swap(a, i++, less++);\n            else if (a[i] > pivot) swap(a, i, --greater);\n            else i++;\n        }\n        if (k < less) hi = less;\n        else if (k >= greater) lo = greater;\n        else return pivot;\n    }\n}\n\nstatic void swap(int[] a, int i, int j) {\n    int tmp = a[i];\n    a[i] = a[j];\n    a[j] = tmp;\n}",
    "trace": "[3,1,3,2], rank 2|Pivot 3 groups [1,2] [3,3]|Zero-based rank 2 gives 3",
    "question": "Why have a middle region of equal values?",
    "answer": "Every rank in that region is solved immediately. All-equal input ends in a single pass. A heap is often preferable when the input arrives as a stream.",
    "link": "https://cp-algorithms.com/sequences/k-th.html"
  },
  "d37": {
    "title": "Lowest common ancestor",
    "why": "The lowest common ancestor is the deepest node whose subtree contains both targets. If one target is on each side, their first shared parent is the answer. Time O(n), recursion space O(h).",
    "code": "static Tree lca(Tree root, Tree a, Tree b) {\n    if (root == null || root == a || root == b) return root;\n    Tree left = lca(root.left, a, b);\n    Tree right = lca(root.right, a, b);\n    if (left != null && right != null) return root;\n    return left != null ? left : right;\n}",
    "trace": "Root 4 has children 2 and 6|Each child returns a target|First split is 4",
    "question": "What if one target is an ancestor of the other?",
    "answer": "Return that target immediately. This version assumes both references exist. Without this assumption a single found target might be mistaken for a valid answer.",
    "link": "https://cp-algorithms.com/graph/lca.html"
  },
  "d38": {
    "title": "Memoization and climbing stairs",
    "why": "Every route ends with a move of one or two steps. Save each solved smaller staircase so another branch can reuse it. O(n) time, O(n) space including recursion.",
    "code": "static long stairs(int n) {\n    if (n < 0 || n > 91) throw new IllegalArgumentException();\n    return ways(n, new long[n + 1]);\n}\n\nstatic long ways(int n, long[] memo) {\n    if (n < 2) return 1;\n    if (memo[n] == 0) memo[n] = ways(n - 1, memo) + ways(n - 2, memo);\n    return memo[n];\n}",
    "trace": "Ways to 2 = 2|Ways to 3 = 3|Ways to 4 = 5",
    "question": "Why does zero stairs have one route?",
    "answer": "The empty sequence is one complete way to stand still. That makes a two-step move directly to step 2 count correctly. The long result fits through 91 steps.",
    "link": "https://cp-algorithms.com/dynamic_programming/intro-to-dp.html"
  },
  "d39": {
    "title": "Matrix staircase search",
    "why": "Start at the top-right corner of a matrix with sorted rows and columns. If the value is too large, eliminate the column. If too small, eliminate the row. Time O(rows + columns), extra space O(1).",
    "code": "static boolean locate(int[][] grid, int x) {\n    if (grid.length == 0) return false;\n    int r = 0, c = grid[0].length - 1;\n    while (r < grid.length && c >= 0) {\n        if (grid[r][c] == x) return true;\n        if (grid[r][c] > x) c--;\n        else r++;\n    }\n    return false;\n}",
    "trace": "Find 4 in [1,3,7] / [2,4,8]|7 too large, move left|3 too small, move down to 4",
    "question": "Can you always flatten this grid and binary-search it?",
    "answer": "No. The end of the first row can exceed the start of the second. Flattening only works when the entire row-major sequence is ordered.",
    "link": "https://cp-algorithms.com/num_methods/binary_search.html"
  }
}
