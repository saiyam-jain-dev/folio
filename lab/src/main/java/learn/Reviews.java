package learn;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class Reviews {
    private final CardStore store;

    Reviews(CardStore store) {
        this.store = store;
    }

    public Card create(String prompt) {
        return store.create(prompt.strip());
    }

    public Card get(long id) {
        return store.find(id).orElseThrow(MissingCard::new);
    }

    @Transactional
    public Card review(long id, boolean remembered) {
        Card before = store.lock(id).orElseThrow(MissingCard::new);
        Card after = before.review(remembered);
        store.saveReview(after, remembered);
        return after;
    }
}

class MissingCard extends RuntimeException {}
