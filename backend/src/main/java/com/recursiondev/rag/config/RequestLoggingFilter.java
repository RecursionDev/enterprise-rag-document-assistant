
package com.recursiondev.rag.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.concurrent.TimeUnit;

@Component
public class RequestLoggingFilter
        extends OncePerRequestFilter {

    private static final Logger log =
            LoggerFactory.getLogger(
                    RequestLoggingFilter.class
            );

    @Override
    protected boolean shouldNotFilter(
            HttpServletRequest request) {

        String path = request.getServletPath();

        return path == null
                || !(
                path.equals("/api")
                        || path.startsWith("/api/")
        );
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        long startTime = System.nanoTime();

        String method = request.getMethod();
        String path = request.getServletPath();

        try {
            filterChain.doFilter(
                    request,
                    response
            );

        } finally {

            long elapsedNanos =
                    System.nanoTime() - startTime;

            long durationMs =
                    TimeUnit.NANOSECONDS.toMillis(
                            elapsedNanos
                    );

            int status = response.getStatus();

            log.info(
                    "API request: method={} path={} status={} durationMs={}",
                    method,
                    path,
                    status,
                    durationMs
            );
        }
    }
}
