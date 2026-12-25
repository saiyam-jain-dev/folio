package learn;

import java.util.Optional;

interface CardStore {
    Card create(String prompt);
    Optional<Card> find(long id);
    Optional<Card> lock(long id);
    void saveReview(Card card, boolean remembered);
}
