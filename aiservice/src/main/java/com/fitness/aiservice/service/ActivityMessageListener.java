package com.fitness.aiservice.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fitness.aiservice.model.Activity;
import com.fitness.aiservice.model.Recommendation;
import com.fitness.aiservice.repository.RecommendationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;

@Service
@Slf4j
@RequiredArgsConstructor
public class ActivityMessageListener {
    public final ActivityAIService activityAIService;
    public final RecommendationRepository recommendationRepository;

    @RabbitListener(queues = "${rabbitmq.queue.name}")
    public void processActivity(Activity activity){
        log.info("Received request for processing of type "+activity.getType()+" with Id"+activity.getId());
//        log.info("Generated Recommendation: {}",activityAIService.generateActivityRecommendation(activity));
        Recommendation recommendation = activityAIService.generateActivityRecommendation(activity);
        recommendationRepository.save(recommendation);
    }
}
