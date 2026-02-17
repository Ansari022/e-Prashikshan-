package com.cdac.eprashikshan.entity;

import com.cdac.eprashikshan.model.Course;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Entity
@Table(name = "users")
@Data
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    @NotBlank(message = "Username is required")
    @Size(min = 4, max = 20, message = "Username must be 4-20 chars")
    @Pattern(regexp = "^[a-zA-Z0-9._]+$", message = "Username can only contain letters, numbers, dots, and underscores")
    private String username;

    @Column(nullable = false)
    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    @Column(nullable = false, unique = true)
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @Column(nullable = false)
    private String role; // "ADMIN", "TEACHER", "STUDENT"

    // Profile Details
    @NotBlank(message = "First name is required")
    @Pattern(regexp = "^[a-zA-Z]+$", message = "First Name must contain ONLY letters")
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Pattern(regexp = "^[a-zA-Z]+$", message = "Last Name must contain ONLY letters")
    private String lastName;

    private LocalDate dob;

    @Pattern(regexp = "^\\d{10}$", message = "Phone number must be exactly 10 digits")
    private String phone;

    // System Control
    private boolean isActive = true;

    // --- NEW METRICS FOR DASHBOARD ---
    private int visitStreak = 0;
    private LocalDate lastLoginDate;

    // Link to Course
    @ManyToOne
    @JoinColumn(name = "assigned_course_id")
    private Course assignedCourse;

    public Course getAssignedCourse() { return assignedCourse; }
    public void setAssignedCourse(Course assignedCourse) { this.assignedCourse = assignedCourse; }
}