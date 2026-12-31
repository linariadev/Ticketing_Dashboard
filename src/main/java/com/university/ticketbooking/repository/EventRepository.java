package com.university.ticketbooking.repository;

import com.university.ticketbooking.model.Event;
import com.university.ticketbooking.model.EventStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByStatus(EventStatus status);
    @org.springframework.data.jpa.repository.Query("select e from Event e join fetch e.room where e.status = ?1 order by e.id")
    List<Event> findWithRoomByStatus(EventStatus status);
    boolean existsByTitleAndStartDateTime(String title, java.time.LocalDateTime startDateTime);
}
