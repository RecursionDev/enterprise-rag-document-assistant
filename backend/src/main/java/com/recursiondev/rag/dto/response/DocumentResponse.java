package com.recursiondev.rag.dto.response;

import com.recursiondev.rag.enums.DocumentStatus;
import java.time.LocalDateTime;
import java.util.UUID;

public record DocumentResponse(
        UUID id,
        String fileName,
        String contentType,
        Long fileSize,
        DocumentStatus status,
        LocalDateTime uploadedAt
) {
}