package com.cdac.eprashikshan.controller;

import com.cdac.eprashikshan.model.*;
import com.cdac.eprashikshan.repository.*;
import com.cdac.eprashikshan.service.QuizService; // <--- 1. ADD THIS IMPORT
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/content")
@CrossOrigin(origins = "http://localhost:5173")
public class ContentController {

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private CourseModuleRepository moduleRepository;

    @Autowired
    private TopicRepository topicRepository;

    @Autowired
    private QuizService quizService; // <--- 2. INJECT THE SERVICE

    // --- GET METHODS (READ) ---

    @GetMapping("/courses")
    public List<Course> getAllCourses() {
        return courseRepository.findAll();
    }

    @GetMapping("/modules/{courseId}")
    public List<CourseModule> getModulesByCourse(@PathVariable Long courseId) {
        return moduleRepository.findByCourseId(courseId);
    }

    @GetMapping("/topics/{moduleId}")
    public List<Topic> getTopicsByModule(@PathVariable Long moduleId) {
        return topicRepository.findByModuleId(moduleId);
    }

    @DeleteMapping("/modules/{id}")
    public void deleteModule(@PathVariable Long id) {
        moduleRepository.deleteById(id);
    }

    @DeleteMapping("/topics/{id}")
    public void deleteTopic(@PathVariable Long id) {
        topicRepository.deleteById(id);
    }

    // --- POST METHODS (WRITE) ---

    // 1. Add a New Module (e.g., "Spring Boot" for PG-DAC)
    @PostMapping("/modules/add")
    public CourseModule addModule(@RequestBody Map<String, Object> payload) {
        String name = (String) payload.get("name");
        // We get the ID as a String/Number from JSON, so we parse it safely
        Long courseId = Long.valueOf(payload.get("courseId").toString());

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        CourseModule newModule = new CourseModule(name, course);
        return moduleRepository.save(newModule);
    }

    // 2. Add a New Topic -> AND TRIGGER AI REFILL
    @PostMapping("/topics/add")
    public Topic addTopic(@RequestBody Map<String, Object> payload) {
        String name = (String) payload.get("name");
        Long moduleId = Long.valueOf(payload.get("moduleId").toString());

        CourseModule module = moduleRepository.findById(moduleId)
                .orElseThrow(() -> new RuntimeException("Module not found"));

        // A. Save the Topic First
        Topic newTopic = topicRepository.save(new Topic(name, module));

        // B. TRIGGER THE BACKGROUND AI REFILL
        // We navigate up to get the Course Name to use as the "Subject"
        String subjectName = module.getCourse().getName();

        // This runs in the background (Async) so the teacher doesn't wait
        quizService.ensurePoolIsFull(subjectName, newTopic.getName());

        return newTopic;
    }
}