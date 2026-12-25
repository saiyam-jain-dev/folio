// JDK 25. From lab, run java Launch.java red "dark blue"
// Change one line at a time. Predict the output, then try it.
public class Launch {
    public static void main(String[] args) {
        System.out.println("Number of arguments = " + args.length);
        for (int i = 0; i < args.length; i++) {
            System.out.println("args[" + i + "] = " + args[i]);
        }
        int[] values = {1};
        change(values);
        System.out.println("The caller reads " + values[0]);
        if (values[0] != 8) throw new AssertionError("Check shared array vs local assignment");

        record Key(int user, int id) {}
        var labels = new java.util.HashMap<Key, String>();
        labels.put(new Key(3, 8), "ready");
        String value = labels.get(new Key(3, 8));
        System.out.println("A second key with the same fields found " + value);
        if (!"ready".equals(value)) throw new AssertionError("Check equals and hashCode");
    }

    static void change(int[] values) {
        values[0] = 8;
        values = new int[]{3};
        System.out.println("The reassigned parameter reads " + values[0]);
    }
}
