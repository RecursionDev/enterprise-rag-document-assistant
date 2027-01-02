
package com.recursiondev.rag.service.ai;

import com.recursiondev.rag.dto.response.ChatHistoryResponse;
import com.recursiondev.rag.dto.response.ConversationResponse;
import com.recursiondev.rag.entity.ChatHistory;
import com.recursiondev.rag.entity.Conversation;
import com.recursiondev.rag.repository.ChatHistoryRepository;
import com.recursiondev.rag.repository.ConversationRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
public class ChatHistoryService {

    private static final int MAX_PAGE_SIZE = 100;

    private final ChatHistoryRepository chatRepository;
    private final ConversationRepository conversationRepository;

    public ChatHistoryService(
            ChatHistoryRepository chatRepository,
            ConversationRepository conversationRepository) {

        this.chatRepository = chatRepository;
        this.conversationRepository =
                conversationRepository;
    }

    // Save question and answer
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

        String cleanQuestion = question.strip();

        if (cleanQuestion.length() > 2000) {
            throw new IllegalArgumentException(
                    "Question must be at most 2000 characters"
            );
        }

        if (answer == null || answer.isBlank()) {
            throw new IllegalArgumentException(
                    "Answer cannot be empty"
            );
        }

        Conversation conversation;

        if (conversationId == null) {

            String title = cleanQuestion;

            if (title.length() > 100) {
                title = title.substring(0, 100);
            }

            conversation = conversationRepository.save(
                    new Conversation(title)
            );

        } else {
            conversation = findConversation(
                    conversationId
            );
        }

        ChatHistory history = new ChatHistory(
                conversation,
                cleanQuestion,
                answer
        );

        return toChatResponse(
                chatRepository.save(history)
        );
    }

    // Existing overload
    @Transactional
    public ChatHistoryResponse saveChat(
            String question,
            String answer) {

        return saveChat(question, answer, null);
    }

    // Get conversations
    @Transactional(readOnly = true)
    public List<ConversationResponse> getConversations() {

        return conversationRepository
                .findAllByOrderByCreatedAtDescIdDesc()
                .stream()
                .map(this::toConversationResponse)
                .toList();
    }

    // Paginated conversation listing
    @Transactional(readOnly = true)
    public Page<ConversationResponse> getConversations(
            int page,
            int size) {

        Pageable pageable = createPageable(
                page,
                size
        );

        return conversationRepository
                .findAllByOrderByCreatedAtDescIdDesc(
                        pageable
                )
                .map(this::toConversationResponse);
    }

    // New: search conversation titles
    @Transactional(readOnly = true)
    public Page<ConversationResponse> searchConversations(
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
                    "Keyword cannot exceed 200 characters"
            );
        }

        Pageable pageable = PageRequest.of(
                validatePage(page),
                validateSize(size),
                Sort.by(
                        Sort.Direction.DESC,
                        "createdAt"
                ).and(
                        Sort.by(
                                Sort.Direction.DESC,
                                "id"
                        )
                )
        );

        return conversationRepository
                .findByTitleContainingIgnoreCase(
                        cleanKeyword,
                        pageable
                )
                .map(this::toConversationResponse);
    }

    // Get conversation messages
    @Transactional(readOnly = true)
    public List<ChatHistoryResponse>
    getConversationMessages(UUID conversationId) {

        findConversation(conversationId);

        return chatRepository
                .findByConversation_IdOrderByCreatedAtAscIdAsc(
                        conversationId
                )
                .stream()
                .map(this::toChatResponse)
                .toList();
    }

    // Paginated conversation messages
    @Transactional(readOnly = true)
    public Page<ChatHistoryResponse> getConversationMessages(
            UUID conversationId,
            int page,
            int size) {

        findConversation(conversationId);

        Pageable pageable = createPageable(
                page,
                size
        );

        return chatRepository
                .findByConversation_IdOrderByCreatedAtAscIdAsc(
                        conversationId,
                        pageable
                )
                .map(this::toChatResponse);
    }

    // All chat history
    @Transactional(readOnly = true)
    public List<ChatHistoryResponse> getAllChats() {

        return chatRepository
                .findAllByOrderByCreatedAtDescIdDesc()
                .stream()
                .map(this::toChatResponse)
                .toList();
    }

    // Paginated global history
    @Transactional(readOnly = true)
    public Page<ChatHistoryResponse> getAllChats(
            int page,
            int size) {

        return chatRepository
                .findAllByOrderByCreatedAtDescIdDesc(
                        createPageable(page, size)
                )
                .map(this::toChatResponse);
    }

    // Get one history record
    @Transactional(readOnly = true)
    public ChatHistoryResponse getChatById(UUID id) {

        ChatHistory chat = chatRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Chat history not found"
                        )
                );

        return toChatResponse(chat);
    }

    // Delete one history record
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

    // Rename conversation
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

    // Delete conversation and its messages
    @Transactional
    public void deleteConversation(UUID conversationId) {

        Conversation conversation =
                findConversation(conversationId);

        chatRepository.deleteAllForConversation(
                conversationId
        );

        conversationRepository.delete(conversation);
    }

    private Conversation findConversation(UUID id) {

        return conversationRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Conversation not found"
                        )
                );
    }

    private int validatePage(int page) {

        if (page < 0) {
            throw new IllegalArgumentException(
                    "Page cannot be negative"
            );
        }

        return page;
    }

    private int validateSize(int size) {

        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new IllegalArgumentException(
                    "Page size must be between 1 and 100"
            );
        }

        return size;
    }

    private Pageable createPageable(
            int page,
            int size) {

        return PageRequest.of(
                validatePage(page),
                validateSize(size)
        );
    }

    private ChatHistoryResponse toChatResponse(
            ChatHistory chat) {

        UUID conversationId =
                chat.getConversation() == null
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
