
package com.recursiondev.rag.repository;

import com.recursiondev.rag.entity.ChatHistory;

import com.recursiondev.rag.enums.DocumentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ChatHistoryRepository
        extends JpaRepository<ChatHistory, UUID> {

    // Existing global history
    List<ChatHistory>
    findAllByOrderByCreatedAtDescIdDesc();

    Page<ChatHistory>
    findAllByOrderByCreatedAtDescIdDesc(
            Pageable pageable
    );

    // Existing conversation history
    List<ChatHistory>
    findByConversation_IdOrderByCreatedAtAscIdAsc(
            UUID conversationId
    );

    boolean existsByFileNameIgnoreCaseAndStatus(
            String fileName,
            DocumentStatus status
    );

    Page<ChatHistory>
    findByConversation_IdOrderByCreatedAtAscIdAsc(
            UUID conversationId,
            Pageable pageable
    );

    // Existing conversation cleanup
    @Modifying
    @Query("""
            DELETE FROM ChatHistory h
            WHERE h.conversation.id = :conversationId
            """)
    int deleteAllForConversation(
            @Param("conversationId") UUID conversationId
    );

    // New: count saved Q&A records
    long countByConversation_Id(UUID conversationId);

    // New: latest message in a conversation
    Optional<ChatHistory>
    findTopByConversation_IdOrderByCreatedAtDescIdDesc(
            UUID conversationId
    );
}
