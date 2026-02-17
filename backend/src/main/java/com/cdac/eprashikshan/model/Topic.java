package com.cdac.eprashikshan.model;

import jakarta.persistence.*;

@Entity
@Table(name = "topics")
public class Topic {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    // Link back to Module (Renamed to CourseModule)
    @ManyToOne
    @JoinColumn(name = "module_id")
    private CourseModule module;

    @Enumerated(EnumType.STRING)
    private TopicStatus status = TopicStatus.NEW; // Default to NEW

    @Column(length = 500) // Allow reasonable length for keywords
    private String keywords;

    public Topic() {}

    // FIX: Updated parameter type to CourseModule
    public Topic(String name, CourseModule module) {
        this.name = name;
        this.module = module;
    }

    // Getters & Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    // FIX: Updated return type and parameter to CourseModule
    public CourseModule getModule() { return module; }
    public void setModule(CourseModule module) { this.module = module; }

    public TopicStatus getStatus() { return status; }
    public void setStatus(TopicStatus status) { this.status = status; }

    public String getKeywords() { return keywords; }
    public void setKeywords(String keywords) { this.keywords = keywords; }

} // <--- THIS WAS MISSING