package com.cdac.eprashikshan.controller;

import com.cdac.eprashikshan.model.Topic;
import com.cdac.eprashikshan.model.TopicStatus;
import com.cdac.eprashikshan.repository.TopicRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/quiz")
@CrossOrigin(origins = "http://localhost:5173") // Allows your React Frontend to call this
public class AdminQuizController {

    @Autowired
    private TopicRepository topicRepository;

    /**
     * UPDATED ENDPOINT: POST /api/admin/quiz/generate
     * Usage: Adds the topic to the processing queue.
     * New Params: ?topicId=123&keywords=arrays,memory
     */
    @PostMapping("/generate")
    public ResponseEntity<String> generateQuiz(
            @RequestParam Long topicId,
            @RequestParam(required = false) String keywords) {

        try {
            // 1. Find the topic in the database
            Topic topic = topicRepository.findById(topicId)
                    .orElseThrow(() -> new RuntimeException("Topic not found"));

            // 2. Update Status to PENDING (This puts it in the queue)
            topic.setStatus(TopicStatus.PENDING);

            // 3. Save keywords if the teacher provided any
            if (keywords != null && !keywords.isBlank()) {
                topic.setKeywords(keywords);
            }

            // 4. Save changes to DB
            topicRepository.save(topic);

            // 5. Return Instant Success (Background worker handles the rest)
            return ResponseEntity.ok("Request Queued. Background worker will process it.");

        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }
}