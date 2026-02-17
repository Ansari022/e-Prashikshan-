package com.cdac.eprashikshan.repository;

import com.cdac.eprashikshan.model.CourseModule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CourseModuleRepository extends JpaRepository<CourseModule, Long> {
    // This fixes the "findByCourseId" error
    List<CourseModule> findByCourseId(Long courseId);
}