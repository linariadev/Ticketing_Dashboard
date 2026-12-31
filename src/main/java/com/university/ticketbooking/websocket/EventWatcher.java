package com.university.ticketbooking.websocket;

import com.university.ticketbooking.dto.EventResponse;
import com.university.ticketbooking.model.EventStatus;
import com.university.ticketbooking.repository.EventRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Le dashboard ecrit directement dans la base, sans passer par ce serveur : on relit les evenements publies
 * toutes les 2 secondes et on previent les navigateurs quand la liste change.
 */
@Component
public class EventWatcher {

    private final EventRepository events;
    private final LiveSocket liveSocket;
    private List<EventResponse> last;

    public EventWatcher(EventRepository events, LiveSocket liveSocket) {
        this.events = events;
        this.liveSocket = liveSocket;
    }

    @Scheduled(fixedDelay = 2000)
    public void check() {
        List<EventResponse> current = events.findWithRoomByStatus(EventStatus.PUBLISHED).stream()
                .map(EventResponse::from).toList();
        if (last != null && !current.equals(last)) {
            liveSocket.eventsChanged();
        }
        last = current;
    }
}
