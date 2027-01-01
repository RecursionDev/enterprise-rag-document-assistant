
package com.recursiondev.rag.repository;

import com.recursiondev.rag.entity.ChatHistory;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.util.UUID;

public interface ChatSearchRepository
        extends Repository<ChatHistory, UUID> {

    // Existing global search
    @Query("""
            SELECT h FROM ChatHistory h
            WHERE LOWER(h.question)
                LIKE LOWER(CONCAT('%', :keyword, '%'))
            OR LOWER(h.answer)
                LIKE LOWER(CONCAT('%', :keyword, '%'))
            """)
    Page<ChatHistory> search(
            @Param("keyword") String keyword,
            Pageable pageable
    );

    // New: search only one conversation
    @Query("""
            SELECT h FROM ChatHistory h
            WHERE h.conversation.id = :conversationId
            AND (
                LOWER(h.question)
                    LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(h.answer)
                    LIKE LOWER(CONCAT('%', :keyword, '%'))
            )
            """)
    Page<ChatHistory> searchInConversation(
            @Param("conversationId") UUID conversationId,
            @Param("keyword") String keyword,
            Pageable pageable
    );
}
