
package com.recursiondev.rag.service.ai;

import com.recursiondev.rag.dto.response.ConversationStatsResponse;
import com.recursiondev.rag.repository.ChatHistoryRepository;
import com.recursiondev.rag.repository.ConversationRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ConversationStatsService {

    private final ConversationRepository conversationRepository;
    private final ChatHistoryRepository chatHistoryRepository;

    public ConversationStatsService(
            ConversationRepository conversationRepository,
            ChatHistoryRepository chatHistoryRepository) {

        this.conversationRepository =
                conversationRepository;
        this.chatHistoryRepository =
                chatHistoryRepository;
    }

    @Transactional(readOnly = true)
    public ConversationStatsResponse getStats() {

        long conversations =
                conversationRepository.count();

        long messages = chatHistoryRepository.count();

        double average = conversations == 0
                ? 0
                : (double) messages / conversations;

        average = Math.round(average * 100.0) / 100.0;

        return new ConversationStatsResponse(
                conversations,
                messages,
                average
        );
    }
}
