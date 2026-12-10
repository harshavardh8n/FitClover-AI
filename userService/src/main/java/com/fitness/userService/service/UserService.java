package com.fitness.userService.service;

import com.fitness.userService.dto.RegisterRequest;
import com.fitness.userService.dto.UserResponse;
import com.fitness.userService.model.User;
import com.fitness.userService.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;


@Service
@Slf4j
public class UserService {
    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Caching(evict = {
            @CacheEvict(value = "userProfiles", key = "#request.keycloakId", condition = "#request.keycloakId != null"),
            @CacheEvict(value = "userValidation", key = "#request.keycloakId", condition = "#request.keycloakId != null")
    })
    public UserResponse register(RegisterRequest request) {
        log.info("Register api getting called");
        if (userRepository.existsByEmail(request.getEmail())) {
            log.info("Already Existing User");
            User savedUser = userRepository.findByEmail(request.getEmail());
            if ((savedUser.getKeycloakId() == null || savedUser.getKeycloakId().isBlank())
                    && request.getKeycloakId() != null && !request.getKeycloakId().isBlank()) {
                savedUser.setKeycloakId(request.getKeycloakId());
                savedUser = userRepository.save(savedUser);
            }
            return mapToResponse(savedUser);
        }

        log.info("Creating New User");
        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(request.getPassword());
        user.setKeycloakId(request.getKeycloakId());
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());

        User savedUser = userRepository.save(user);
        log.info("Returning created User");
        return mapToResponse(savedUser);
    }

    @Cacheable(value = "userProfiles", key = "#userId")
    public UserResponse getUserProfile(String userId) {
        User user = userRepository.findByKeycloakId(userId)
                .or(() -> userRepository.findById(userId))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User does not exist"));
        return mapToResponse(user);
    }

    private UserResponse mapToResponse(User user) {
        UserResponse userResponse = new UserResponse();
        userResponse.setId(user.getId());
        userResponse.setEmail(user.getEmail());
        userResponse.setKeycloakId(user.getKeycloakId());
        userResponse.setFirstName(user.getFirstName());
        userResponse.setLastName(user.getLastName());
        userResponse.setCreatedAt(user.getCreatedAt());
        userResponse.setUpdatedAt(user.getUpdatedAt());
        return userResponse;
    }

    @Cacheable(value = "userValidation", key = "#userId", unless = "#result == null || !#result")
    public Boolean validateUser(String userId) {
        return userRepository.existsByKeycloakId(userId);
    }
}
