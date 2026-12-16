package be.farmmatch;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.Valid;
import jakarta.validation.Validator;
import jakarta.validation.constraints.*;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.Principal;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/animals")
class AnimalController {
    record Animal(String id, String ownerId, String name, String breed, String sex, BigDecimal age,
                  BigDecimal weight, BigDecimal milkYield, String health, boolean vaccinated, String father,
                  String mother, String description, String photo, String purpose, String status,
                  String farmName, String location, String region, @JsonIgnore String photoRefs) {
        public List<String> getPhotoIds() {
            return photoRefs == null ? List.of() : List.of(photoRefs.split(","));
        }
    }

    record AnimalInput(
        @NotBlank @Size(max = 70) String name,
        @NotBlank @Pattern(regexp = "Holstein|Belgisch witblauw|Jersey|Limousin") String breed,
        @NotBlank @Pattern(regexp = "Vrouwelijk|Mannelijk") String sex,
        @NotNull @PositiveOrZero @Digits(integer = 6, fraction = 4) BigDecimal age,
        @NotNull @Positive @Digits(integer = 7, fraction = 4) BigDecimal weight,
        @PositiveOrZero @Digits(integer = 6, fraction = 4) BigDecimal milkYield,
        @NotBlank @Size(max = 100) String health,
        boolean vaccinated,
        @Size(max = 80) String father,
        @Size(max = 80) String mother,
        @Size(max = 500) String description,
        @NotBlank @Pattern(regexp = "holstein|belgian-blue|jersey|limousin") String photo,
        @NotBlank @Pattern(regexp = "Fokkerij|Aankoop|Verkoop") String purpose,
        @NotBlank @Pattern(regexp = "active|draft") String status
    ) {}

    record AnimalStats(long receivedInterests, long newMatchesThisMonth) {}

    private static final String ANIMALS = """
        SELECT a.*, u.farm_name, u.location, u.region,
               (SELECT LISTAGG(p.id, ',') WITHIN GROUP (ORDER BY p.photo_position)
                FROM animal_photos p WHERE p.animal_id = a.id) AS photo_refs
        FROM animals a JOIN accounts u ON a.owner_id = u.id
        """;
    private final JdbcClient db;
    private final AnimalPhotoStore photos;
    private final JsonMapper json;
    private final Validator validator;

    AnimalController(JdbcClient db, AnimalPhotoStore photos, JsonMapper json, Validator validator) {
        this.db = db;
        this.photos = photos;
        this.json = json;
        this.validator = validator;
    }

    @GetMapping
    List<Animal> discover(Principal user) {
        return db.sql(ANIMALS + """
            WHERE a.status = 'active' AND a.owner_id <> :owner
              AND NOT EXISTS (SELECT 1 FROM reviews r WHERE r.reviewer_id = :owner AND r.animal_id = a.id)
            ORDER BY a.created_at, a.id
            """).param("owner", user.getName()).query(Animal.class).list();
    }

    @GetMapping("/mine")
    List<Animal> mine(Principal user) {
        return db.sql(ANIMALS + " WHERE a.owner_id = :owner AND a.status <> 'deleted' ORDER BY a.created_at, a.id")
            .param("owner", user.getName()).query(Animal.class).list();
    }

    @GetMapping("/mine/stats")
    AnimalStats stats(Principal user) {
        String owner = user.getName();
        long interests = db.sql("""
            SELECT COUNT(*) FROM reviews r JOIN animals a ON a.id = r.animal_id
            WHERE a.owner_id = :owner AND a.status = 'active' AND r.interested
            """).param("owner", owner).query(Long.class).single();

        var zone = ZoneId.of("Europe/Brussels");
        var month = YearMonth.now(zone);
        long matches = db.sql("""
            SELECT COUNT(*) FROM matches WHERE (first_owner = :owner OR second_owner = :owner)
              AND created_at >= :start AND created_at < :end
            """).param("owner", owner)
            .param("start", month.atDay(1).atStartOfDay(zone).toOffsetDateTime())
            .param("end", month.plusMonths(1).atDay(1).atStartOfDay(zone).toOffsetDateTime())
            .query(Long.class).single();
        return new AnimalStats(interests, matches);
    }

    @GetMapping("/{id}")
    Animal detail(Principal user, @PathVariable String id) {
        return visibleAnimal(id, user.getName());
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    Animal create(Principal user, @Valid @RequestBody AnimalInput animal) {
        String id = UUID.randomUUID().toString();
        insertAnimal(id, user.getName(), animal);
        return visibleAnimal(id, user.getName());
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    Animal createWithPhotos(Principal user, @RequestParam("animal") String input,
                            @RequestParam(defaultValue = "") String photoOrder,
                            @RequestParam(required = false) String creationKey,
                            @RequestPart(name = "photos", required = false) List<MultipartFile> uploads) {
        String owner = user.getName();
        AnimalInput animal = photoInput(input);
        String id = UUID.randomUUID().toString();
        if (creationKey != null) {
            if (!creationKey.matches("[a-z0-9-]{1,60}")) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "De aanvraagcode is ongeldig.");
            }
            // The same create request can be retried if the first response was lost.
            id = UUID.nameUUIDFromBytes((owner + ":" + creationKey).getBytes(StandardCharsets.UTF_8)).toString();
        }
        String animalId = id;
        try {
            photos.save(animalId, photoOrder, uploads == null ? List.of() : uploads,
                () -> insertAnimal(animalId, owner, animal));
        } catch (DuplicateKeyException error) {
            Animal previous = visibleAnimal(animalId, owner);
            if (!previous.ownerId().equals(owner)) throw missing();
            return previous;
        }
        return visibleAnimal(animalId, owner);
    }

    private void insertAnimal(String id, String owner, AnimalInput animal) {
        db.sql("""
            INSERT INTO animals (name, breed, sex, age, weight, milk_yield, health, vaccinated, father, mother,
                description, photo, purpose, status, id, owner_id)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """).params(parameters(animal, id, owner)).update();
    }

    @PutMapping(path = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    Animal update(Principal user, @PathVariable String id, @Valid @RequestBody AnimalInput animal) {
        updateAnimal(id, user.getName(), animal);
        return visibleAnimal(id, user.getName());
    }

    @PutMapping(path = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    Animal updateWithPhotos(Principal user, @PathVariable String id, @RequestParam("animal") String input,
                            @RequestParam(defaultValue = "") String photoOrder,
                            @RequestPart(name = "photos", required = false) List<MultipartFile> uploads) {
        String owner = user.getName();
        AnimalInput animal = photoInput(input);
        photos.save(id, photoOrder, uploads == null ? List.of() : uploads, () -> updateAnimal(id, owner, animal));
        return visibleAnimal(id, owner);
    }

    private AnimalInput photoInput(String input) {
        try {
            AnimalInput animal = json.readValue(input, AnimalInput.class);
            if (animal != null && validator.validate(animal).isEmpty()) return animal;
        } catch (JacksonException ignored) {
            // Report the same validation message for invalid form fields and malformed JSON.
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Controleer of alle verplichte velden correct zijn ingevuld.");
    }

    private void updateAnimal(String id, String owner, AnimalInput animal) {
        int changed = db.sql("""
            UPDATE animals SET name = ?, breed = ?, sex = ?, age = ?, weight = ?, milk_yield = ?,
                health = ?, vaccinated = ?, father = ?, mother = ?, description = ?, photo = ?, purpose = ?, status = ?
            WHERE id = ? AND owner_id = ? AND status <> 'deleted'
            """).params(parameters(animal, id, owner)).update();
        if (changed == 0) {
            throw missing();
        }
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void remove(Principal user, @PathVariable String id) {
        photos.save(id, "", List.of(), () -> {
            // Keep the animal reference for existing matches, but remove it from listings.
            int changed = db.sql("UPDATE animals SET status = 'deleted' WHERE id = :id AND owner_id = :owner AND status <> 'deleted'")
                .param("id", id).param("owner", user.getName()).update();
            if (changed == 0) throw missing();
        });
    }

    private Animal visibleAnimal(String id, String ownerId) {
        return db.sql(ANIMALS + " WHERE a.id = :id AND a.status <> 'deleted' AND (a.status = 'active' OR a.owner_id = :owner)")
            .param("id", id).param("owner", ownerId).query(Animal.class).optional().orElseThrow(AnimalController::missing);
    }

    private static Object[] parameters(AnimalInput animal, String id, String owner) {
        return new Object[] {animal.name().strip(), animal.breed(), animal.sex(), animal.age(), animal.weight(),
            "Vrouwelijk".equals(animal.sex()) ? animal.milkYield() : null,
            animal.health().strip(), animal.vaccinated(), animal.father(), animal.mother(), animal.description(),
            animal.photo(), animal.purpose(), animal.status(), id, owner};
    }

    static ResponseStatusException missing() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Dit dier is niet beschikbaar.");
    }
}
