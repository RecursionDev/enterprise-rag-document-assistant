
package com.recursiondev.rag.service.ai;

import com.recursiondev.rag.dto.response.ConversationActivityResponse;
import com.recursiondev.rag.entity.Conversation;
import com.recursiondev.rag.repository.ChatHistoryRepository;
import com.recursiondev.rag.repository.ConversationRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class ConversationActivityService {

    private final ConversationRepository conversationRepository;
    private final ChatHistoryRepository chatHistoryRepository;

    public ConversationActivityService(
            ConversationRepository conversationRepository,
            ChatHistoryRepository chatHistoryRepository) {

        this.conversationRepository =
                conversationRepository;

        this.chatHistoryRepository =
                chatHistoryRepository;
    }

    @Transactional(readOnly = true)
    public ConversationActivityResponse getActivity(
            UUID conversationId) {

        if (conversationId == null) {
            throw new IllegalArgumentException(
                    "Conversation ID is required"
            );
        }

        Conversation conversation =
                conversationRepository.findById(conversationId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Conversation not found"
                                )
                        );

        long totalMessages =
                chatHistoryRepository.countByConversation_Id(
                        conversationId
                );

        LocalDateTime lastActivity =
                chatHistoryRepository
                        .findTopByConversation_IdOrderByCreatedAtDescIdDesc(
                                conversationId
                        )
                        .map(chat -> chat.getCreatedAt())
                        .orElse(conversation.getCreatedAt());

        return new ConversationActivityResponse(
                conversation.getId(),
                conversation.getTitle(),
                totalMessages,
                conversation.getCreatedAt(),
                lastActivity
        );
    }
}
