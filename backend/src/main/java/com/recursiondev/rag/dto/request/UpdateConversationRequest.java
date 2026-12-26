
package com.recursiondev.rag.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateConversationRequest(

        @NotBlank(message = "Conversation title is required")
        @Size(max = 200, message = "Title must be at most 200 characters")
        String title

) {
}
