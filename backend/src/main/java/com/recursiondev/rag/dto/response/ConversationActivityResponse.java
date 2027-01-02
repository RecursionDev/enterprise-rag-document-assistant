
package com.recursiondev.rag.dto.response;

import java.time.LocalDateTime;
import java.util.UUID;

public record ConversationActivityResponse(
        UUID conversationId,
        String title,
        long totalMessages,
        LocalDateTime createdAt,
        LocalDateTime lastActivityAt
) {
}
