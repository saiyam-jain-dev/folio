package learn;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
class JdbcCards implements CardStore {
    private final JdbcClient db;

    JdbcCards(JdbcClient db) {
        this.db = db;
    }

    public Card create(String prompt) {
        long id = db.sql("select next value for card_ids").query(Long.class).single();
        db.sql("insert into cards(id, prompt, level) values (?, ?, 0)")
            .params(id, prompt).update();
        return new Card(id, prompt, 0);
    }

    public Optional<Card> find(long id) {
        return db.sql("select id, prompt, level from cards where id = ?")
            .param(id).query(Card.class).optional();
    }

    public Optional<Card> lock(long id) {
        return db.sql("select id, prompt, level from cards where id = ? for update")
            .param(id).query(Card.class).optional();
    }

    public void saveReview(Card card, boolean remembered) {
        db.sql("update cards set level = ? where id = ?")
            .params(card.level(), card.id()).update();
        db.sql("insert into reviews(card_id, remembered) values (?, ?)")
            .params(card.id(), remembered).update();
    }
}
