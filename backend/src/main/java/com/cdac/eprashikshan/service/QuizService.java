package com.cdac.eprashikshan.service;

import com.cdac.eprashikshan.model.Question;
import com.cdac.eprashikshan.model.QuizAttempt;
import com.cdac.eprashikshan.repository.QuestionRepository;
import com.cdac.eprashikshan.repository.QuizAttemptRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class QuizService {

    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private QuizAttemptRepository quizAttemptRepository;

    // 🚀 CORRECTED: Back to Gemini 3 Flash Preview
    private static final String GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=";
    private static final String API_KEY = "AIzaSyBQvwgcVtCLeaVg3MoYkW1xR3g6i-pBpig";

    // Prevent double-refilling the same topic
    private static final Set<String> activeRefills = ConcurrentHashMap.newKeySet();

    // =========================================================
    // 1. STUDENT SIDE: START QUIZ
    // =========================================================
    @Transactional
    public List<Question> startQuiz(String subject, String topic) {
        // A. Fetch 15 questions
        List<Question> questions = questionRepository.findRandomQuestionsByTopic(topic, 15);

        // Force-load options
        questions.forEach(q -> q.getOptions().size());

        // B. Check Refill: If we dip below 40, start filling up to 50.
        // This ensures the tank is almost always full.
        long remaining = questionRepository.countByTopic(topic);
        if (remaining < 40) {
            System.out.println("⚠️ Pool at " + remaining + " for " + topic + ". Triggering Gemini 3 refill.");
            ensurePoolIsFull(subject, topic);
        }

        // C. "Burn" used questions
        if (!questions.isEmpty()) {
            questionRepository.deleteAll(questions);
        }

        return questions;
    }

    // =========================================================
    // 2. BACKGROUND REFILLER
    // =========================================================
    @Async
    public void ensurePoolIsFull(String subject, String topic) {
        if (activeRefills.contains(topic)) {
            return; // Already running
        }
        activeRefills.add(topic);

        try {
            System.out.println("🔄 Starting Gemini 3 Refill for: " + topic);

            // Loop until we have at least 50 questions
            for (int i = 0; i < 3; i++) {
                if (questionRepository.countByTopic(topic) >= 50) break;

                try {
                    System.out.println("   📡 Gemini 3: Fetching batch of 20 questions...");
                    fetchBatchFromAI(subject, topic, 20);
                    System.out.println("   ✅ Batch success.");

                    Thread.sleep(2000); // Polite wait

                } catch (Exception e) {
                    System.err.println("   ❌ Batch failed: " + e.getMessage());
                    if (e.getMessage().contains("429")) Thread.sleep(10000);
                }
            }
            System.out.println("✅ Gemini 3 Refill complete for: " + topic);

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            activeRefills.remove(topic);
        }
    }

    private void fetchBatchFromAI(String subject, String topic, int count) throws Exception {
        // ✅ SMART PROMPT: Focus on Student/Interview Level
        String prompt = "Generate " + count + " multiple-choice questions for the topic '" + topic + "' (Course: " + subject + "). " +
                "Target Audience: Computer Science Students preparing for placement interviews. " +
                "Difficulty: Mix of Basic (40%), Intermediate (40%), and Tricky (20%). " +
                "Style: Conceptual, 'What is the output?', and definition-based. " +
                "Return ONLY a raw JSON array. " +
                "Each object MUST have these keys: 'questionText', 'options' (array of 4 strings), and 'correctOption' (string). " +
                "CRITICAL: The key for the answers array is 'options' (plural). DO NOT use 'option'. No markdown.";

        String requestBody = "{ \"contents\": [{ \"parts\": [{ \"text\": \"" + prompt + "\" }] }] }";

        HttpClient client = HttpClient.newHttpClient();
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(GEMINI_API_URL + API_KEY))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                .build();

        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() == 429) {
            throw new RuntimeException("429 Rate Limit Exceeded");
        }

        ObjectMapper mapper = new ObjectMapper();
        var jsonNode = mapper.readTree(response.body());

        if (jsonNode.has("error")) throw new RuntimeException(jsonNode.get("error").toPrettyString());

        String rawText = jsonNode.path("candidates").get(0).path("content").path("parts").get(0).path("text").asText();

        int firstBracket = rawText.indexOf("[");
        int lastBracket = rawText.lastIndexOf("]");
        if (firstBracket == -1 || lastBracket == -1) throw new RuntimeException("No JSON found");

        String cleanJson = rawText.substring(firstBracket, lastBracket + 1);

        List<Question> newQuestions = mapper.readValue(cleanJson, new TypeReference<List<Question>>(){});
        for(Question q : newQuestions) {
            q.setSubject(subject);
            q.setTopic(topic);
        }
        questionRepository.saveAll(newQuestions);
    }

    public QuizAttempt saveAttempt(QuizAttempt attempt) {
        return quizAttemptRepository.save(attempt);
    }

    public List<QuizAttempt> getStudentHistory(String username) {
        return quizAttemptRepository.findByUsernameOrderByAttemptTimeDesc(username);
    }
}