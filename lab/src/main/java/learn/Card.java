package learn;

public record Card(long id, String prompt, int level) {
    public Card review(boolean remembered) {
        return new Card(id, prompt, remembered ? Math.min(5, level + 1) : 0);
    }
}
