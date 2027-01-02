
package com.recursiondev.rag.dto.response;

public record DocumentStatsResponse(
        long total,
        long uploaded,
        long processing,
        long completed,
        long failed
) {
}
