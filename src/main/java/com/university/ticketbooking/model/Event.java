package com.university.ticketbooking.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "event")
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false)
    private LocalDateTime startDateTime;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EventStatus status = EventStatus.DRAFT;

    @ManyToOne(optional = false)
    @JoinColumn(name = "room_id")
    private Room room;

    @OneToMany(mappedBy = "event", cascade = CascadeType.ALL)
    private List<EventSeat> eventSeats = new ArrayList<>();

    // Informations d'affichage utilisees par le site
    private String category;
    private String city;
    private String layout;
    private String teams; // "Maroc:ma,France:fr"
    private String wiki;  // "fr:Titre|en:Titre"
    @Column(precision = 10, scale = 2)
    private BigDecimal basePrice;

    protected Event() {}

    public void update(String title, String description, LocalDateTime start, String category, String city) {
        this.title = title;
        this.description = description;
        this.startDateTime = start;
        this.category = category;
        this.city = city;
    }

    @jakarta.persistence.Column(columnDefinition = "MEDIUMTEXT")
    private String photo;

    public String getPhoto() { return photo; }

    public void setPhoto(String photo) { this.photo = photo; }

    public void describe(String category, String city, String layout, String teams, String wiki, BigDecimal basePrice) {
        this.category = category;
        this.city = city;
        this.layout = layout;
        this.teams = teams;
        this.wiki = wiki;
        this.basePrice = basePrice;
    }

    public String getCategory() { return category; }
    public String getCity() { return city; }
    public String getLayout() { return layout; }
    public String getTeams() { return teams; }
    public String getWiki() { return wiki; }
    public BigDecimal getBasePrice() { return basePrice; }

    public Event(String title, String description, LocalDateTime startDateTime, Room room) {
        this.title = title;
        this.description = description;
        this.startDateTime = startDateTime;
        this.room = room;
    }

    public void addEventSeat(EventSeat eventSeat) { eventSeats.add(eventSeat); }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public LocalDateTime getStartDateTime() { return startDateTime; }
    public EventStatus getStatus() { return status; }
    public void setStatus(EventStatus status) { this.status = status; }
    public Room getRoom() { return room; }
    public List<EventSeat> getEventSeats() { return eventSeats; }
}
