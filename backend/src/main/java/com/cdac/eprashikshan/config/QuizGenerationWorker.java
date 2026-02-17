package com.cdac.eprashikshan.config;

import com.cdac.eprashikshan.model.Topic;
import com.cdac.eprashikshan.model.TopicStatus;
import com.cdac.eprashikshan.repository.TopicRepository;
import com.cdac.eprashikshan.service.QuestionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;

import java.util.List;

@Configuration
@EnableScheduling
public class QuizGenerationWorker {

    @Autowired
    private TopicRepository topicRepository;

    @Autowired
    private QuestionService questionService;

    // Runs every 10 seconds to check for new work
    @Scheduled(fixedDelay = 10000)
    public void processQueue() {
        // 1. Find ONE topic that is PENDING
        // (We fetch all pending, but only process the first one to keep it single-threaded)
        List<Topic> pendingTopics = topicRepository.findByStatus(TopicStatus.PENDING);

        if (pendingTopics.isEmpty()) {
            return; // Nothing to do
        }

        Topic currentTask = pendingTopics.get(0);
        System.out.println("🏭 WORKER: Processing Queue Item: " + currentTask.getName());

        try {
            // 2. Call the AI Service (This takes ~20-60 seconds)
            // Note: We are passing keywords if available, or just name
            String context = currentTask.getName();
            if (currentTask.getKeywords() != null && !currentTask.getKeywords().isBlank()) {
                context += " (Focus on: " + currentTask.getKeywords() + ")";
            }

            // Generate 60 questions
            // Assuming subject is "General" or fetched from module relation
            questionService.createQuestionPool("General", context);

            // 3. Mark as LIVE (Success)
            currentTask.setStatus(TopicStatus.LIVE);
            topicRepository.save(currentTask);
            System.out.println("✅ WORKER: Finished " + currentTask.getName() + ". Status set to LIVE.");

        } catch (Exception e) {
            System.err.println("❌ WORKER FAILED for " + currentTask.getName() + ": " + e.getMessage());
            // Optional: You could set status back to NEW to let user try again
            // currentTask.setStatus(TopicStatus.NEW);
            // topicRepository.save(currentTask);
        }
    }
}