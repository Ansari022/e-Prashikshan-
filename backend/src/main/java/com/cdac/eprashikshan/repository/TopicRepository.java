package com.cdac.eprashikshan.repository;

import com.cdac.eprashikshan.model.Topic;
import com.cdac.eprashikshan.model.TopicStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TopicRepository extends JpaRepository<Topic, Long> {
    List<Topic> findByModuleId(Long moduleId);
    List<Topic> findByStatus(TopicStatus status);
}