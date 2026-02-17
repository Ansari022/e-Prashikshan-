package com.cdac.eprashikshan.service;

import com.cdac.eprashikshan.dto.GeminiQuestionResponse;
import com.cdac.eprashikshan.model.Question;
import com.cdac.eprashikshan.repository.QuestionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class QuestionService {

    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private GeminiService geminiService;

    /**
     * MASTER FUNCTION: Generates 60 questions (3 batches of 20).
     */
    @Transactional
    public String createQuestionPool(String subject, String topic) {
        System.out.println("🚀 STARTING POOL GENERATION FOR: " + topic);
        int totalSaved = 0;

        // Loop 3 times to get 60 questions (3 x 20)
        for (int i = 1; i <= 3; i++) {
            System.out.println("... Fetching Batch " + i + "/3");

            try {
                // Ask for 20 questions
                List<GeminiQuestionResponse> batch = geminiService.generateQuestions(topic, 20);

                // Retry once if empty
                if (batch.isEmpty()) {
                    System.out.println("⚠️ Batch empty. Retrying...");
                    Thread.sleep(1000);
                    batch = geminiService.generateQuestions(topic, 20);
                }

                // Save to Database
                for (GeminiQuestionResponse dto : batch) {
                    Question q = new Question();
                    q.setSubject(subject);
                    q.setTopic(topic);
                    q.setQuestionText(dto.getQuestionText());
                    q.setCorrectOption(dto.getCorrectOption());
                    q.setOptions(dto.getOptions());
                    questionRepository.save(q);
                    totalSaved++;
                }

                // Safety Sleep (5 seconds)
                if (i < 3) Thread.sleep(5000);

            } catch (Exception e) {
                System.err.println("❌ Batch " + i + " failed: " + e.getMessage());
            }
        }

        return "🎉 POOL READY: Saved " + totalSaved + " questions for " + topic;
    }
}