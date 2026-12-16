package be.farmmatch;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;
import java.time.OffsetDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/matches")
class MatchController {
    record Match(String id, String farmName, String animalName, String photo, String coverPhotoId, String lastMessage,
                 OffsetDateTime lastActivity, long unread) {}
    record Message(long id, String senderId, String body, OffsetDateTime sentAt) {}
    record Draft(@NotBlank @Size(max = 1000) String body) {}
    record ReadReceipt(@Positive long throughId) {}

    private static final String MATCHES = """
        SELECT m.id, u.farm_name, a.name AS animal_name, a.photo, msg.body AS last_message,
               (SELECT p.id FROM animal_photos p WHERE p.animal_id = a.id AND a.status = 'active'
                ORDER BY p.photo_position FETCH FIRST 1 ROW ONLY) AS cover_photo_id,
               COALESCE(msg.sent_at, m.created_at) AS last_activity,
               (SELECT COUNT(*) FROM messages unread
                WHERE unread.match_id = m.id AND unread.sender_id <> :user AND unread.read_at IS NULL) AS unread
        FROM matches m
        JOIN accounts u ON u.id = CASE WHEN m.first_owner = :user THEN m.second_owner ELSE m.first_owner END
        JOIN animals a ON a.id = CASE WHEN m.first_owner = :user THEN m.second_animal ELSE m.first_animal END
        LEFT JOIN messages msg ON msg.id = (SELECT MAX(recent.id) FROM messages recent WHERE recent.match_id = m.id)
        WHERE (m.first_owner = :user OR m.second_owner = :user)
        """;
    private final JdbcClient db;

    MatchController(JdbcClient db) {
        this.db = db;
    }

    @GetMapping
    List<Match> matches(Principal user) {
        return db.sql(MATCHES + " ORDER BY last_activity DESC, m.id")
            .param("user", user.getName()).query(Match.class).list();
    }

    @GetMapping("/{id}")
    Match match(Principal user, @PathVariable String id) {
        return db.sql(MATCHES + " AND m.id = :id").param("user", user.getName()).param("id", id)
            .query(Match.class).optional().orElseThrow(MatchController::missing);
    }

    @GetMapping("/{id}/messages")
    List<Message> messages(Principal user, @PathVariable String id) {
        requireMember(id, user.getName());
        return db.sql("SELECT id, sender_id, body, sent_at FROM messages WHERE match_id = :id ORDER BY id")
            .param("id", id).query(Message.class).list();
    }

    @PostMapping("/{id}/messages")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void send(Principal user, @PathVariable String id, @Valid @RequestBody Draft message) {
        requireMember(id, user.getName());
        db.sql("INSERT INTO messages (match_id, sender_id, body) VALUES (:id, :sender, :body)")
            .param("id", id).param("sender", user.getName()).param("body", message.body().strip()).update();
    }

    @PostMapping("/{id}/read")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void markRead(Principal user, @PathVariable String id, @Valid @RequestBody ReadReceipt receipt) {
        requireMember(id, user.getName());
        db.sql("""
            UPDATE messages SET read_at = CURRENT_TIMESTAMP
            WHERE match_id = :id AND sender_id <> :user AND id <= :through AND read_at IS NULL
            """).param("id", id).param("user", user.getName()).param("through", receipt.throughId()).update();
    }

    private void requireMember(String id, String user) {
        db.sql("SELECT id FROM matches WHERE id = :id AND (first_owner = :user OR second_owner = :user)")
            .param("id", id).param("user", user).query(String.class).optional().orElseThrow(MatchController::missing);
    }

    private static ResponseStatusException missing() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Dit gesprek is niet beschikbaar.");
    }
}
