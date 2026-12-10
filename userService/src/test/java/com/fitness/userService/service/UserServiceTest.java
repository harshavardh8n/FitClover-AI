package com.fitness.userService.service;

import com.fitness.userService.dto.RegisterRequest;
import com.fitness.userService.dto.UserResponse;
import com.fitness.userService.model.User;
import com.fitness.userService.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UserService userService;

    @Test
    void registersNewUserWhenEmailDoesNotExist() {
        RegisterRequest request = new RegisterRequest();
        request.setEmail("alex@fitclover.ai");
        request.setPassword("secret123");
        request.setKeycloakId("kc-1");
        request.setFirstName("Alex");
        request.setLastName("Runner");

        User saved = new User();
        ReflectionTestUtils.setField(saved, "id", "db-id-1");
        saved.setEmail("alex@fitclover.ai");
        saved.setKeycloakId("kc-1");
        saved.setFirstName("Alex");
        saved.setLastName("Runner");

        when(userRepository.existsByEmail("alex@fitclover.ai")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenReturn(saved);

        UserResponse response = userService.register(request);

        assertThat(response.getId()).isEqualTo("db-id-1");
        assertThat(response.getKeycloakId()).isEqualTo("kc-1");
        assertThat(response.getEmail()).isEqualTo("alex@fitclover.ai");
    }

    @Test
    void backfillsKeycloakIdForExistingUserWithBlankKeycloakId() {
        RegisterRequest request = new RegisterRequest();
        request.setEmail("alex@fitclover.ai");
        request.setKeycloakId("kc-new");

        User existing = new User();
        ReflectionTestUtils.setField(existing, "id", "db-id-1");
        existing.setEmail("alex@fitclover.ai");
        existing.setKeycloakId(null);

        when(userRepository.existsByEmail("alex@fitclover.ai")).thenReturn(true);
        when(userRepository.findByEmail("alex@fitclover.ai")).thenReturn(existing);
        when(userRepository.save(existing)).thenReturn(existing);

        UserResponse response = userService.register(request);

        assertThat(response.getKeycloakId()).isEqualTo("kc-new");
        verify(userRepository).save(existing);
    }

    @Test
    void throwsNotFoundWhenUserProfileMissing() {
        when(userRepository.findByKeycloakId("missing")).thenReturn(Optional.empty());
        when(userRepository.findById("missing")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.getUserProfile("missing"))
                .isInstanceOf(ResponseStatusException.class)
                .satisfies(ex -> assertThat(((ResponseStatusException) ex).getStatusCode())
                        .isEqualTo(HttpStatus.NOT_FOUND));
    }
}
