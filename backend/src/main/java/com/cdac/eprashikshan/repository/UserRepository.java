package com.cdac.eprashikshan.repository;

import com.cdac.eprashikshan.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

public interface UserRepository extends JpaRepository<User, Long> {
    // Custom query to find a user for login
    Optional<User> findByUsername(String username);

    List<User> findByIsActive(boolean isActive);

    // Check if email already exists during registration
    boolean existsByEmail(String email);
}