package be.farmmatch;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.nio.charset.StandardCharsets;
import java.security.Principal;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api")
class AccountController {
    static final String REGIONS = "Antwerpen|Vlaams-Brabant|Limburg|Oost-Vlaanderen|West-Vlaanderen|"
        + "Brussel|Waals-Brabant|Henegouwen|Luik|Luxemburg|Namen";

    record Profile(String id, String email, String name, String farmName, String location,
                   String region, String searchRegion) {}

    record Registration(@Valid @NotNull ProfileInput profile,
                        @NotBlank @Size(min = 8, max = 72) String password) {}

    record ProfileInput(@NotBlank @Email @Size(max = 254) String email,
                        @NotBlank @Size(max = 100) String name,
                        @NotBlank @Size(max = 100) String farmName,
                        @NotBlank @Size(max = 100) String location,
                        @NotBlank @Pattern(regexp = REGIONS) String region,
                        @Pattern(regexp = REGIONS) String searchRegion) {}

    record Login(@NotBlank @Size(max = 254) String email, @NotBlank @Size(max = 72) String password) {}
    record Credentials(String id, String passwordHash) {}
    record LoginResult(String token, Profile user) {}

    private final JdbcClient db;
    private final PasswordEncoder passwords;
    private final SecurityConfig security;
    private final String unusedPasswordHash;

    AccountController(JdbcClient db, PasswordEncoder passwords, SecurityConfig security) {
        this.db = db;
        this.passwords = passwords;
        this.security = security;
        unusedPasswordHash = passwords.encode(UUID.randomUUID().toString());
    }

    @PostMapping("/auth/register")
    @ResponseStatus(HttpStatus.CREATED)
    Profile register(@Valid @RequestBody Registration registration) {
        if (tooLong(registration.password())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Het wachtwoord is te lang.");
        }
        String id = UUID.randomUUID().toString();
        var profile = registration.profile();
        try {
            db.sql("""
                INSERT INTO accounts (id, email, password_hash, name, farm_name, location, region, search_region)
                VALUES (:id, :email, :hash, :name, :farm, :location, :region, :search)
                """).param("id", id).param("email", email(profile.email()))
                .param("hash", passwords.encode(registration.password()))
                .param("name", profile.name().strip()).param("farm", profile.farmName().strip())
                .param("location", profile.location().strip()).param("region", profile.region())
                .param("search", profile.searchRegion()).update();
        } catch (DuplicateKeyException error) {
            throw emailInUse();
        }
        return profile(id);
    }

    @PostMapping("/auth/login")
    LoginResult login(@Valid @RequestBody Login input) {
        var credentials = db.sql("SELECT id, password_hash FROM accounts WHERE email = :email")
            .param("email", email(input.email())).query(Credentials.class).optional();
        String hash = credentials.map(Credentials::passwordHash).orElse(unusedPasswordHash);
        if (tooLong(input.password()) || !passwords.matches(input.password(), hash) || credentials.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "E-mailadres of wachtwoord is onjuist.");
        }
        String id = credentials.get().id();
        return new LoginResult(security.login(id), profile(id));
    }

    @PostMapping("/auth/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void logout(@RequestHeader("Authorization") String authorization) {
        security.logout(authorization);
    }

    @GetMapping("/me")
    Profile me(Principal user) {
        return profile(user.getName());
    }

    @PutMapping("/me")
    Profile update(Principal user, @Valid @RequestBody ProfileInput input) {
        try {
            db.sql("""
                UPDATE accounts SET email = :email, name = :name, farm_name = :farm, location = :location,
                    region = :region, search_region = :search WHERE id = :id
                """).param("id", user.getName()).param("email", email(input.email()))
                .param("name", input.name().strip()).param("farm", input.farmName().strip())
                .param("location", input.location().strip()).param("region", input.region())
                .param("search", input.searchRegion()).update();
        } catch (DuplicateKeyException error) {
            throw emailInUse();
        }
        return profile(user.getName());
    }

    private Profile profile(String id) {
        return db.sql("SELECT id, email, name, farm_name, location, region, search_region FROM accounts WHERE id = :id")
            .param("id", id).query(Profile.class).single();
    }

    private static String email(String value) {
        return value.strip().toLowerCase(Locale.ROOT);
    }

    private static boolean tooLong(String password) {
        return password.getBytes(StandardCharsets.UTF_8).length > 72;
    }

    private static ResponseStatusException emailInUse() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "Dit e-mailadres is al in gebruik.");
    }
}

@RestControllerAdvice
class ApiErrors {
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    ResponseEntity<Map<String, String>> oversized() {
        return status(AnimalPhotoStore.tooLarge());
    }

    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<Map<String, String>> status(ResponseStatusException error) {
        return ResponseEntity.status(error.getStatusCode())
            .body(Map.of("message", error.getReason() == null ? "De aanvraag kon niet worden verwerkt." : error.getReason()));
    }

    @ExceptionHandler({MethodArgumentNotValidException.class, HttpMessageNotReadableException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Map<String, String> invalid() {
        return Map.of("message", "Controleer of alle verplichte velden correct zijn ingevuld.");
    }
}
