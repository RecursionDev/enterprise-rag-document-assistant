
package com.recursiondev.rag.repository;

import com.recursiondev.rag.entity.Conversation;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ConversationRepository
        extends JpaRepository<Conversation, UUID> {

    // Existing method retained
    List<Conversation> findAllByOrderByCreatedAtDesc();

    // Paginated conversation history
    Page<Conversation> findAllByOrderByCreatedAtDesc(
            Pageable pageable
    );
}
