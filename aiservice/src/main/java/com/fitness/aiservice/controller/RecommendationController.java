package com.fitness.aiservice.controller;


import com.fitness.aiservice.model.Recommendation;
import com.fitness.aiservice.service.RecommendationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {
    private final RecommendationService recommendationService;

    public RecommendationController(RecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @GetMapping("/user")
    public ResponseEntity<List<Recommendation>> getCurrentUserRecommendation(
            @RequestHeader("X-User-ID") String userId) {
        return ResponseEntity.ok(recommendationService.getUserRecommendation(userId, userId));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Recommendation>> getUserRecommendation(
            @PathVariable String userId,
            @RequestHeader(value = "X-User-ID", required = false) String authenticatedUserId) {
        return ResponseEntity.ok(recommendationService.getUserRecommendation(userId, authenticatedUserId));
    }

    @GetMapping("/activity/{activityId}")
    public ResponseEntity<Recommendation> getActivityRecommendation(
            @PathVariable String activityId,
            @RequestHeader(value = "X-User-ID", required = false) String authenticatedUserId) {
        return ResponseEntity.ok(recommendationService.getActivityRecommendation(activityId, authenticatedUserId));
    }
}
