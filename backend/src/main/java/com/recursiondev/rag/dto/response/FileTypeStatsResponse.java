
package com.recursiondev.rag.dto.response;

public record FileTypeStatsResponse(
        String contentType,
        long totalDocuments,
        long totalBytes
) {
}
