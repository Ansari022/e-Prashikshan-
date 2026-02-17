package com.cdac.eprashikshan.controller;

import com.cdac.eprashikshan.model.Question;
import com.cdac.eprashikshan.model.QuizAttempt;
import com.cdac.eprashikshan.repository.QuestionRepository;
import com.cdac.eprashikshan.repository.QuizAttemptRepository;
import com.cdac.eprashikshan.service.QuizService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/quiz")
@CrossOrigin(origins = "http://localhost:5173")
public class QuizController {

    @Autowired
    private QuizService quizService;

    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private QuizAttemptRepository attemptRepository;

    @GetMapping("/start")
    public ResponseEntity<?> startQuiz(
            @RequestParam String subject,
            @RequestParam String topic,
            // The frontend MUST send the username now!
            @RequestParam(defaultValue = "Guest") String username) {

        // 1. Check Daily Limit (Max 4 attempts per topic)
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        long attemptsToday = attemptRepository.countByUsernameAndTopicAndAttemptTimeAfter(username, topic, startOfDay);

        if (attemptsToday >= 4) {
            return ResponseEntity.status(403)
                    .body("⛔ DAILY LIMIT REACHED: You have used your 4 attempts for '" + topic + "' today. Come back tomorrow!");
        }

        // 2. Fetch 15 Random Questions
        // ✅ UPDATED: Matches the name in your QuestionRepository
        List<Question> questions = questionRepository.findRandomQuestionsByTopic(topic, 15);

        if (questions.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }

        return ResponseEntity.ok(questions);
    }

    @PostMapping("/submit")
    public QuizAttempt submitQuiz(@RequestBody QuizAttempt attempt) {
        // Set the attempt time to NOW so the counter works
        attempt.setAttemptTime(LocalDateTime.now());
        return quizService.saveAttempt(attempt);
    }

    @GetMapping("/history/{username}")
    public List<QuizAttempt> getHistory(@PathVariable String username) {
        return quizService.getStudentHistory(username);
    }
}