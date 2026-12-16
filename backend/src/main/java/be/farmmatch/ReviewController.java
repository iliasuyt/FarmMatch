package be.farmmatch;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.UUID;

@RestController
@RequestMapping("/api/animals")
class ReviewController {
    record Review(@NotBlank @Pattern(regexp = "like|skip") String action) {}
    record ReviewResult(boolean newMatch) {}

    private final JdbcClient db;
    private final TransactionTemplate transactions;

    ReviewController(JdbcClient db, TransactionTemplate transactions) {
        this.db = db;
        this.transactions = transactions;
    }

    @PostMapping("/{id}/reviews")
    synchronized ReviewResult review(Principal user, @PathVariable String id, @Valid @RequestBody Review input) {
        // Process both directions through the same transaction before another review can run.
        return transactions.execute(status -> saveReview(user.getName(), id, input.action().equals("like")));
    }

    private ReviewResult saveReview(String user, String id, boolean like) {
        String owner = db.sql("SELECT owner_id FROM animals WHERE id = :id AND owner_id <> :user AND status = 'active' FOR UPDATE")
            .param("id", id).param("user", user).query(String.class).optional().orElseThrow(AnimalController::missing);

        if (db.sql("SELECT interested FROM reviews WHERE reviewer_id = :user AND animal_id = :id")
            .param("user", user).param("id", id).query(Boolean.class).optional().isPresent()) {
            return new ReviewResult(false);
        }

        db.sql("INSERT INTO reviews (reviewer_id, animal_id, interested) VALUES (:user, :id, :like)")
            .param("user", user).param("id", id).param("like", like).update();
        if (!like) {
            return new ReviewResult(false);
        }

        var reciprocal = db.sql("""
            SELECT a.id FROM reviews r JOIN animals a ON a.id = r.animal_id
            WHERE r.reviewer_id = :owner AND r.interested AND a.owner_id = :user AND a.status = 'active'
            ORDER BY a.created_at, a.id FETCH FIRST 1 ROW ONLY
            """).param("owner", owner).param("user", user).query(String.class).optional();
        if (reciprocal.isEmpty()) {
            return new ReviewResult(false);
        }

        boolean userFirst = user.compareTo(owner) < 0;
        String first = userFirst ? user : owner;
        String second = userFirst ? owner : user;
        if (db.sql("SELECT id FROM matches WHERE first_owner = :first AND second_owner = :second")
            .param("first", first).param("second", second).query(String.class).optional().isPresent()) {
            return new ReviewResult(false);
        }

        db.sql("""
            INSERT INTO matches (id, first_owner, second_owner, first_animal, second_animal)
            VALUES (:id, :first, :second, :firstAnimal, :secondAnimal)
            """).param("id", UUID.randomUUID().toString()).param("first", first).param("second", second)
            .param("firstAnimal", userFirst ? reciprocal.get() : id)
            .param("secondAnimal", userFirst ? id : reciprocal.get()).update();
        return new ReviewResult(true);
    }
}
