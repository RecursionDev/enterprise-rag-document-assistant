
package com.recursiondev.rag.repository;

import com.recursiondev.rag.entity.ChatHistory;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ChatHistoryRepository
        extends JpaRepository<ChatHistory, UUID> {

    // Existing methods
    List<ChatHistory> findAllByOrderByCreatedAtDesc();

    List<ChatHistory>
    findByConversation_IdOrderByCreatedAtAsc(
            UUID conversationId
    );

    // Paginated chat history
    Page<ChatHistory> findAllByOrderByCreatedAtDesc(
            Pageable pageable
    );

    // Paginated conversation messages
    Page<ChatHistory>
    findByConversation_IdOrderByCreatedAtAsc(
            UUID conversationId,
            Pageable pageable
    );

    // Remove messages before deleting their conversation
    @Modifying
    @Query("""
            DELETE FROM ChatHistory h
            WHERE h.conversation.id = :conversationId
            """)
    int deleteAllForConversation(
            @Param("conversationId") UUID conversationId
    );
}
