package com.fitness.aiservice.service;

import com.fitness.aiservice.model.Recommendation;
import com.fitness.aiservice.repository.RecommendationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class RecommendationService {
    private final RecommendationRepository recommendationRepository;

    public RecommendationService(RecommendationRepository recommendationRepository) {
        this.recommendationRepository = recommendationRepository;
    }

    public List<Recommendation> getUserRecommendation(String userId) {
        return getUserRecommendation(userId, null);
    }

    public List<Recommendation> getUserRecommendation(String userId, String authenticatedUserId) {
        if (authenticatedUserId != null && !authenticatedUserId.isBlank() && !authenticatedUserId.equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied for user: " + userId);
        }
        return recommendationRepository.findByUserId(userId);
    }

    public Recommendation getActivityRecommendation(String activityId) {
        return getActivityRecommendation(activityId, null);
    }

    public Recommendation getActivityRecommendation(String activityId, String authenticatedUserId) {
        Recommendation recommendation = recommendationRepository.findByActivityId(activityId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "No recommendation found for this activity: " + activityId));
        if (authenticatedUserId != null && !authenticatedUserId.isBlank()
                && !authenticatedUserId.equals(recommendation.getUserId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied for activity: " + activityId);
        }
        return recommendation;
    }
}
