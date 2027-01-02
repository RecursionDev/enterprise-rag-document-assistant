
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

    private static final String REQUEST_ID =
            "requestId";

    private static final String REQUEST_ID_HEADER =
            "X-Request-ID";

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

        // Generate an ID on the server.
        // Do not trust arbitrary client-supplied IDs.
        String requestId = UUID.randomUUID().toString();

        long start = System.nanoTime();

        String method = request.getMethod();
        String path = request.getServletPath();

        response.setHeader(
                REQUEST_ID_HEADER,
                requestId
        );

        // Make the ID available to other SLF4J logs
        // on this processing thread.
        MDC.put(REQUEST_ID, requestId);

        try {
            chain.doFilter(request, response);

        } finally {

            long durationMs =
                    TimeUnit.NANOSECONDS.toMillis(
                            System.nanoTime() - start
                    );

            log.info(
                    "requestId={} method={} path={} status={} durationMs={}",
                    requestId,
                    method,
                    path,
                    response.getStatus(),
                    durationMs
            );

            // Avoid leaking request context to other requests
            MDC.remove(REQUEST_ID);
        }
    }
}
