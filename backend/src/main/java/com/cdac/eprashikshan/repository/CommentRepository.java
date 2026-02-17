package com.cdac.eprashikshan.repository;

import com.cdac.eprashikshan.entity.Comment;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CommentRepository extends JpaRepository<Comment, Long> {
}