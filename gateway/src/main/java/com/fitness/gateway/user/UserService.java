package com.fitness.gateway.user;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import reactor.core.publisher.Mono;

@Service
@Slf4j
public class UserService {

    public final WebClient userServiceWebClient;

    public UserService(WebClient userValidationService){
        this.userServiceWebClient = userValidationService;
    }

    public Mono<UserResponse> registerUser(RegisterRequest registerRequest) {
        log.info("Calling user Registration API for email: {}",registerRequest);

        return userServiceWebClient.post().uri("/api/users/register")
                .bodyValue(registerRequest)
                .retrieve()
                .bodyToMono(UserResponse.class)
                .onErrorResume(WebClientResponseException.class,e->{
                    if(e.getStatusCode()== HttpStatus.BAD_REQUEST){
                        return Mono.error(new RuntimeException("BadRequest for email: "+e.getMessage()));
                    } else if (e.getStatusCode()==HttpStatus.INTERNAL_SERVER_ERROR) {
                        return Mono.error(new RuntimeException("Internal server error for email: "+ e.getMessage()));
                    }
                    else{
                        return Mono.error(new RuntimeException("Unexpected Error: "+e.getMessage()));
                    }});
    }

    public Mono<Boolean> validateUser(String userId){
        return userServiceWebClient.get().uri("/api/users/{userId}/validate",userId).retrieve()
                .bodyToMono(Boolean.class)
                .onErrorResume(WebClientResponseException.class,e->{
            if(e.getStatusCode()== HttpStatus.NOT_FOUND){
                return Mono.error(new RuntimeException("user not found: "+userId));
            } else if (e.getStatusCode()==HttpStatus.BAD_REQUEST) {
                return Mono.error(new RuntimeException("Invalid request for: "+userId));
            }
            else{
                return Mono.error(new RuntimeException("Exeception occureed for user: "+userId));
            }});


    }
}
