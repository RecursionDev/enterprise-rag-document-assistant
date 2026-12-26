
package com.recursiondev.rag.service.ai;

import com.recursiondev.rag.dto.response.ChatHistoryResponse;
import com.recursiondev.rag.dto.response.ConversationResponse;
import com.recursiondev.rag.entity.ChatHistory;
import com.recursiondev.rag.repository.ChatHistoryRepository;
import com.recursiondev.rag.repository.ConversationRepository;
import com.recursiondev.rag.entity.Conversation;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
public class ChatHistoryService {

    private final ChatHistoryRepository chatRepository;
    private final ConversationRepository conversationRepository;

    private static final int MAX_PAGE_SIZE = 100;

    public ChatHistoryService(
            ChatHistoryRepository chatRepository,
            ConversationRepository conversationRepository) {

        this.chatRepository = chatRepository;
        this.conversationRepository = conversationRepository;
    }

    // Save a question and answer
    @Transactional
    public ChatHistoryResponse saveChat(
            String question,
            String answer,
            UUID conversationId) {

        if (question == null || question.isBlank()) {
            throw new IllegalArgumentException(
                    "Question cannot be empty"
            );
        }

        if (question.length() > 2000) {
            throw new IllegalArgumentException(
                    "Question must be at most 2000 characters"
            );
        }

        if (answer == null) {
            throw new IllegalArgumentException(
                    "Answer cannot be null"
            );
        }

        Conversation conversation;

        if (conversationId == null) {

            String title = question.strip();

            if (title.length() > 100) {
                title = title.substring(0, 100);
            }

            conversation = conversationRepository.save(
                    new Conversation(title)
            );

        } else {
            conversation = findConversation(conversationId);
        }

        ChatHistory history = new ChatHistory(
                conversation,
                question,
                answer
        );

        return toChatResponse(chatRepository.save(history));
    }

    // Keep compatibility with earlier RagService code
    @Transactional
    public ChatHistoryResponse saveChat(
            String question,
            String answer) {

        return saveChat(question, answer, null);
    }

    // Get all conversations
    @Transactional(readOnly = true)
    public List<ConversationResponse> getConversations() {

        return conversationRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toConversationResponse)
                .toList();
    }

    // Paginated conversations
    @Transactional(readOnly = true)
    public Page<ConversationResponse> getConversations(
            int page, int size) {

        Pageable pageable = createPageable(page, size);

        return conversationRepository
                .findAllByOrderByCreatedAtDesc(pageable)
                .map(this::toConversationResponse);
    }

    // Get all messages belonging to one conversation
    @Transactional(readOnly = true)
    public List<ChatHistoryResponse> getConversationMessages(
            UUID conversationId) {

        findConversation(conversationId);

        return chatRepository
                .findByConversation_IdOrderByCreatedAtAsc(
                        conversationId
                )
                .stream()
                .map(this::toChatResponse)
                .toList();
    }

    // Paginated messages
    @Transactional(readOnly = true)
    public Page<ChatHistoryResponse> getConversationMessages(
            UUID conversationId,
            int page,
            int size) {

        findConversation(conversationId);

        Pageable pageable = createPageable(page, size);

        return chatRepository
                .findByConversation_IdOrderByCreatedAtAsc(
                        conversationId,
                        pageable
                )
                .map(this::toChatResponse);
    }

    // Get all saved chat records
    @Transactional(readOnly = true)
    public List<ChatHistoryResponse> getAllChats() {

        return chatRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toChatResponse)
                .toList();
    }

    // Paginated global history
    @Transactional(readOnly = true)
    public Page<ChatHistoryResponse> getAllChats(
            int page, int size) {

        Pageable pageable = createPageable(page, size);

        return chatRepository
                .findAllByOrderByCreatedAtDesc(pageable)
                .map(this::toChatResponse);
    }

    // Get one chat record
    @Transactional(readOnly = true)
    public ChatHistoryResponse getChatById(UUID id) {

        ChatHistory chat = chatRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Chat history not found"
                ));

        return toChatResponse(chat);
    }

    // Delete one chat record
    @Transactional
    public void deleteChat(UUID id) {

        if (!chatRepository.existsById(id)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Chat history not found"
            );
        }

        chatRepository.deleteById(id);
    }

    // Rename a conversation
    @Transactional
    public ConversationResponse renameConversation(
            UUID conversationId,
            String title) {

        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException(
                    "Conversation title cannot be empty"
            );
        }

        String cleanTitle = title.strip();

        if (cleanTitle.length() > 200) {
            throw new IllegalArgumentException(
                    "Title must be at most 200 characters"
            );
        }

        Conversation conversation =
                findConversation(conversationId);

        conversation.setTitle(cleanTitle);

        return toConversationResponse(
                conversationRepository.save(conversation)
        );
    }

    // Delete conversation and associated messages
    @Transactional
    public void deleteConversation(UUID conversationId) {

        Conversation conversation =
                findConversation(conversationId);

        // Delete dependent records first
        chatRepository.deleteAllForConversation(conversationId);

        // Then delete the conversation
        conversationRepository.delete(conversation);
    }

    // Reusable lookup
    private Conversation findConversation(UUID id) {

        return conversationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Conversation not found"
                ));
    }

    // Check pagination parameters
    private Pageable createPageable(int page, int size) {

        if (page < 0) {
            throw new IllegalArgumentException(
                    "Page number cannot be negative"
            );
        }

        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new IllegalArgumentException(
                    "Page size must be between 1 and 100"
            );
        }

        return PageRequest.of(page, size);
    }

    private ChatHistoryResponse toChatResponse(
            ChatHistory chat) {

        UUID conversationId = chat.getConversation() == null
                ? null
                : chat.getConversation().getId();

        return new ChatHistoryResponse(
                chat.getId(),
                conversationId,
                chat.getQuestion(),
                chat.getAnswer(),
                chat.getCreatedAt()
        );
    }

    private ConversationResponse toConversationResponse(
            Conversation conversation) {

        return new ConversationResponse(
                conversation.getId(),
                conversation.getTitle(),
                conversation.getCreatedAt()
        );
    }
}
