package com.university.ticketbooking.websocket;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {

    private final LiveSocket liveSocket;

    public WebSocketConfig(LiveSocket liveSocket) {
        this.liveSocket = liveSocket;
    }

    /**
     * Sous /api pour passer par le meme proxy que l'API. Toute origine acceptee : derriere le proxy HTTPS
     * l'origine differe de la requete interne, et le flux ne contient que des compteurs publics.
     */
    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(liveSocket, "/api/ws").setAllowedOriginPatterns("*");
    }
}
