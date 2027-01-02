
package com.recursiondev.rag.dto.response;

public record ConversationStatsResponse(
        long totalConversations,
        long totalMessages,
        double averageMessagesPerConversation
) {
}
