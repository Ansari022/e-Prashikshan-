package com.cdac.eprashikshan.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "quiz_attempts")
public class QuizAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String username;
    private String subject;
    private String topic;
    private int score;
    private int totalQuestions;

    private LocalDateTime attemptTime;

    // stores the full history (Q&A) as a text block
    @Column(columnDefinition = "TEXT")
    private String quizSnapshot;

    public QuizAttempt() {
        this.attemptTime = LocalDateTime.now();
    }

    public QuizAttempt(String username, String subject, String topic, int score, int totalQuestions, String quizSnapshot) {
        this.username = username;
        this.subject = subject;
        this.topic = topic;
        this.score = score;
        this.totalQuestions = totalQuestions;
        this.quizSnapshot = quizSnapshot;
        this.attemptTime = LocalDateTime.now();
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public String getTopic() { return topic; }
    public void setTopic(String topic) { this.topic = topic; }
    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }
    public int getTotalQuestions() { return totalQuestions; }
    public void setTotalQuestions(int totalQuestions) { this.totalQuestions = totalQuestions; }
    public LocalDateTime getAttemptTime() { return attemptTime; }
    public void setAttemptTime(LocalDateTime attemptTime) { this.attemptTime = attemptTime; }
    public String getQuizSnapshot() { return quizSnapshot; }
    public void setQuizSnapshot(String quizSnapshot) { this.quizSnapshot = quizSnapshot; }
}