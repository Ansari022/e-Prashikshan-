package com.cdac.eprashikshan.service;

import com.cdac.eprashikshan.entity.User;
import com.cdac.eprashikshan.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public User registerUser(User user) {
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email already exists!");
        }
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setActive(false);

        // Auto-approve admin for testing ease
        if ("ADMIN".equals(user.getRole())) {
            user.setActive(true);
        }
        return userRepository.save(user);
    }

    public User loginUser(String username, String rawPassword) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found!"));

        if (!passwordEncoder.matches(rawPassword, user.getPassword())) {
            throw new RuntimeException("Invalid Password!");
        }

        if (!user.isActive()) {
            throw new RuntimeException("Your account is not active. Contact Admin.");
        }

        // --- NEW: STREAK LOGIC ---
        LocalDate today = LocalDate.now();
        LocalDate lastLogin = user.getLastLoginDate();

        if (lastLogin == null) {
            // First time ever logging in
            user.setVisitStreak(1);
        } else if (lastLogin.isEqual(today.minusDays(1))) {
            // Logged in yesterday -> Continue streak!
            user.setVisitStreak(user.getVisitStreak() + 1);
        } else if (lastLogin.isBefore(today.minusDays(1))) {
            // Missed a day -> Reset streak
            user.setVisitStreak(1);
        }
        // If lastLogin is today, do nothing (keep current streak)

        user.setLastLoginDate(today);
        return userRepository.save(user);
    }
}