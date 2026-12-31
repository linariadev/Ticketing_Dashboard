package com.university.ticketbooking.websocket;

import com.university.ticketbooking.concurrency.AdmissionGate;
import com.university.ticketbooking.service.SeatsChangedEvent;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.ConcurrentWebSocketSessionDecorator;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Diffuse en direct a tous les navigateurs : l'occupation (admis / en attente) et les changements de places.
 * Sens unique : les messages recus des clients sont ignores.
 */
@Component
public class LiveSocket extends TextWebSocketHandler {

    private final AdmissionGate gate;
    private final int capacity;
    private final Map<String, WebSocketSession> sessions = new ConcurrentHashMap<>();
    private String lastUsage = "";

    public LiveSocket(AdmissionGate gate, @Value("${booking.admission-capacity:50}") int capacity) {
        this.gate = gate;
        this.capacity = capacity;
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        // Envois limites a 2 s / 64 Ko : un client lent ne bloque pas les autres.
        WebSocketSession safe = new ConcurrentWebSocketSessionDecorator(session, 2000, 64 * 1024);
        sessions.put(session.getId(), safe);
        send(safe, usage());
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        sessions.remove(session.getId());
    }

    /** Toutes les 250 ms, envoie l'occupation seulement si elle a change. */
    @Scheduled(fixedDelay = 250)
    public void broadcastUsage() {
        String usage = usage();
        if (!usage.equals(lastUsage)) {
            lastUsage = usage;
            broadcast(usage);
        }
    }

    /** Apres le commit : les navigateurs qui rechargent le plan voient le nouvel etat. */
    @TransactionalEventListener
    public void seatsChanged(SeatsChangedEvent event) {
        broadcast("{\"type\":\"seats\",\"eventId\":" + event.eventId() + "}");
    }

    public void eventsChanged() {
        broadcast("{\"type\":\"events\"}");
    }

    private String usage() {
        return "{\"type\":\"usage\",\"active\":" + gate.activeCount()
                + ",\"waiting\":" + gate.waitingCount() + ",\"capacity\":" + capacity + "}";
    }

    private void broadcast(String json) {
        sessions.values().forEach(session -> send(session, json));
    }

    private void send(WebSocketSession session, String json) {
        try {
            session.sendMessage(new TextMessage(json));
        } catch (IOException | RuntimeException e) {
            sessions.remove(session.getId());
            try {
                session.close();
            } catch (IOException ignored) {
                // deja fermee
            }
        }
    }
}
