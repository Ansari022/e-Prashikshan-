package com.cdac.eprashikshan.model;

import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "questions")
public class Question {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String subject;
    private String topic;

    // 1. Map "questionText" to the DB column "question_text"
    @Column(name = "question_text", length = 2000)
    private String questionText;

    // 2. Map the List explicitly to your "question_options" table
    @ElementCollection
    @CollectionTable(
            name = "question_options",               // Matches your DB table name
            joinColumns = @JoinColumn(name = "question_id") // Matches the foreign key column
    )
    @Column(name = "options")                   // Matches the column holding the option text
    private List<String> options;

    // 3. Map "correctOption" to "correct_option"
    @Column(name = "correct_option")
    private String correctOption;

    // Constructors
    public Question() {}

    public Question(String subject, String topic, String questionText, List<String> options, String correctOption) {
        this.subject = subject;
        this.topic = topic;
        this.questionText = questionText;
        this.options = options;
        this.correctOption = correctOption;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public String getTopic() { return topic; }
    public void setTopic(String topic) { this.topic = topic; }
    public String getQuestionText() { return questionText; }
    public void setQuestionText(String questionText) { this.questionText = questionText; }
    public List<String> getOptions() { return options; }
    public void setOptions(List<String> options) { this.options = options; }
    public String getCorrectOption() { return correctOption; }
    public void setCorrectOption(String correctOption) { this.correctOption = correctOption; }
}