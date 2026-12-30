
package com.recursiondev.rag.service.ai;

import com.recursiondev.rag.dto.response.ChatHistoryResponse;
import com.recursiondev.rag.repository.ChatSearchRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ChatSearchService {

    private final ChatSearchRepository repository;

    public ChatSearchService(
            ChatSearchRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public Page<ChatHistoryResponse> search(
            String keyword,
            int page,
            int size) {

        if (keyword == null || keyword.isBlank()) {
            throw new IllegalArgumentException(
                    "Search keyword is required"
            );
        }

        String cleanKeyword = keyword.strip();

        if (cleanKeyword.length() > 200) {
            throw new IllegalArgumentException(
                    "Search keyword is too long"
            );
        }

        if (page < 0 || size < 1 || size > 100) {
            throw new IllegalArgumentException(
                    "Invalid pagination parameters"
            );
        }

        var pageable = PageRequest.of(
                page,
                size,
                Sort.by(
                        Sort.Direction.DESC,
                        "createdAt"
                ).and(Sort.by("id"))
        );

        return repository.search(
                cleanKeyword,
                pageable
        ).map(chat -> new ChatHistoryResponse(
                chat.getId(),
                chat.getConversation().getId(),
                chat.getQuestion(),
                chat.getAnswer(),
                chat.getCreatedAt()
        ));
    }
}
