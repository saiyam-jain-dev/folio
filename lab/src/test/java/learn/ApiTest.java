package learn;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.dao.DataAccessException;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class ApiTest {
    @Autowired MockMvc mvc;
    @Autowired JdbcClient db;
    @Autowired Reviews service;

    @Test void createReviewAndRead() throws Exception {
        String url = mvc.perform(post("/cards").contentType("application/json")
                .content("{\"prompt\":\"  Why DI?  \"}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.prompt").value("Why DI?"))
            .andReturn().getResponse().getHeader("Location");
        mvc.perform(post(url + "/reviews").contentType("application/json")
                .content("{\"remembered\":true}"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.level").value(1));
        mvc.perform(get(url)).andExpect(status().isOk()).andExpect(jsonPath("$.level").value(1));
    }

    @Test void blankPromptFailsValidation() throws Exception {
        mvc.perform(post("/cards").contentType("application/json").content("{\"prompt\":\"  \"}"))
            .andExpect(status().isBadRequest());
    }

    @Test void unknownCardIsMissing() throws Exception {
        mvc.perform(get("/cards/999999")).andExpect(status().isNotFound());
    }

    @Test void failedLogInsertRollsBackLevelChange() {
        Card card = service.create("What is a transaction?");
        db.sql("alter table reviews add constraint fail_log check (card_id <> " + card.id() + ")").update();
        try {
            assertThrows(DataAccessException.class, () -> service.review(card.id(), true));
            assertEquals(0, service.get(card.id()).level());
        } finally {
            db.sql("alter table reviews drop constraint fail_log").update();
        }
    }
}
