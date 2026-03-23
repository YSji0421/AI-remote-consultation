package com.example.aicounseling.websocket;

import com.example.aicounseling.dto.SignalingMessage;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Slf4j
@Component
@RequiredArgsConstructor
public class SignalingHandler extends TextWebSocketHandler {

    private final ObjectMapper objectMapper;
    // Map of Room ID to a List of active WebSocketSessions
    private final Map<String, List<WebSocketSession>> roomSessions = new ConcurrentHashMap<>();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        log.info("New WebSocket connection established: {}", session.getId());
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        String payload = message.getPayload();
        SignalingMessage signalingMessage = objectMapper.readValue(payload, SignalingMessage.class);
        String roomId = signalingMessage.getRoomId();

        switch (signalingMessage.getType()) {
            case "join":
                roomSessions.computeIfAbsent(roomId, k -> new CopyOnWriteArrayList<>()).add(session);
                log.info("Session {} joined room {}", session.getId(), roomId);
                broadcastToOthersInRoom(roomId, session, message);
                break;
            case "leave":
                removeSessionFromRoom(roomId, session);
                log.info("Session {} left room {}", session.getId(), roomId);
                break;
            default:
                // For "offer", "answer", "ice", just broadcast to others in the same room
                broadcastToOthersInRoom(roomId, session, message);
                break;
        }
    }

    private void broadcastToOthersInRoom(String roomId, WebSocketSession senderSession, TextMessage message) throws Exception {
        List<WebSocketSession> sessions = roomSessions.get(roomId);
        if (sessions != null) {
            for (WebSocketSession s : sessions) {
                if (s.isOpen() && !s.getId().equals(senderSession.getId())) {
                    s.sendMessage(message);
                }
            }
        }
    }

    private void removeSessionFromRoom(String roomId, WebSocketSession session) {
        List<WebSocketSession> sessions = roomSessions.get(roomId);
        if (sessions != null) {
            sessions.remove(session);
            if (sessions.isEmpty()) {
                roomSessions.remove(roomId);
            }
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        log.info("WebSocket connection closed: {}", session.getId());
        roomSessions.forEach((roomId, sessions) -> {
            if (sessions.remove(session) && sessions.isEmpty()) {
                roomSessions.remove(roomId);
            }
        });
    }
}
