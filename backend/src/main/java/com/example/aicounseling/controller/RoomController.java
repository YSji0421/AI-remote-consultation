package com.example.aicounseling.controller;

import com.example.aicounseling.entity.Room;
import com.example.aicounseling.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/rooms")
@RequiredArgsConstructor
@CrossOrigin(origins = "*") // For React dev server
public class RoomController {

    private final RoomRepository roomRepository;

    @GetMapping
    public List<Room> getAllRooms() {
        return roomRepository.findAll();
    }

    @PostMapping
    public Room createRoom(@RequestParam String name) {
        Room room = Room.builder()
                .id(UUID.randomUUID().toString())
                .name(name)
                .build();
        return roomRepository.save(room);
    }
}
