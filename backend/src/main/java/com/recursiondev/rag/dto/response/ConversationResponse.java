
package com.recursiondev.rag.dto.response;

import java.time.LocalDateTime;
import java.util.UUID;

public record ConversationResponse(
        UUID id,
        String title,
        LocalDateTime createdAt
) {
}
