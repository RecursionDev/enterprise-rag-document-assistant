
package com.recursiondev.rag.service.ai;

import com.recursiondev.rag.dto.response.ChatHistoryResponse;
import com.recursiondev.rag.entity.ChatHistory;
import com.recursiondev.rag.repository.ChatSearchRepository;
import com.recursiondev.rag.repository.ConversationRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@Service
public class ChatSearchService {

    private final ChatSearchRepository repository;
    private final ConversationRepository conversationRepository;

    public ChatSearchService(
            ChatSearchRepository repository,
            ConversationRepository conversationRepository) {

        this.repository = repository;
        this.conversationRepository =
                conversationRepository;
    }

    // Existing search across all conversations
    @Transactional(readOnly = true)
    public Page<ChatHistoryResponse> search(
            String keyword,
            int page,
            int size) {

        String cleanKeyword = validateKeyword(keyword);

        return repository.search(
                cleanKeyword,
                createPageable(page, size)
        ).map(this::toResponse);
    }

    // New: search one conversation
    @Transactional(readOnly = true)
    public Page<ChatHistoryResponse> searchInConversation(
            UUID conversationId,
            String keyword,
            int page,
            int size) {

        if (conversationId == null) {
            throw new IllegalArgumentException(
                    "Conversation ID is required"
            );
        }

        if (!conversationRepository.existsById(conversationId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Conversation not found"
            );
        }

        String cleanKeyword = validateKeyword(keyword);

        return repository.searchInConversation(
                conversationId,
                cleanKeyword,
                createPageable(page, size)
        ).map(this::toResponse);
    }

    private String validateKeyword(String keyword) {

        if (keyword == null || keyword.isBlank()) {
            throw new IllegalArgumentException(
                    "Search keyword is required"
            );
        }

        String clean = keyword.strip();

        if (clean.length() > 200) {
            throw new IllegalArgumentException(
                    "Keyword cannot exceed 200 characters"
            );
        }

        return clean;
    }

    private Pageable createPageable(int page, int size) {

        if (page < 0 || size < 1 || size > 100) {
            throw new IllegalArgumentException(
                    "Page must be nonnegative and size between 1 and 100"
            );
        }

        return PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.DESC, "createdAt")
                        .and(Sort.by(Sort.Direction.DESC, "id"))
        );
    }

    private ChatHistoryResponse toResponse(ChatHistory chat) {

        return new ChatHistoryResponse(
                chat.getId(),
                chat.getConversation().getId(),
                chat.getQuestion(),
                chat.getAnswer(),
                chat.getCreatedAt()
        );
    }
}
