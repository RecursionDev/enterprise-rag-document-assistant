
package com.recursiondev.rag.dto.response;

import java.time.LocalDateTime;
import java.util.UUID;

public record ChatHistoryResponse(
        UUID id,
        UUID conversationId,
        String question,
        String answer,
        LocalDateTime createdAt
) {
}
