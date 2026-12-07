package com.fitness.activityservice.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

@Service
public class UserValidationService {

    public final WebClient userServiceWebClient;

    public UserValidationService(WebClient userValidationService){
        this.userServiceWebClient = userValidationService;
    }

    public Boolean validateUser(String userId){
        try {
            return userServiceWebClient.get().uri("/api/users/{userId}/validate",userId).retrieve()
                    .bodyToMono(Boolean.class)
                    .block();
        } catch (WebClientResponseException e) {
            if(e.getStatusCode()== HttpStatus.NOT_FOUND){
                throw new RuntimeException("user not found: "+userId);
            } else if (e.getStatusCode()==HttpStatus.BAD_REQUEST) {
                throw new RuntimeException("Invalid request for: "+userId);
            }
            else{
                throw new RuntimeException("Exeception occureed for user: "+userId);
            }

        }

    }
}
