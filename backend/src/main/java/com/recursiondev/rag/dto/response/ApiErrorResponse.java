
package com.recursiondev.rag.dto.response;

import java.time.Instant;

public record ApiErrorResponse(
        Instant timestamp,
        int status,
        String message,
        String requestId
) {
}
