package com.cdac.eprashikshan.repository;

import com.cdac.eprashikshan.model.Question;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuestionRepository extends JpaRepository<Question, Long> {

    // ✅ FIX 1: Use 'questions' (plural table name)
    // ✅ FIX 2: Use 'RANDOM()' for PostgreSQL (MySQL uses RAND())
    @Query(value = "SELECT * FROM questions WHERE topic = :topic ORDER BY RANDOM() LIMIT :limit", nativeQuery = true)
    List<Question> findRandomQuestionsByTopic(String topic, int limit);

    // Count questions in the pool to trigger refill
    long countByTopic(String topic);
}