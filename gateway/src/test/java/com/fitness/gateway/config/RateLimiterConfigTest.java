package com.fitness.gateway.config;

import org.junit.jupiter.api.Test;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;

import static org.assertj.core.api.Assertions.assertThat;

class RateLimiterConfigTest {

    private final RateLimiterConfig config = new RateLimiterConfig();

    @Test
    void resolvesKeyFromAuthenticatedUserIdHeader() {
        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/activities")
                        .header("X-User-ID", "kc-user-123")
                        .build()
        );

        String key = config.userOrIpKeyResolver().resolve(exchange).block();

        assertThat(key).isEqualTo("kc-user-123");
    }

    @Test
    void fallsBackToAnonymousWhenNoUserIdOrRemoteAddress() {
        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/activities").build()
        );

        String key = config.userOrIpKeyResolver().resolve(exchange).block();

        assertThat(key).isEqualTo("anonymous");
    }
}
