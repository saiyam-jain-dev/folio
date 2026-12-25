import java.util.List;
import java.util.Map;

// Try this file before opening Spring. Run java FirstCard.java
public class FirstCard {
    record Card(long id, String prompt, int level) {
        Card review(boolean remembered) {
            int next = remembered ? Math.min(5, level + 1) : 0;
            return new Card(id, prompt, next);
        }
    }

    public static void main(String[] args) {
        Card start = new Card(7, "What is a bean?", 0);
        Card current = start;
        for (boolean remembered : List.of(true, true, false)) {
            current = current.review(remembered);
            System.out.println("Level " + current.level());
        }
        Map<Long, Card> cards = Map.of(current.id(), current);
        System.out.println(cards.get(7L).prompt());
        if (current.level() != 0 || start == current) {
            throw new AssertionError("Check how a new record replaces the old one");
        }
    }
}
