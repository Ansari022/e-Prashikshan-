package com.cdac.eprashikshan.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import java.util.Map;
import com.cdac.eprashikshan.dto.GeminiQuestionResponse;
import com.fasterxml.jackson.core.type.TypeReference;

@Service
public class GeminiService {

    private final WebClient webClient;
    private final ObjectMapper objectMapper; // Tool to read JSON

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.model}")
    private String modelId;

    @Value("${gemini.api.url}")
    private String baseUrl;

    public GeminiService(WebClient.Builder webClientBuilder, ObjectMapper objectMapper) {
        this.webClient = webClientBuilder.build();
        this.objectMapper = objectMapper;
    }

    /**
     * CORE FUNCTION 1: Generates Raw Text
     * Connects to Gemini and gets the JSON string.
     */
    public String fetchQuestions(String topic, int count) {
        String url = baseUrl + modelId + ":generateContent?key=" + apiKey;

        // ASK FOR EXACTLY 'count' QUESTIONS
        String prompt = "Generate " + count + " multiple-choice questions on the topic: '" + topic + "'. " +
                "Format the output strictly as a JSON Array. " +
                "Each object must have these keys: 'question_text', 'options' (an array of 4 strings), 'correct_option' (the correct string). " +
                "IMPORTANT: Do not use Markdown formatting. Just return the raw array.";

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt))))
        );

        try {
            String response = webClient.post().uri(url).bodyValue(requestBody)
                    .retrieve().bodyToMono(String.class).block();
            return extractTextFromGeminiResponse(response);
        } catch (Exception e) {
            return "ERROR: " + e.getMessage();
        }
    }

    /**
     * CORE FUNCTION 2: Parses into Java Objects
     * Uses Function 1 to get text, then converts it to a List of Questions.
     */
    public List<GeminiQuestionResponse> generateQuestions(String topic, int count) {
        String jsonResponse = fetchQuestions(topic, count);

        if (jsonResponse.startsWith("ERROR")) return List.of();

        try {
            return objectMapper.readValue(jsonResponse, new TypeReference<List<GeminiQuestionResponse>>(){});
        } catch (Exception e) {
            System.err.println("❌ JSON PARSING FAILED: " + e.getMessage());
            return List.of();
        }
    }

    // Helper to clean up Google's complex response
    private String extractTextFromGeminiResponse(String rawJson) {
        try {
            JsonNode root = objectMapper.readTree(rawJson);
            // Navigate to: candidates[0] -> content -> parts[0] -> text
            String text = root.path("candidates").get(0)
                    .path("content").path("parts").get(0)
                    .path("text").asText();

            // CLEANUP: Remove ```json and ``` if Gemini adds them
            return text.replace("```json", "").replace("```", "").trim();

        } catch (Exception e) {
            return "ERROR PARSING JSON: " + e.getMessage();
        }
    }

    // Keep this for testing (Optional)
    public String checkConnection() {
        return "Connection Active";
    }
}