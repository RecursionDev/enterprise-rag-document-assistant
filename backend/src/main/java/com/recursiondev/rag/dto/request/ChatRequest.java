
package com.recursiondev.rag.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record ChatRequest(

        @NotBlank(message = "Question is required")
        @Size(max = 2000, message = "Question is too long")
        String question,

        UUID conversationId

) {
}
