package learn;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CardTest {
    @Test void rememberedMovesOneStepWithoutChangingOriginal() {
        Card start = new Card(7, "Why DI?", 2);
        assertEquals(3, start.review(true).level());
        assertEquals(2, start.level());
    }
    @Test void levelStopsAtFive() {
        assertEquals(5, new Card(7, "Why DI?", 5).review(true).level());
    }
    @Test void forgettingResetsProgress() {
        assertEquals(0, new Card(7, "Why DI?", 4).review(false).level());
    }
}
