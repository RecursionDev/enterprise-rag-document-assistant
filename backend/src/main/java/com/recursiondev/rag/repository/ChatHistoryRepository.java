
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

    // Newest saved messages first
    List<ChatHistory>
    findAllByOrderByCreatedAtDescIdDesc();

    // Newest messages first, paginated
    Page<ChatHistory>
    findAllByOrderByCreatedAtDescIdDesc(
            Pageable pageable
    );

    // Chronological conversation messages
    List<ChatHistory>
    findByConversation_IdOrderByCreatedAtAscIdAsc(
            UUID conversationId
    );

    // Chronological conversation messages, paginated
    Page<ChatHistory>
    findByConversation_IdOrderByCreatedAtAscIdAsc(
            UUID conversationId,
            Pageable pageable
    );

    // Delete messages when deleting a conversation
    @Modifying
    @Query("""
            DELETE FROM ChatHistory h
            WHERE h.conversation.id = :conversationId
            """)
    int deleteAllForConversation(
            @Param("conversationId") UUID conversationId
    );
}
