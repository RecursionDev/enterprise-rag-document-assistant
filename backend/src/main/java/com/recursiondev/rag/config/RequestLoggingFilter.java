
package com.recursiondev.rag.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.UUID;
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
                || !(path.equals("/api")
                || path.startsWith("/api/"));
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain chain)
            throws ServletException, IOException {

        String requestId =
                UUID.randomUUID().toString();

        long startTime = System.nanoTime();

        response.setHeader(
                "X-Request-ID",
                requestId
        );

        MDC.put("requestId", requestId);

        try {
            chain.doFilter(request, response);

        } finally {

            long durationMs =
                    TimeUnit.NANOSECONDS.toMillis(
                            System.nanoTime() - startTime
                    );

            int status = response.getStatus();

            if (status >= 500) {

                log.error(
                        "API failure requestId={} method={} path={} status={} durationMs={}",
                        requestId,
                        request.getMethod(),
                        request.getServletPath(),
                        status,
                        durationMs
                );

            } else if (status >= 400) {

                log.warn(
                        "API rejected requestId={} method={} path={} status={} durationMs={}",
                        requestId,
                        request.getMethod(),
                        request.getServletPath(),
                        status,
                        durationMs
                );

            } else {

                log.info(
                        "API request requestId={} method={} path={} status={} durationMs={}",
                        requestId,
                        request.getMethod(),
                        request.getServletPath(),
                        status,
                        durationMs
                );
            }

            MDC.remove("requestId");
        }
    }
}
