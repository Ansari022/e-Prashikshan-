package com.cdac.eprashikshan.config; // <--- Note the new package name

import com.cdac.eprashikshan.model.Topic;
import com.cdac.eprashikshan.repository.TopicRepository;
import com.cdac.eprashikshan.service.QuestionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;

import java.util.List;

@Configuration
@EnableScheduling
public class DailyQuizScheduler {

    @Autowired
    private QuestionService questionService;

    @Autowired
    private TopicRepository topicRepository;

    // Runs every night at 12:00 AM
    @Scheduled(cron = "0 0 0 * * ?")
    public void refreshQuestionPools() {
        System.out.println("🕛 MIDNIGHT SCHEDULER: Refreshing Quiz Pools...");

        List<Topic> allTopics = topicRepository.findAll();

        if (allTopics.isEmpty()) {
            System.out.println("⚠️ No topics found. Skipping refresh.");
            return;
        }

        for (Topic topic : allTopics) {
            try {
                System.out.println("🔄 Auto-Generating for: " + topic.getName());

                // Fetch subject from topic relation if available, otherwise use "General"
                // String subject = topic.getModule().getCourse().getName();
                String subject = "General";

                // Call the 3-batch generator
                questionService.createQuestionPool(subject, topic.getName());

                // Wait 20 seconds between TOPICS to respect API limits
                System.out.println("💤 Cooling down for 20s...");
                Thread.sleep(20000);

            } catch (Exception e) {
                System.err.println("❌ Scheduler failed for " + topic.getName() + ": " + e.getMessage());
            }
        }
        System.out.println("✅ DAILY REFRESH COMPLETE");
    }
}