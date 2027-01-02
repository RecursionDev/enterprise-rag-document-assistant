
package com.recursiondev.rag.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.actuate.health.Health;
import org.springframework.boot.actuate.health.HealthIndicator;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

@Component("ollama")
public class OllamaHealthIndicator
        implements HealthIndicator {

    private final HttpClient httpClient;
    private final URI healthUri;

    public OllamaHealthIndicator(
            @Value(
                    "${spring.ai.ollama.base-url:http://localhost:11434}"
            )
            String baseUrl) {

        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(2))
                .build();

        String cleaned =
                baseUrl.replaceAll("/+$", "");

        this.healthUri =
                URI.create(cleaned + "/api/tags");
    }

    @Override
    public Health health() {

        try {
            HttpRequest request =
                    HttpRequest.newBuilder(healthUri)
                            .timeout(Duration.ofSeconds(3))
                            .GET()
                            .build();

            HttpResponse<Void> response =
                    httpClient.send(
                            request,
                            HttpResponse.BodyHandlers.discarding()
                    );

            if (response.statusCode() == 200) {
                return Health.up().build();
            }

            return Health.down().build();

        } catch (InterruptedException ex) {

            Thread.currentThread().interrupt();
            return Health.down().build();

        } catch (Exception ex) {

            return Health.down().build();
        }
    }
}
