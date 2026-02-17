package com.cdac.eprashikshan.controller;

import com.cdac.eprashikshan.entity.User;
import com.cdac.eprashikshan.repository.UserRepository;
import com.cdac.eprashikshan.repository.CourseRepository;
import com.cdac.eprashikshan.service.UserService;
import jakarta.validation.Valid; // Import this!
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import com.cdac.eprashikshan.model.Course;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5173")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CourseRepository courseRepository;

    // --- REGISTRATION & AUTH ---

    // 1. REGISTER (Now with Validation!)
    // We changed return type to ResponseEntity<?> to handle errors cleanly
    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody User user) {
        try {
            User registeredUser = userService.registerUser(user);
            return ResponseEntity.ok(registeredUser);
        } catch (RuntimeException e) {
            // Catches "Email already exists" from UserService
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // 2. LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        try {
            User user = userService.loginUser(loginRequest.getUsername(), loginRequest.getPassword());
            return ResponseEntity.ok(user);
        } catch (RuntimeException e) {
            return ResponseEntity.status(401).body(e.getMessage());
        }
    }

    // --- OTHER ENDPOINTS ---

    @GetMapping("/stats/count")
    public long getUserCount() {
        return userRepository.count();
    }

    @GetMapping("/courses")
    public List<Course> getAllCourses() {
        return courseRepository.findAll();
    }

    @GetMapping("/pending")
    public List<User> getPendingUsers() {
        return userRepository.findByIsActive(false);
    }

    @PutMapping("/approve/{id}")
    public User approveUser(@PathVariable Long id) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        user.setActive(true);
        return userRepository.save(user);
    }

    @GetMapping("/all")
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @DeleteMapping("/delete/{id}")
    public String deleteUser(@PathVariable Long id) {
        userRepository.deleteById(id);
        return "User deleted successfully";
    }

    @PutMapping("/update/{id}")
    public User updateUser(@PathVariable Long id, @RequestBody User updatedData) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        user.setFirstName(updatedData.getFirstName());
        user.setLastName(updatedData.getLastName());
        user.setRole(updatedData.getRole());
        return userRepository.save(user);
    }

    // --- 🚨 VALIDATION ERROR HANDLER 🚨 ---
    // This function runs automatically whenever @Valid fails (e.g., LastName is "1")
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<String> handleValidationExceptions(MethodArgumentNotValidException ex) {
        // Gather all error messages into one string
        String errorMessage = ex.getBindingResult().getAllErrors().stream()
                .map(error -> error.getDefaultMessage())
                .collect(Collectors.joining(", "));

        // Return 400 Bad Request with the message
        return ResponseEntity.badRequest().body(errorMessage);
    }

    // Helper class
    public static class LoginRequest {
        private String username;
        private String password;
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }
}