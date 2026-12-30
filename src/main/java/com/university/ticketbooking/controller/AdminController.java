package com.university.ticketbooking.controller;

import com.university.ticketbooking.model.*;
import com.university.ticketbooking.repository.*;
import com.university.ticketbooking.service.EventService;
import jakarta.persistence.EntityManager;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final EventRepository events;
    private final ReservationRepository reservations;
    private final UserRepository users;
    private final EventService service;
    private final EntityManager em;
    private final String email, password, token = UUID.randomUUID().toString();

    public AdminController(EventRepository events, ReservationRepository reservations, UserRepository users,
            EventService service, EntityManager em,
            @Value("${ADMIN_EMAIL:admin@arenapass.ma}") String email, @Value("${ADMIN_PASSWORD:}") String password) {
        this.events = events; this.reservations = reservations; this.users = users;
        this.service = service; this.em = em; this.email = email; this.password = password;
    }

    record Login(String email, String password) {}
    record EventForm(String title, String description, LocalDateTime startDateTime, Long roomId, BigDecimal price, String category, String city, String photo) {}

    @PostMapping("/login")
    Map<String, String> login(@RequestBody Login l) {
        if (password.isBlank() || !email.equals(l.email()) || !password.equals(l.password()))
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        return Map.of("token", token);
    }

    private void check(String t) {
        if (!token.equals(t)) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
    }

    private static Map<String, Object> map(Object... kv) {
        var m = new LinkedHashMap<String, Object>();
        for (int i = 0; i < kv.length; i += 2) m.put((String) kv[i], kv[i + 1]);
        return m;
    }

    private Map<Long, Long> sold(List<Reservation> all) {
        return all.stream().filter(r -> r.getStatus() == ReservationStatus.CONFIRMED)
                .collect(Collectors.groupingBy(r -> r.getEvent().getId(), Collectors.summingLong(r -> r.getItems().size())));
    }

    private List<Map<String, Object>> eventViews(List<Reservation> all) {
        var sold = sold(all);
        Map<Long, Long> capacity = em.createQuery("select s.event.id, count(s) from EventSeat s group by s.event.id", Object[].class)
                .getResultStream().collect(Collectors.toMap(r -> (Long) r[0], r -> (Long) r[1]));
        var now = LocalDateTime.now();
        return events.findAll().stream().sorted(Comparator.comparing(Event::getStartDateTime)).map(e -> {
            String status = e.getStatus() == EventStatus.CANCELLED ? "Cancelled" : e.getStatus() == EventStatus.DRAFT ? "Draft"
                    : e.getStatus() == EventStatus.COMPLETED || e.getStartDateTime().plusHours(3).isBefore(now) ? "Completed"
                    : e.getStartDateTime().isBefore(now) ? "Ongoing" : "Upcoming";
            return map("id", e.getId(), "title", e.getTitle(), "description", e.getDescription(),
                    "category", Objects.toString(e.getCategory(), "Other"), "startDateTime", e.getStartDateTime(),
                    "venue", e.getRoom().getName(), "roomId", e.getRoom().getId(), "price", e.getBasePrice(),
                    "city", e.getCity(), "photo", e.getPhoto(), "teams", e.getTeams(), "wiki", e.getWiki(), "status", status,
                    "sold", sold.getOrDefault(e.getId(), 0L), "capacity", capacity.getOrDefault(e.getId(), 0L));
        }).toList();
    }

    private Map<String, Object> view(Reservation r) {
        return map("id", r.getId(), "user", r.getUser().getName(), "email", r.getUser().getEmail(),
                "eventId", r.getEvent().getId(), "event", r.getEvent().getTitle(), "tickets", r.getItems().size(),
                "seats", r.getItems().stream().map(i -> i.getEventSeat().getSeat().getLabel()).toList(),
                "total", r.getTotalAmount(), "date", r.getCreatedAt(), "status", r.getStatus(),
                "items", r.getItems().stream().map(i -> map("seat", i.getEventSeat().getSeat().getLabel(), "price", i.getPrice(),
                        "code", i.getTicket() == null ? null : i.getTicket().getCode(),
                        "qr", i.getTicket() == null ? null : i.getTicket().getQrCodeData())).toList());
    }

    @GetMapping("/dashboard")
    @Transactional(readOnly = true)
    Map<String, Object> dashboard(@RequestHeader("X-Admin-Token") String t) {
        check(t);
        var all = reservations.findAll();
        var views = eventViews(all);
        var confirmed = all.stream().filter(r -> r.getStatus() == ReservationStatus.CONFIRMED).toList();
        return map("tickets", confirmed.stream().mapToLong(r -> r.getItems().size()).sum(),
                "activeEvents", views.stream().filter(v -> v.get("status").equals("Upcoming") || v.get("status").equals("Ongoing")).count(),
                "users", users.count(),
                "revenue", confirmed.stream().map(Reservation::getTotalAmount).reduce(BigDecimal.ZERO, BigDecimal::add),
                "top", views.stream().sorted(Comparator.comparingLong((Map<String, Object> v) -> (Long) v.get("sold")).reversed()).limit(3).toList(),
                "upcoming", views.stream().filter(v -> v.get("status").equals("Upcoming")).limit(3).toList(),
                "byCategory", views.stream().collect(Collectors.groupingBy(v -> (String) v.get("category"), Collectors.summingLong(v -> (Long) v.get("sold")))),
                "byStatus", all.stream().collect(Collectors.groupingBy(Reservation::getStatus, Collectors.counting())));
    }

    @GetMapping("/events")
    @Transactional(readOnly = true)
    List<Map<String, Object>> listEvents(@RequestHeader("X-Admin-Token") String t) {
        check(t);
        return eventViews(reservations.findAll());
    }

    @GetMapping("/events/{id}/prices")
    @Transactional(readOnly = true)
    List<Map<String, Object>> prices(@RequestHeader("X-Admin-Token") String t, @PathVariable Long id) {
        check(t);
        return em.createQuery("select s.price, count(s) from EventSeat s where s.event.id = :id group by s.price order by s.price", Object[].class)
                .setParameter("id", id).getResultStream().map(r -> map("price", r[0], "seats", r[1])).toList();
    }

    @PostMapping("/events")
    @Transactional
    void create(@RequestHeader("X-Admin-Token") String t, @RequestBody EventForm f) {
        check(t);
        var e = service.createEvent(f.title(), f.description(), f.startDateTime(), f.roomId(), f.price());
        e.describe(f.category(), f.city(), null, null, null, f.price());
        e.setPhoto(f.photo());
        service.publishEvent(e.getId());
    }

    @PutMapping("/events/{id}")
    @Transactional
    void update(@RequestHeader("X-Admin-Token") String t, @PathVariable Long id, @RequestBody EventForm f) {
        check(t);
        var e = service.getById(id);
        e.update(f.title(), f.description(), f.startDateTime(), f.category(), f.city());
        if (f.photo() != null) e.setPhoto(f.photo());
    }

    @DeleteMapping("/events/{id}")
    @Transactional
    void delete(@RequestHeader("X-Admin-Token") String t, @PathVariable Long id) {
        check(t);
        if (reservations.findAll().stream().anyMatch(r -> r.getEvent().getId().equals(id)))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Event has reservations");
        events.delete(service.getById(id));
    }

    @GetMapping("/reservations")
    @Transactional(readOnly = true)
    List<Map<String, Object>> listReservations(@RequestHeader("X-Admin-Token") String t) {
        check(t);
        return reservations.findAll().stream().sorted(Comparator.comparing(Reservation::getCreatedAt).reversed()).map(this::view).toList();
    }
}
