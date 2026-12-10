package com.fitness.activityservice.service;

import com.fitness.activityservice.dto.ActivityRequest;
import com.fitness.activityservice.dto.ActivityResponse;
import com.fitness.activityservice.model.Activity;
import com.fitness.activityservice.model.ActivityType;
import com.fitness.activityservice.repository.ActivityRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ActivityServiceTest {

    @Mock
    private ActivityRepository activityRepository;

    @Mock
    private UserValidationService userValidationService;

    @Mock
    private RabbitTemplate rabbitTemplate;

    @InjectMocks
    private ActivityService activityService;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(activityService, "exchange", "fitness.exchange");
        ReflectionTestUtils.setField(activityService, "routingKey", "activity.tracking");
    }

    private ActivityRequest sampleRequest() {
        ActivityRequest request = new ActivityRequest();
        request.setUserId("user-123");
        request.setType(ActivityType.RUNNING);
        request.setDuration(30);
        request.setCaloriesBurned(250);
        request.setStartTime(LocalDateTime.now());
        return request;
    }

    @Test
    void tracksActivityAndPublishesEventForValidUser() {
        Activity saved = Activity.builder()
                .id("act-1")
                .userId("user-123")
                .type(ActivityType.RUNNING)
                .duration(30)
                .caloriesBurned(250)
                .build();

        when(userValidationService.validateUser("user-123")).thenReturn(true);
        when(activityRepository.save(any(Activity.class))).thenReturn(saved);

        ActivityResponse response = activityService.trackActivity(sampleRequest());

        assertThat(response.getId()).isEqualTo("act-1");
        assertThat(response.getUserId()).isEqualTo("user-123");
        assertThat(response.getType()).isEqualTo(ActivityType.RUNNING);
        verify(rabbitTemplate).convertAndSend("fitness.exchange", "activity.tracking", saved);
    }

    @Test
    void returnsSavedActivityEvenWhenRabbitMqPublishFails() {
        Activity saved = Activity.builder()
                .id("act-2")
                .userId("user-123")
                .type(ActivityType.CYCLING)
                .duration(45)
                .caloriesBurned(400)
                .build();

        when(userValidationService.validateUser("user-123")).thenReturn(true);
        when(activityRepository.save(any(Activity.class))).thenReturn(saved);
        doThrow(new RuntimeException("RabbitMQ unavailable"))
                .when(rabbitTemplate).convertAndSend("fitness.exchange", "activity.tracking", saved);

        ActivityResponse response = activityService.trackActivity(sampleRequest());

        assertThat(response.getId()).isEqualTo("act-2");
    }

    @Test
    void throwsExceptionAndSkipsSaveWhenUserIsInvalid() {
        when(userValidationService.validateUser("user-123")).thenReturn(false);

        assertThatThrownBy(() -> activityService.trackActivity(sampleRequest()))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Invalid User Id: user-123");

        verifyNoInteractions(activityRepository, rabbitTemplate);
    }
}
