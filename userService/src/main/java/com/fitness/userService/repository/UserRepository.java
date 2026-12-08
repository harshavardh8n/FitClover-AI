package com.fitness.userService.repository;

import com.fitness.userService.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User,String> {
    boolean existsByEmail(String email);

    Boolean existsByKeycloakId(String userId);

    Optional<User> findByKeycloakId(String keycloakId);

    User findByEmail(String email);
}
