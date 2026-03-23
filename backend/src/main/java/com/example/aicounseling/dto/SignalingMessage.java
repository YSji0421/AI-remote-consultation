package com.example.aicounseling.dto;

import lombok.Data;

@Data
public class SignalingMessage {
    private String type; // e.g., join, leave, offer, answer, ice
    private String roomId;
    private String sender;
    private Object data; // holds SDP or ICE Candidate
}
