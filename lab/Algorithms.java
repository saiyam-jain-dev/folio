import java.util.*;
import java.util.concurrent.ThreadLocalRandom;

// In lab, run java Algorithms.java with JDK 25. No extra libraries or flags.
// Use each numbered method as a prompt. Cover it, write a solution, then run again.
// Inputs are non-null unless specified. Graphs use zero-based valid vertex IDs.
// Examples with constraints such as sorted arrays assume the caller meets them.
public class Algorithms {
    // 01. What is the largest wait time in a nonempty array?
    static int maximum(int[] a) {
        if (a.length == 0) throw new IllegalArgumentException();
        int best = a[0];
        for (int x : a) best = Math.max(best, x);
        return best;
    }

    // 02. Find two distinct indices that hit the target, or return an empty array.
    static int[] pair(int[] a, int target) {
        Map<Long, Integer> seen = new HashMap<>();
        for (int i = 0; i < a.length; i++) {
            Integer left = seen.get((long) target - a[i]);
            if (left != null) return new int[]{left, i};
            seen.put((long) a[i], i);
        }
        return new int[0];
    }

    // 03. Do two strings contain exactly the same Unicode code points?
    static boolean anagram(String a, String b) {
        Map<Integer, Integer> count = new HashMap<>();
        a.codePoints().forEach(c -> count.merge(c, 1, Integer::sum));
        b.codePoints().forEach(c -> count.merge(c, -1, Integer::sum));
        return count.values().stream().allMatch(n -> n == 0);
    }

    // 04. Does a sorted array contain two distinct positions summing to target?
    static boolean sortedPair(int[] a, int target) {
        int lo = 0, hi = a.length - 1;
        while (lo < hi) {
            long sum = (long) a[lo] + a[hi];
            if (sum == target) return true;
            if (sum < target) lo++;
            else hi--;
        }
        return false;
    }

    // 05. Largest sum of exactly k consecutive samples.
    static long peak(int[] a, int k) {
        if (k <= 0 || k > a.length) throw new IllegalArgumentException();
        long sum = 0, best = Long.MIN_VALUE;
        for (int i = 0; i < a.length; i++) {
            sum += a[i];
            if (i >= k) sum -= a[i - k];
            if (i >= k - 1) best = Math.max(best, sum);
        }
        return best;
    }

    // 06. Longest consecutive run with no repeated event ID.
    static int uniqueRun(int[] ids) {
        Map<Integer, Integer> last = new HashMap<>();
        int left = 0, best = 0;
        for (int i = 0; i < ids.length; i++) {
            Integer j = last.put(ids[i], i);
            if (j != null) left = Math.max(left, j + 1);
            best = Math.max(best, i - left + 1);
        }
        return best;
    }

    // 07. Count nonempty consecutive slices whose sum equals target.
    static long countSlices(int[] a, int target) {
        Map<Long, Long> freq = new HashMap<>();
        freq.put(0L, 1L);
        long sum = 0, hits = 0;
        for (int x : a) {
            sum += x;
            hits += freq.getOrDefault(sum - target, 0L);
            freq.merge(sum, 1L, Long::sum);
        }
        return hits;
    }

    // 08. Best sum from one nonempty consecutive slice.
    static long bestSlice(int[] a) {
        if (a.length == 0) throw new IllegalArgumentException();
        long end = a[0], best = end;
        for (int i = 1; i < a.length; i++) {
            end = Math.max(a[i], end + a[i]);
            best = Math.max(best, end);
        }
        return best;
    }

    // 09. Merge overlapping closed intervals. Consumes the input order.
    record Span(int start, int end) {}

    static List<Span> merge(Span[] spans) {
        Arrays.sort(spans, Comparator.comparingInt(Span::start));
        List<Span> out = new ArrayList<>();
        for (Span s : spans) {
            if (out.isEmpty() || out.getLast().end < s.start) out.add(s);
            else {
                Span t = out.removeLast();
                out.add(new Span(t.start, Math.max(t.end, s.end)));
            }
        }
        return out;
    }

    // 10. First sorted position with value >= x, or a.length.
    static int lowerBound(int[] a, int x) {
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] < x) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    // 11. Split positive workloads in order into at most k batches.
    static long capacity(int[] jobs, int k) {
        if (jobs.length == 0 || k < 1) throw new IllegalArgumentException();
        long lo = maximum(jobs), hi = Arrays.stream(jobs).asLongStream().sum();
        while (lo < hi) {
            long cap = lo + (hi - lo) / 2;
            int batches = 1;
            long used = 0;
            for (int job : jobs) {
                if (used + job > cap) {
                    batches++;
                    used = 0;
                }
                used += job;
            }
            if (batches <= k) hi = cap;
            else lo = cap + 1;
        }
        return lo;
    }

    // 12. Accept only well-nested round, square and curly brackets.
    static boolean balanced(String s) {
        Deque<Character> want = new ArrayDeque<>();
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            switch (c) {
                case '(' -> want.push(')');
                case '[' -> want.push(']');
                case '{' -> want.push('}');
                default -> {
                    if (want.isEmpty() || want.pop() != c) return false;
                }
            }
        }
        return want.isEmpty();
    }

    // 13. Days to the first strictly warmer reading. Zero if none.
    static int[] warmer(int[] t) {
        int[] wait = new int[t.length];
        Deque<Integer> pending = new ArrayDeque<>();
        for (int i = 0; i < t.length; i++) {
            while (!pending.isEmpty() && t[pending.peek()] < t[i]) {
                int j = pending.pop();
                wait[j] = i - j;
            }
            pending.push(i);
        }
        return wait;
    }

    // 14. Maximum inside each k-wide consecutive window.
    static int[] rollingMax(int[] a, int k) {
        if (k <= 0 || k > a.length) throw new IllegalArgumentException();
        int[] out = new int[a.length - k + 1];
        Deque<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < a.length; i++) {
            while (!q.isEmpty() && q.getFirst() <= i - k) q.removeFirst();
            while (!q.isEmpty() && a[q.getLast()] <= a[i]) q.removeLast();
            q.addLast(i);
            if (i >= k - 1) out[i - k + 1] = a[q.getFirst()];
        }
        return out;
    }

    // 15. Reverse the links of an acyclic list in place.
    static class Node {
        int value;
        Node next;
        Node(int value) { this.value = value; }
    }

    static Node reverse(Node head) {
        Node prev = null;
        while (head != null) {
            Node next = head.next;
            head.next = prev;
            prev = head;
            head = next;
        }
        return prev;
    }

    // 16. Detect a cycle without storing visited nodes.
    static boolean cyclic(Node head) {
        Node slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) return true;
        }
        return false;
    }

    // 17. Number of nodes on the longest root-to-leaf path.
    record Tree(int value, Tree left, Tree right) {}

    static int depth(Tree t) {
        if (t == null) return 0;
        return 1 + Math.max(depth(t.left), depth(t.right));
    }

    // 18. Is every key in a strict binary search tree position?
    static boolean valid(Tree t, long low, long high) {
        if (t == null) return true;
        return low < t.value && t.value < high
            && valid(t.left, low, t.value)
            && valid(t.right, t.value, high);
    }

    // 19. Kth largest observation, counting repeats.
    static int kthLargest(int[] a, int k) {
        if (k <= 0 || k > a.length) throw new IllegalArgumentException();
        Queue<Integer> top = new PriorityQueue<>();
        for (int x : a) {
            top.add(x);
            if (top.size() > k) top.remove();
        }
        return top.element();
    }

    // 20. Fewest hops in an unweighted directed graph. Return -1 if unreachable.
    static int hops(int[][] edges, int from, int to) {
        int[] d = new int[edges.length];
        Arrays.fill(d, -1);
        Queue<Integer> q = new ArrayDeque<>();
        d[from] = 0;
        q.add(from);
        while (!q.isEmpty()) {
            int u = q.remove();
            if (u == to) return d[u];
            for (int v : edges[u]) {
                if (d[v] != -1) continue;
                d[v] = d[u] + 1;
                q.add(v);
            }
        }
        return -1;
    }

    // 21. Count four-way land groups. Mutates a rectangular 0/1 grid.
    record Cell(int r, int c) {}

    static int islands(int[][] grid) {
        int count = 0;
        int[] move = {1, 0, -1, 0, 1};
        Deque<Cell> stack = new ArrayDeque<>();
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[r].length; c++) {
                if (grid[r][c] == 0) continue;
                count++;
                stack.push(new Cell(r, c));
                grid[r][c] = 0;
                while (!stack.isEmpty()) {
                    Cell cell = stack.pop();
                    for (int i = 0; i < 4; i++) {
                        int x = cell.r + move[i], y = cell.c + move[i + 1];
                        if (x < 0 || x >= grid.length || y < 0 || y >= grid[x].length) continue;
                        if (grid[x][y] == 1) {
                            grid[x][y] = 0;
                            stack.push(new Cell(x, y));
                        }
                    }
                }
            }
        }
        return count;
    }

    // 22. Build order for edges from prerequisite to dependent. Reject cycles.
    static List<Integer> order(int[][] edges) {
        int[] needs = new int[edges.length];
        for (int[] row : edges) for (int v : row) needs[v]++;
        Queue<Integer> ready = new ArrayDeque<>();
        for (int i = 0; i < needs.length; i++) if (needs[i] == 0) ready.add(i);
        List<Integer> done = new ArrayList<>();
        while (!ready.isEmpty()) {
            int u = ready.remove();
            done.add(u);
            for (int v : edges[u]) if (--needs[v] == 0) ready.add(v);
        }
        if (done.size() < edges.length) throw new IllegalArgumentException("Cycle");
        return done;
    }

    // 23. Smallest total cost from src. All edge costs must be nonnegative.
    record Edge(int to, int cost) {}
    record Visit(int vertex, long cost) {}

    static long[] distances(Edge[][] graph, int src) {
        long[] d = new long[graph.length];
        Arrays.fill(d, Long.MAX_VALUE);
        d[src] = 0;
        Queue<Visit> pq = new PriorityQueue<>(Comparator.comparingLong(Visit::cost));
        pq.add(new Visit(src, 0));
        while (!pq.isEmpty()) {
            Visit p = pq.remove();
            if (p.cost != d[p.vertex]) continue;
            for (Edge e : graph[p.vertex]) {
                long candidate = p.cost + e.cost;
                if (candidate < d[e.to]) {
                    d[e.to] = candidate;
                    pq.add(new Visit(e.to, candidate));
                }
            }
        }
        return d;
    }

    // 24. Merge groups and report whether an edge connected two different groups.
    static class Groups {
        final int[] parent, size;
        Groups(int n) {
            parent = new int[n];
            size = new int[n];
            Arrays.setAll(parent, i -> i);
            Arrays.fill(size, 1);
        }
        int root(int i) {
            while (i != parent[i]) {
                parent[i] = parent[parent[i]];
                i = parent[i];
            }
            return i;
        }
        boolean join(int a, int b) {
            int x = root(a), y = root(b);
            if (x == y) return false;
            if (size[x] < size[y]) {
                int tmp = x;
                x = y;
                y = tmp;
            }
            parent[y] = x;
            size[x] += size[y];
            return true;
        }
    }

    // 25. Enumerate every subset of distinct values.
    static List<List<Integer>> subsets(int[] a) {
        List<List<Integer>> out = new ArrayList<>();
        choose(a, 0, new ArrayList<>(), out);
        return out;
    }

    static void choose(int[] a, int i, List<Integer> path, List<List<Integer>> out) {
        if (i == a.length) {
            out.add(List.copyOf(path));
            return;
        }
        choose(a, i + 1, path, out);
        path.add(a[i]);
        choose(a, i + 1, path, out);
        path.removeLast();
    }

    // 26. Max count of nonoverlapping meetings. Endpoints can touch.
    static int meetings(Span[] spans) {
        Arrays.sort(spans, Comparator.comparingInt(Span::end));
        int free = Integer.MIN_VALUE, count = 0;
        for (Span s : spans) {
            if (s.start < free) continue;
            free = s.end;
            count++;
        }
        return count;
    }

    // 27. Minimum coins from positive denominations, unlimited reuse.
    static int coins(int[] values, int amount) {
        int[] best = new int[amount + 1];
        Arrays.fill(best, amount + 1);
        best[0] = 0;
        for (int t = 1; t <= amount; t++) {
            for (int v : values) {
                if (v <= t) best[t] = Math.min(best[t], 1 + best[t - v]);
            }
        }
        return best[amount] > amount ? -1 : best[amount];
    }

    // 28. Length of longest common subsequence of two ASCII strings.
    static int lcs(String a, String b) {
        int[] prev = new int[b.length() + 1];
        for (int i = 1; i <= a.length(); i++) {
            int[] row = new int[prev.length];
            for (int j = 1; j <= b.length(); j++) {
                row[j] = a.charAt(i - 1) == b.charAt(j - 1)
                    ? 1 + prev[j - 1] : Math.max(prev[j], row[j - 1]);
            }
            prev = row;
        }
        return prev[b.length()];
    }

    // 29. Longest strictly increasing subsequence length.
    static int lis(int[] a) {
        int[] tails = new int[a.length];
        int len = 0;
        for (int x : a) {
            int lo = 0, hi = len;
            while (lo < hi) {
                int mid = lo + (hi - lo) / 2;
                if (tails[mid] < x) lo = mid + 1;
                else hi = mid;
            }
            tails[lo] = x;
            if (lo == len) len++;
        }
        return len;
    }

    // 30. Choose each item at most once. Positive weights, nonnegative capacity.
    static long pack(int[] weights, int[] values, int cap) {
        long[] best = new long[cap + 1];
        for (int i = 0; i < weights.length; i++) {
            for (int c = cap; c >= weights[i]; c--) {
                best[c] = Math.max(best[c], best[c - weights[i]] + values[i]);
            }
        }
        return best[cap];
    }

    // 31. Distinguish saved words from shared prefixes (ASCII).
    static class Trie {
        final Map<Character, Trie> children = new HashMap<>();
        boolean terminal;
        void add(String word) {
            Trie node = this;
            for (int i = 0; i < word.length(); i++) {
                node = node.children.computeIfAbsent(word.charAt(i), c -> new Trie());
            }
            node.terminal = true;
        }
        boolean contains(String word) {
            Trie node = this;
            for (int i = 0; i < word.length(); i++) {
                node = node.children.get(word.charAt(i));
                if (node == null) return false;
            }
            return node.terminal;
        }
    }

    // 32. Single-threaded least recently used cache with non-null values.
    static class Cache {
        private final int limit;
        private final LinkedHashMap<Integer, String> map = new LinkedHashMap<>(16, 0.75f, true);
        Cache(int limit) {
            if (limit < 0) throw new IllegalArgumentException();
            this.limit = limit;
        }
        String get(int id) { return map.get(id); }
        void put(int id, String item) {
            map.put(id, Objects.requireNonNull(item));
            if (map.size() > limit) map.pollFirstEntry();
        }
    }

    // 33. One number occurs once. Every other number occurs twice.
    static int singleton(int[] a) {
        int value = 0;
        for (int x : a) value ^= x;
        return value;
    }

    // 34. Find the first match. Return a UTF-16 offset or -1.
    static int match(String text, String needle) {
        if (needle.isEmpty()) return 0;
        int[] border = new int[needle.length()];
        for (int i = 1, j = 0; i < needle.length(); i++) {
            while (j > 0 && needle.charAt(i) != needle.charAt(j)) j = border[j - 1];
            if (needle.charAt(i) == needle.charAt(j)) j++;
            border[i] = j;
        }
        for (int i = 0, j = 0; i < text.length(); i++) {
            while (j > 0 && text.charAt(i) != needle.charAt(j)) j = border[j - 1];
            if (text.charAt(i) == needle.charAt(j)) j++;
            if (j == needle.length()) return i - j + 1;
        }
        return -1;
    }

    // 35. Point updates and prefix sums using 1-based indices.
    static class Fenwick {
        private final long[] sums;
        Fenwick(int size) { sums = new long[size + 1]; }
        void add(int i, int delta) {
            if (i < 1 || i >= sums.length) throw new IndexOutOfBoundsException();
            while (i > 0 && i < sums.length) {
                sums[i] += delta;
                i += i & -i;
            }
        }
        long prefix(int i) {
            if (i < 0 || i >= sums.length) throw new IndexOutOfBoundsException();
            long sum = 0;
            while (i > 0) {
                sum += sums[i];
                i -= i & -i;
            }
            return sum;
        }
    }

    // 36. Sort in place with one shared scratch array.
    static void mergeSort(int[] a) {
        sort(a, new int[a.length], 0, a.length);
    }

    static void sort(int[] a, int[] tmp, int lo, int hi) {
        if (hi - lo <= 1) return;
        int mid = lo + (hi - lo) / 2;
        sort(a, tmp, lo, mid);
        sort(a, tmp, mid, hi);
        int i = lo, j = mid;
        for (int k = lo; k < hi; k++) {
            if (j == hi || (i < mid && a[i] <= a[j])) tmp[k] = a[i++];
            else tmp[k] = a[j++];
        }
        System.arraycopy(tmp, lo, a, lo, hi - lo);
    }

    // 37. Zero-based kth smallest. Rearranges the input.
    static int select(int[] a, int k) {
        Objects.checkIndex(k, a.length);
        int lo = 0, hi = a.length;
        while (true) {
            int pivot = a[ThreadLocalRandom.current().nextInt(lo, hi)];
            int less = lo, i = lo, greater = hi;
            while (i < greater) {
                if (a[i] < pivot) swap(a, i++, less++);
                else if (a[i] > pivot) swap(a, i, --greater);
                else i++;
            }
            if (k < less) hi = less;
            else if (k >= greater) lo = greater;
            else return pivot;
        }
    }

    static void swap(int[] a, int i, int j) {
        int tmp = a[i];
        a[i] = a[j];
        a[j] = tmp;
    }

    // 38. Lowest common ancestor. Both node references belong to the tree.
    static Tree lca(Tree root, Tree a, Tree b) {
        if (root == null || root == a || root == b) return root;
        Tree left = lca(root.left, a, b);
        Tree right = lca(root.right, a, b);
        if (left != null && right != null) return root;
        return left != null ? left : right;
    }

    // 39. Count routes up n stairs with one-step and two-step moves.
    static long stairs(int n) {
        if (n < 0 || n > 91) throw new IllegalArgumentException();
        return ways(n, new long[n + 1]);
    }

    static long ways(int n, long[] memo) {
        if (n < 2) return 1;
        if (memo[n] == 0) memo[n] = ways(n - 1, memo) + ways(n - 2, memo);
        return memo[n];
    }

    // 40. Search a rectangular grid whose rows and columns are ascending.
    static boolean locate(int[][] grid, int x) {
        if (grid.length == 0) return false;
        int r = 0, c = grid[0].length - 1;
        while (r < grid.length && c >= 0) {
            if (grid[r][c] == x) return true;
            if (grid[r][c] > x) c--;
            else r++;
        }
        return false;
    }

    private static int checks;

    private static void check(boolean ok, String label) {
        if (!ok) throw new AssertionError(label);
        checks++;
    }

    public static void main(String[] args) {
        check(maximum(new int[]{-8, -2, -3}) == -2, "Negative maximum");
        check(Arrays.equals(pair(new int[]{3, 3}, 6), new int[]{0, 1}), "Two copies");
        check(pair(new int[]{3}, 6).length == 0, "No double use");
        check(pair(new int[]{Integer.MAX_VALUE, 1}, Integer.MIN_VALUE).length == 0, "Overflow");
        check(anagram("feed", "deef") && !anagram("feed", "def"), "Counts");
        check(sortedPair(new int[]{1, 2, 7, 9}, 9), "Sorted pair");
        check(!sortedPair(new int[]{5}, 10), "One element");
        check(peak(new int[]{-8, -3, -1}, 2) == -4, "Negative peak");
        check(uniqueRun(new int[]{1, 2, 2, 1}) == 2, "Old duplicate");
        check(countSlices(new int[]{1, -1, 1}, 1) == 3, "Signed sums");
        check(countSlices(new int[]{0, 0}, 0) == 3, "Two zeroes");
        check(bestSlice(new int[]{-9, -1}) == -1, "Nonempty slice");
        Span[] spans = {new Span(3, 5), new Span(1, 3), new Span(2, 4)};
        check(merge(spans).equals(List.of(new Span(1, 5))), "Closed spans");
        check(lowerBound(new int[]{2, 4, 4, 8}, 4) == 1, "Leftmost");
        check(capacity(new int[]{3, 2, 4}, 2) == 5, "Batch size");
        check(balanced("{[]}") && !balanced("([)]") && !balanced("("), "Nesting");
        check(Arrays.equals(warmer(new int[]{3, 3, 4}), new int[]{2, 1, 0}), "Strictly warmer");
        check(Arrays.equals(rollingMax(new int[]{5, 1, 4, 2}, 2), new int[]{5, 4, 4}), "Expiry");
        Node a = new Node(1), b = new Node(2);
        a.next = b;
        check(reverse(a) == b && b.next == a && a.next == null, "Reverse");
        check(!cyclic(b), "Terminating list");
        a.next = b;
        check(cyclic(b), "Cycle");
        Tree left = new Tree(2, null, null), right = new Tree(6, null, null);
        Tree root = new Tree(4, left, right);
        check(depth(root) == 2 && depth(null) == 0, "Height in nodes");
        check(valid(root, Long.MIN_VALUE, Long.MAX_VALUE), "BST");
        Tree invalid = new Tree(4, new Tree(2, null, right), null);
        check(!valid(invalid, Long.MIN_VALUE, Long.MAX_VALUE), "Grandparent bound");
        check(kthLargest(new int[]{7, 3, 7, 2}, 2) == 7, "Repeated values");
        int[][] links = {{1, 2}, {2}, {}};
        check(hops(links, 0, 2) == 1 && hops(links, 2, 0) == -1, "Directed routes");
        check(islands(new int[][]{{1, 1, 0}, {0, 0, 1}}) == 2, "Diagonal");
        check(order(links).equals(List.of(0, 1, 2)), "Prerequisites");
        try {
            order(new int[][]{{1}, {0}});
            throw new AssertionError("Cycle was accepted");
        } catch (IllegalArgumentException expected) {
            checks++;
        }
        Edge[][] weights = {{new Edge(1, 9), new Edge(2, 2)}, {}, {new Edge(1, 3)}, {}};
        check(Arrays.equals(distances(weights, 0), new long[]{0, 5, 2, Long.MAX_VALUE}), "Costs");
        Groups groups = new Groups(3);
        check(groups.join(0, 1) && groups.join(1, 2) && !groups.join(2, 0), "Redundant edge");
        var powerset = subsets(new int[]{1, 2});
        check(powerset.size() == 4 && Set.copyOf(powerset).equals(
            Set.of(List.of(), List.of(1), List.of(2), List.of(1, 2))), "Distinct paths");
        check(meetings(spans) == 2, "Touching meetings");
        check(coins(new int[]{1, 3, 4}, 6) == 2 && coins(new int[]{2}, 3) == -1, "Change");
        check(lcs("abcde", "ace") == 3, "Subsequence");
        check(lis(new int[]{3, 1, 1, 2}) == 2, "Strict increase");
        check(pack(new int[]{2}, new int[]{9}, 4) == 9, "Only one copy");
        Trie trie = new Trie();
        trie.add("cart");
        check(!trie.contains("car") && trie.contains("cart"), "Prefix");
        Cache cache = new Cache(2);
        cache.put(1, "A");
        cache.put(2, "B");
        check("A".equals(cache.get(1)), "Cache access");
        cache.put(3, "C");
        check(cache.get(2) == null && "A".equals(cache.get(1)), "Eviction");
        check(singleton(new int[]{9, 4, 9}) == 4, "Cancellation");
        check(match("aaab", "aab") == 1 && match("abc", "d") == -1, "Match after overlap");
        Fenwick fenwick = new Fenwick(4);
        fenwick.add(2, 5);
        fenwick.add(3, 8);
        fenwick.add(2, -2);
        check(fenwick.prefix(4) == 11 && fenwick.prefix(2) == 3, "Prefix update");
        int[] sample = {3, 1, 3, 2};
        check(select(sample, 2) == 3, "Selection");
        mergeSort(sample);
        check(Arrays.equals(sample, new int[]{1, 2, 3, 3}), "Sort");
        check(lca(root, left, right) == root && lca(root, root, right) == root, "Ancestor");
        check(stairs(4) == 5 && stairs(0) == 1, "Routes");
        int[][] grid = {{1, 3, 7}, {2, 4, 8}};
        check(locate(grid, 4) && !locate(grid, 6), "Grid search");
        compareSmallInputs();
        System.out.println("40 patterns checked. " + checks + " checks passed.");
    }

    // Compare efficient solutions with simple exhaustive answers on tiny arrays.
    private static void compareSmallInputs() {
        Random rng = new Random(25);
        for (int test = 0; test < 150; test++) {
            int[] a = rng.ints(rng.nextInt(1, 12), -5, 6).toArray();
            int target = rng.nextInt(-5, 6);
            int[] sorted = a.clone();
            Arrays.sort(sorted);
            int[] copy = a.clone();
            mergeSort(copy);
            check(Arrays.equals(sorted, copy), "Sort " + test);
            for (int i = 0; i < a.length; i++) {
                check(select(a.clone(), i) == sorted[i], "Rank " + test);
            }
            int count = 0;
            long best = Long.MIN_VALUE;
            for (int i = 0; i < a.length; i++) {
                long sum = 0;
                for (int j = i; j < a.length; j++) {
                    sum += a[j];
                    if (sum == target) count++;
                    best = Math.max(best, sum);
                }
            }
            check(countSlices(a, target) == count, "Slice count " + test);
            check(bestSlice(a) == best, "Best slice " + test);
        }
    }
}
