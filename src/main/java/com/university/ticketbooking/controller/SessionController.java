package com.university.ticketbooking.controller;

import com.university.ticketbooking.exception.ResourceNotFoundException;
import com.university.ticketbooking.model.User;
import com.university.ticketbooking.model.UserRole;
import com.university.ticketbooking.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

/** Compte connecte, garde dans la session du serveur. Connexion par e-mail, sans mot de passe. */
@RestController
@RequestMapping("/api/session")
public class SessionController {

    private static final String USER_ID = "userId";

    private final UserService users;

    public SessionController(UserService users) {
        this.users = users;
    }

    record Login(@NotBlank @Size(max = 255) String name, @NotBlank @Email @Size(max = 255) String email) {}

    record Profile(@NotBlank @Size(max = 255) String name, @Size(max = 255) String city) {}

    record Account(Long id, String name, String email, String city) {
        static Account from(User u) {
            return new Account(u.getId(), u.getName(), u.getEmail(), u.getCity());
        }
    }

    @GetMapping
    public ResponseEntity<Account> current(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null || !(session.getAttribute(USER_ID) instanceof Long id)) {
            return ResponseEntity.noContent().build();
        }
        try {
            return ResponseEntity.ok(Account.from(users.getById(id)));
        } catch (ResourceNotFoundException e) {
            session.invalidate(); // compte supprime depuis la connexion
            return ResponseEntity.noContent().build();
        }
    }

    @PostMapping
    public Account login(@Valid @RequestBody Login login, HttpServletRequest request) {
        User user;
        try {
            user = users.getByEmail(login.email());
        } catch (ResourceNotFoundException e) {
            user = users.createUser(login.name(), login.email(), UserRole.USER);
        }
        HttpSession old = request.getSession(false);
        if (old != null) {
            old.invalidate(); // nouvel identifiant de session a chaque connexion
        }
        request.getSession(true).setAttribute(USER_ID, user.getId());
        return Account.from(user);
    }

    @PutMapping
    public Account update(@Valid @RequestBody Profile profile, HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null || !(session.getAttribute(USER_ID) instanceof Long id)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Connectez-vous pour modifier le profil");
        }
        return Account.from(users.updateProfile(id, profile.name(), profile.city()));
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
    }
}
