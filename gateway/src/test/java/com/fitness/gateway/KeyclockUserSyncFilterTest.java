package com.fitness.gateway;

import com.fitness.gateway.user.RegisterRequest;
import com.fitness.gateway.user.UserResponse;
import com.fitness.gateway.user.UserService;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.MACSigner;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.server.WebFilterChain;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class KeyclockUserSyncFilterTest {

    @Mock
    private UserService userService;

    @InjectMocks
    private KeyclockUserSyncFilter filter;

    private String createBearerJwt(String sub, String email, String firstName, String lastName) throws Exception {
        byte[] secret = "0123456789abcdef0123456789abcdef".getBytes(StandardCharsets.UTF_8);
        JWTClaimsSet claims = new JWTClaimsSet.Builder()
                .subject(sub)
                .claim("email", email)
                .claim("given_name", firstName)
                .claim("family_name", lastName)
                .build();
        SignedJWT jwt = new SignedJWT(new JWSHeader(JWSAlgorithm.HS256), claims);
        jwt.sign(new MACSigner(secret));
        return "Bearer " + jwt.serialize();
    }

    @Test
    void registersFirstTimeUserAndOverwritesSpoofedUserIdHeader() throws Exception {
        String token = createBearerJwt("kc-sub-123", "alex@fitclover.ai", "Alex", "Runner");
        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/activities")
                        .header("Authorization", token)
                        .header("X-User-ID", "spoofed-attacker-id")
                        .build()
        );

        when(userService.validateUser("kc-sub-123")).thenReturn(Mono.just(false));
        when(userService.registerUser(any(RegisterRequest.class))).thenReturn(Mono.just(new UserResponse()));

        AtomicReference<ServerWebExchange> forwardedExchange = new AtomicReference<>();
        WebFilterChain chain = ex -> {
            forwardedExchange.set(ex);
            return Mono.empty();
        };

        filter.filter(exchange, chain).block();

        ArgumentCaptor<RegisterRequest> captor = ArgumentCaptor.forClass(RegisterRequest.class);
        verify(userService).registerUser(captor.capture());
        assertThat(captor.getValue().getKeycloakId()).isEqualTo("kc-sub-123");
        assertThat(captor.getValue().getEmail()).isEqualTo("alex@fitclover.ai");
        assertThat(captor.getValue().getFirstName()).isEqualTo("Alex");
        assertThat(captor.getValue().getLastName()).isEqualTo("Runner");

        assertThat(forwardedExchange.get()).isNotNull();
        assertThat(forwardedExchange.get().getRequest().getHeaders().getFirst("X-User-ID"))
                .isEqualTo("kc-sub-123");
    }

    @Test
    void skipsRegistrationForExistingUserAndInjectsSubHeader() throws Exception {
        String token = createBearerJwt("kc-sub-999", "sam@fitclover.ai", "Sam", "Lifter");
        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.post("/api/activities")
                        .header("Authorization", token)
                        .build()
        );

        when(userService.validateUser("kc-sub-999")).thenReturn(Mono.just(true));

        AtomicReference<ServerWebExchange> forwardedExchange = new AtomicReference<>();
        WebFilterChain chain = ex -> {
            forwardedExchange.set(ex);
            return Mono.empty();
        };

        filter.filter(exchange, chain).block();

        verify(userService, never()).registerUser(any());
        assertThat(forwardedExchange.get()).isNotNull();
        assertThat(forwardedExchange.get().getRequest().getHeaders().getFirst("X-User-ID"))
                .isEqualTo("kc-sub-999");
    }

    @Test
    void passesThroughWithoutAuthorizationHeader() {
        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/activities").build()
        );

        AtomicReference<ServerWebExchange> forwardedExchange = new AtomicReference<>();
        WebFilterChain chain = ex -> {
            forwardedExchange.set(ex);
            return Mono.empty();
        };

        filter.filter(exchange, chain).block();

        verifyNoInteractions(userService);
        assertThat(forwardedExchange.get()).isNotNull();
    }
}
