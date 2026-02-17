package com.cdac.eprashikshan.repository;

import com.cdac.eprashikshan.model.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {

    // 1. Used for the Daily Limit Check (Counts attempts since Midnight)
    long countByUsernameAndTopicAndAttemptTimeAfter(String username, String topic, LocalDateTime date);

    // 2. Used for the History Page (Fetches all attempts, newest first)
    // 👇 THIS WAS MISSING!
    List<QuizAttempt> findByUsernameOrderByAttemptTimeDesc(String username);
}