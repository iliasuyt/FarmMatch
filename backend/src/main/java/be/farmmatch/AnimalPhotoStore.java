package be.farmmatch;

import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.sql.init.dependency.DependsOnDatabaseInitialization;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.ImageIO;
import javax.imageio.stream.MemoryCacheImageInputStream;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.security.Principal;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
@DependsOnDatabaseInitialization
class AnimalPhotoStore {
    private static final Logger log = LoggerFactory.getLogger(AnimalPhotoStore.class);
    private static final int MAX_PHOTOS = 4;
    private static final int MAX_BYTES = 5 * 1024 * 1024;
    private static final Pattern FILE_ID = Pattern.compile("[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}");

    record PhotoRef(String id, String mediaType) {}

    private final JdbcClient db;
    private final TransactionTemplate transactions;
    private final Path directory;

    AnimalPhotoStore(JdbcClient db, TransactionTemplate transactions,
                     @Value("${farmmatch.photo-directory}") String directory) {
        this.db = db;
        this.transactions = transactions;
        this.directory = Path.of(directory).toAbsolutePath().normalize();
    }

    @PostConstruct
    void initialize() throws IOException {
        Files.createDirectories(directory);
        boolean installed = db.sql("""
            SELECT COUNT(*) FROM information_schema.tables
            WHERE table_schema = 'PUBLIC' AND table_name = 'ANIMAL_PHOTOS'
            """).query(Long.class).single() > 0;
        if (!installed) {
            if (db.sql("SELECT DATABASE_PATH()").query(String.class).optional().isPresent()
                && db.sql("SELECT COUNT(*) FROM accounts").query(Long.class).single() > 0) {
                Path backups = Files.createDirectories(directory.resolveSibling("backups"));
                Path backup = backups.resolve("farmmatch-before-photos-" + UUID.randomUUID() + ".zip");
                db.sql("BACKUP TO ?").param(backup.toString()).update();
            }
            db.sql("""
                CREATE TABLE IF NOT EXISTS animal_photos (
                    id VARCHAR(36) PRIMARY KEY,
                    animal_id VARCHAR(36) NOT NULL REFERENCES animals(id),
                    photo_position INTEGER NOT NULL,
                    media_type VARCHAR(20) NOT NULL
                )
                """).update();
        }

        // A stopped process can leave a generated file behind between disk and database writes.
        var storedIds = new HashSet<>(db.sql("SELECT id FROM animal_photos").query(String.class).list());
        try (var files = Files.list(directory)) {
            files.filter(file -> Files.isRegularFile(file, LinkOption.NOFOLLOW_LINKS))
                .map(file -> file.getFileName().toString())
                .filter(id -> FILE_ID.matcher(id).matches() && !storedIds.contains(id))
                .forEach(this::deleteFile);
        }
    }

    void save(String animalId, String photoOrder, List<MultipartFile> files, Runnable saveAnimal) {
        List<String> order = photoOrder.isEmpty() ? List.of() : List.of(photoOrder.split(",", -1));
        if (order.size() > MAX_PHOTOS) {
            throw invalid("Je kunt maximaal vier foto’s per dier opslaan.");
        }
        if (order.stream().filter("new"::equals).count() != files.size()) {
            throw invalid("De fotoselectie komt niet overeen met de bestanden.");
        }

        var added = new ArrayList<String>();
        var removed = new ArrayList<String>();
        try {
            transactions.executeWithoutResult(transaction -> {
                // This writes or locks the owned animal before changing its photo list.
                saveAnimal.run();
                var existing = db.sql("SELECT id FROM animal_photos WHERE animal_id = :animal")
                    .param("animal", animalId).query(String.class).list();
                var kept = new HashSet<String>();
                int nextUpload = 0;
                for (int position = 0; position < order.size(); position++) {
                    String slot = order.get(position);
                    if (slot.equals("new")) {
                        String id = UUID.randomUUID().toString();
                        String mediaType = writePhoto(id, files.get(nextUpload++), added);
                        db.sql("""
                            INSERT INTO animal_photos (id, animal_id, photo_position, media_type)
                            VALUES (:id, :animal, :position, :media)
                            """).param("id", id).param("animal", animalId)
                            .param("position", position).param("media", mediaType).update();
                    } else {
                        if (!existing.contains(slot) || !kept.add(slot)) {
                            throw new ResponseStatusException(HttpStatus.CONFLICT, "De fotoselectie is gewijzigd. Open het dier opnieuw.");
                        }
                        db.sql("UPDATE animal_photos SET photo_position = :position WHERE id = :id AND animal_id = :animal")
                            .param("position", position).param("id", slot).param("animal", animalId).update();
                    }
                }
                for (String id : existing) {
                    if (!kept.contains(id)) {
                        db.sql("DELETE FROM animal_photos WHERE id = :id AND animal_id = :animal")
                            .param("id", id).param("animal", animalId).update();
                        removed.add(id);
                    }
                }
            });
        } catch (RuntimeException error) {
            added.forEach(this::deleteFile);
            throw error;
        }
        removed.forEach(this::deleteFile);
    }

    ResponseEntity<byte[]> read(String id, String viewer) {
        if (!FILE_ID.matcher(id).matches()) throw missing();
        var photo = db.sql("""
            SELECT p.id, p.media_type FROM animal_photos p JOIN animals a ON a.id = p.animal_id
            WHERE p.id = :id AND a.status <> 'deleted' AND (a.status = 'active' OR a.owner_id = :viewer)
            """).param("id", id).param("viewer", viewer).query(PhotoRef.class).optional()
            .orElseThrow(AnimalPhotoStore::missing);
        try (var input = Files.newInputStream(file(photo.id()), LinkOption.NOFOLLOW_LINKS)) {
            byte[] contents = input.readNBytes(MAX_BYTES + 1);
            if (contents.length == 0 || contents.length > MAX_BYTES) throw missing();
            return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .contentType(MediaType.parseMediaType(photo.mediaType())).body(contents);
        } catch (IOException error) {
            throw missing();
        }
    }

    private String writePhoto(String id, MultipartFile upload, List<String> added) {
        if (upload.isEmpty()) throw invalid("Kies een geldige JPEG- of PNG-foto.");
        if (upload.getSize() > MAX_BYTES) throw tooLarge();

        BufferedImage image;
        String format;
        try (var input = upload.getInputStream(); var stream = new MemoryCacheImageInputStream(input)) {
            var readers = ImageIO.getImageReaders(stream);
            if (!readers.hasNext()) throw invalid("Kies een geldige JPEG- of PNG-foto.");
            var reader = readers.next();
            try {
                format = reader.getFormatName().toLowerCase(Locale.ROOT);
                if (!format.equals("jpeg") && !format.equals("png")) throw invalid("Kies een JPEG- of PNG-foto.");
                reader.setInput(stream, true, true);
                int width = reader.getWidth(0);
                int height = reader.getHeight(0);
                if (width > 6500 || height > 6500 || (long) width * height > 16_000_000) {
                    throw invalid("Kies een foto van maximaal 16 megapixel.");
                }
                boolean[] damaged = {false};
                reader.addIIOReadWarningListener((source, warning) -> damaged[0] = true);
                image = reader.read(0);
                if (damaged[0]) throw invalid("Deze foto is beschadigd. Kies een andere foto.");
            } finally {
                reader.dispose();
            }
        } catch (IOException | IllegalArgumentException | UnsupportedOperationException error) {
            throw invalid("Deze foto kon niet worden gelezen. Kies een geldige JPEG- of PNG-foto.");
        }

        if (format.equals("jpeg") && image.getType() != BufferedImage.TYPE_INT_RGB) {
            var rgb = new BufferedImage(image.getWidth(), image.getHeight(), BufferedImage.TYPE_INT_RGB);
            var graphics = rgb.createGraphics();
            graphics.drawImage(image, 0, 0, null);
            graphics.dispose();
            image = rgb;
        }

        // Save decoded pixels only. Original filenames, metadata and trailing data are discarded.
        Path target = file(id);
        try {
            try (var output = Files.newOutputStream(target, StandardOpenOption.CREATE_NEW, StandardOpenOption.WRITE)) {
                added.add(id);
                if (!ImageIO.write(image, format, output)) {
                    throw new IOException("Image writer unavailable");
                }
            }
            if (Files.size(target) > MAX_BYTES) throw tooLarge();
        } catch (IOException error) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "De foto kon niet worden opgeslagen. Probeer opnieuw.");
        }
        return "image/" + format;
    }

    private Path file(String id) {
        if (!FILE_ID.matcher(id).matches()) throw missing();
        return directory.resolve(id);
    }

    private void deleteFile(String id) {
        try {
            Files.deleteIfExists(file(id));
        } catch (IOException error) {
            log.warn("A generated animal photo could not be removed. Cleanup will retry on startup.");
        }
    }

    static ResponseStatusException tooLarge() {
        return new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE, "Kies maximaal vier foto’s van elk maximaal 5 MB.");
    }

    private static ResponseStatusException invalid(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    private static ResponseStatusException missing() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Deze foto is niet beschikbaar.");
    }
}

@RestController
class AnimalPhotoController {
    private final AnimalPhotoStore photos;

    AnimalPhotoController(AnimalPhotoStore photos) {
        this.photos = photos;
    }

    @GetMapping("/api/animal-photos/{id}")
    ResponseEntity<byte[]> photo(Principal user, @PathVariable String id) {
        return photos.read(id, user.getName());
    }
}
