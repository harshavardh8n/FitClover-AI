package com.fitness.aiservice.service;

import com.fitness.aiservice.model.Activity;
import com.fitness.aiservice.model.ActivityType;
import com.fitness.aiservice.model.Recommendation;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ActivityAIServiceTest {

    @Mock
    private GeminiService geminiService;

    @InjectMocks
    private ActivityAIService activityAIService;

    private Activity sampleActivity() {
        return Activity.builder()
                .id("act-123")
                .userId("user-456")
                .type(ActivityType.RUNNING)
                .duration(30)
                .caloriesBurned(300)
                .additionalMetrics(Map.of("distanceKm", 5.0))
                .build();
    }

    @Test
    void generatesRecommendationFromValidGeminiResponse() {
        String geminiPayload = """
                {
                  "candidates": [{
                    "finishReason": "STOP",
                    "content": {
                      "parts": [{
                        "text": "{\\"analysis\\":{\\"overall\\":\\"Solid 5K run\\",\\"pace\\":\\"6:00/km\\",\\"heartRate\\":\\"Zone 3\\",\\"caloriesBurned\\":\\"300 kcal\\"},\\"improvements\\":[{\\"area\\":\\"Cadence\\",\\"recommendation\\":\\"Aim for 170 spm\\"}],\\"suggestions\\":[{\\"workout\\":\\"Tempo Run\\",\\"description\\":\\"20 min steady tempo\\"}],\\"safety\\":[\\"Hydrate well\\"]}"
                      }]
                    }
                  }]
                }
                """;
        when(geminiService.getAnswer(anyString())).thenReturn(geminiPayload);

        Recommendation result = activityAIService.generateActivityRecommendation(sampleActivity());

        assertThat(result.getActivityId()).isEqualTo("act-123");
        assertThat(result.getUserId()).isEqualTo("user-456");
        assertThat(result.getActivityType()).isEqualTo(ActivityType.RUNNING);
        assertThat(result.getRecommendation()).contains("Overall: Solid 5K run", "Pace: 6:00/km");
        assertThat(result.getImprovements()).containsExactly("Cadence: Aim for 170 spm");
        assertThat(result.getSuggestions()).containsExactly("Tempo Run: 20 min steady tempo");
        assertThat(result.getSafety()).containsExactly("Hydrate well");
    }

    @Test
    void stripsMarkdownCodeFencesFromGeminiResponse() {
        String geminiPayload = """
                {
                  "candidates": [{
                    "finishReason": "STOP",
                    "content": {
                      "parts": [{
                        "text": "```json\\n{\\"analysis\\":{\\"overall\\":\\"Good session\\"},\\"improvements\\":[],\\"suggestions\\":[],\\"safety\\":[]}\\n```"
                      }]
                    }
                  }]
                }
                """;
        when(geminiService.getAnswer(anyString())).thenReturn(geminiPayload);

        Recommendation result = activityAIService.generateActivityRecommendation(sampleActivity());

        assertThat(result.getRecommendation()).isEqualTo("Overall: Good session");
        assertThat(result.getImprovements()).containsExactly("No specific improvements provided");
        assertThat(result.getSuggestions()).containsExactly("No specific suggestions provided");
        assertThat(result.getSafety()).containsExactly("Follow general safety guidelines");
    }

    @Test
    void returnsDefaultRecommendationWhenGeminiThrowsException() {
        when(geminiService.getAnswer(anyString())).thenThrow(new RuntimeException("429 Too Many Requests"));

        Recommendation result = activityAIService.generateActivityRecommendation(sampleActivity());

        assertThat(result.getActivityId()).isEqualTo("act-123");
        assertThat(result.getRecommendation()).isEqualTo("Unable to generate detailed analysis");
        assertThat(result.getSafety()).contains("Always warm up before exercise", "Stay hydrated");
    }

    @Test
    void returnsDefaultRecommendationWhenResponseIsTruncatedJson() {
        String truncatedPayload = """
                {
                  "candidates": [{
                    "finishReason": "MAX_TOKENS",
                    "content": {
                      "parts": [{
                        "text": "{\\"analysis\\":{\\"overall\\":\\"Truncated mid-sentence"
                      }]
                    }
                  }]
                }
                """;
        when(geminiService.getAnswer(anyString())).thenReturn(truncatedPayload);

        Recommendation result = activityAIService.generateActivityRecommendation(sampleActivity());

        assertThat(result.getRecommendation()).isEqualTo("Unable to generate detailed analysis");
    }

    @Test
    void returnsDefaultRecommendationWhenCandidatesAreEmpty() {
        when(geminiService.getAnswer(anyString())).thenReturn("{\"candidates\":[]}");

        Recommendation result = activityAIService.generateActivityRecommendation(sampleActivity());

        assertThat(result.getRecommendation()).isEqualTo("Unable to generate detailed analysis");
    }
}
