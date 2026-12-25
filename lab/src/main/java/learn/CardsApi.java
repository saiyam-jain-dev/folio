package learn;

import java.net.URI;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;

@RestController
@RequestMapping("/cards")
class CardsApi {
    record Create(@NotBlank @Size(max = 160) String prompt) {}
    record Answer(@NotNull Boolean remembered) {}

    private final Reviews reviews;

    CardsApi(Reviews reviews) {
        this.reviews = reviews;
    }

    @PostMapping
    ResponseEntity<Card> create(@Valid @RequestBody Create request) {
        Card card = reviews.create(request.prompt());
        return ResponseEntity.created(URI.create("/cards/" + card.id())).body(card);
    }

    @GetMapping("/{id}")
    Card get(@PathVariable long id) {
        return reviews.get(id);
    }

    @PostMapping("/{id}/reviews")
    Card review(@PathVariable long id, @Valid @RequestBody Answer answer) {
        return reviews.review(id, answer.remembered());
    }

    @ExceptionHandler(MissingCard.class)
    ProblemDetail missing() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, "No such card");
    }
}
