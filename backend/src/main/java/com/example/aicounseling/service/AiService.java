package com.example.aicounseling.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class AiService {

    @Value("${google.gemini.api-key:}")
    private String apiKey;

    private final ObjectMapper objectMapper;
    private final RestTemplate restTemplate = new RestTemplate();
    private static final String GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=";

    public String summarizeTranscript(String transcript) {
        log.info("Summarizing transcript length: {}", transcript != null ? transcript.length() : 0);
        return callGemini("다음 심리 상담 녹취록을 3줄 이내로 핵심만 요약해줘:\\n\\n" + transcript);
    }

    public String generateFeedback(String transcript) {
        log.info("Generating feedback");
        return callGemini("다음 심리 상담 녹취록을 읽고, 상담사가 내담자에게 제안할 만한 구체적인 심리 치료 방법이나 조언을 3가지 작성해줘:\\n\\n" + transcript);
    }

    private String callGemini(String prompt) {
        if (apiKey == null || apiKey.isBlank() || apiKey.equals("YOUR_API_KEY_HERE")) {
            return "구글 Gemini API 키가 application.yml에 설정되지 않았습니다. API 키를 먼저 입력해주세요.";
        }

        try {
            String url = GEMINI_API_URL + apiKey;
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            Map<String, Object> textPart = new HashMap<>();
            textPart.put("text", prompt);
            
            Map<String, Object> parts = new HashMap<>();
            parts.put("parts", List.of(textPart));

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("contents", List.of(parts));

            HttpEntity<String> request = new HttpEntity<>(objectMapper.writeValueAsString(requestBody), headers);
            ResponseEntity<String> response = restTemplate.postForEntity(url, request, String.class);

            JsonNode rootNode = objectMapper.readTree(response.getBody());
            return rootNode.path("candidates").get(0).path("content").path("parts").get(0).path("text").asText();
        } catch (Exception e) {
            log.error("Gemini API Error", e);
            return "AI 요청 중 오류가 발생했습니다: " + e.getMessage();
        }
    }
}
