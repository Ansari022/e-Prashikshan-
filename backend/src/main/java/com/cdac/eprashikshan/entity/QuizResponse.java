package com.cdac.eprashikshan.entity;
import com.cdac.eprashikshan.model.Question;
import com.cdac.eprashikshan.model.QuizAttempt;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class QuizResponse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String selectedOption; // What the student marked
    private boolean isCorrect;

    @ManyToOne
    @JoinColumn(name = "attempt_id")
    private QuizAttempt attempt;

    @ManyToOne
    @JoinColumn(name = "question_id")
    private Question question;
}