
package com.recursiondev.rag.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.Arrays;

@Configuration
public class CorsConfig implements WebMvcConfigurer {

    private final String[] allowedOrigins;

    public CorsConfig(
            @Value(
                    "${app.cors.allowed-origins:http://localhost:5173}"
            )
            String origins) {

        this.allowedOrigins = Arrays.stream(
                        origins.split(",")
                )
                .map(String::strip)
                .filter(value -> !value.isBlank())
                .toArray(String[]::new);
    }

    @Override
    public void addCorsMappings(
            CorsRegistry registry) {

        registry.addMapping("/api/**")
                .allowedOrigins(allowedOrigins)
                .allowedMethods(
                        "GET",
                        "POST",
                        "PUT",
                        "PATCH",
                        "DELETE",
                        "OPTIONS"
                )
                .allowedHeaders(
                        "Content-Type",
                        "Authorization",
                        "X-Request-ID"
                )
                .exposedHeaders("X-Request-ID")
                .allowCredentials(false)
                .maxAge(3600);
    }
}
