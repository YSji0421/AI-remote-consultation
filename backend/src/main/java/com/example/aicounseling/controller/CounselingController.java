package com.example.aicounseling.controller;

import com.example.aicounseling.entity.CounselingSession;
import com.example.aicounseling.entity.Room;
import com.example.aicounseling.repository.CounselingSessionRepository;
import com.example.aicounseling.repository.RoomRepository;
import com.example.aicounseling.service.AiService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/counseling")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class CounselingController {

    private final CounselingSessionRepository sessionRepository;
    private final RoomRepository roomRepository;
    private final AiService aiService;

    @PostMapping("/end")
    public CounselingSession endSession(@RequestBody Map<String, String> payload) {
        String roomId = payload.get("roomId");
        String transcript = payload.get("transcript");

        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found"));

        String summary = aiService.summarizeTranscript(transcript);
        String feedback = aiService.generateFeedback(transcript);

        CounselingSession session = CounselingSession.builder()
                .room(room)
                .fullTranscript(transcript)
                .summary(summary)
                .aiFeedback(feedback)
                .build();

        return sessionRepository.save(session);
    }
}
