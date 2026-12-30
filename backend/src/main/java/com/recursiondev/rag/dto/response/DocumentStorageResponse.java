
package com.recursiondev.rag.dto.response;

public record DocumentStorageResponse(
        long totalDocuments,
        long totalUploadedBytes,
        double totalUploadedMegabytes
) {
}
