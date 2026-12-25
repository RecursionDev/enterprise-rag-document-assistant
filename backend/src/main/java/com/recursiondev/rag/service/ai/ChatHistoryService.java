
package com.recursiondev.rag.service.ai;

import com.recursiondev.rag.dto.response.ChatHistoryResponse;
import com.recursiondev.rag.dto.response.ConversationResponse;
import com.recursiondev.rag.entity.ChatHistory;
import com.recursiondev.rag.entity.Conversation;
import com.recursiondev.rag.repository.ChatHistoryRepository;
import com.recursiondev.rag.repository.ConversationRepository;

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

    public ChatHistoryService(
            ChatHistoryRepository chatRepository,
            ConversationRepository conversationRepository) {

        this.chatRepository = chatRepository;
        this.conversationRepository = conversationRepository;
    }

    // Save a question and answer to a conversation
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

            conversation = conversationRepository
                    .findById(conversationId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Conversation not found"
                    ));
        }

        ChatHistory chat = new ChatHistory(
                conversation,
                question,
                answer
        );

        return toChatResponse(chatRepository.save(chat));
    }

    // Save a chat in a new conversation
    @Transactional
    public ChatHistoryResponse saveChat(
            String question,
            String answer) {

        return saveChat(question, answer, null);
    }

    // Retrieve all conversations
    @Transactional(readOnly = true)
    public List<ConversationResponse> getConversations() {

        return conversationRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toConversationResponse)
                .toList();
    }

    // Retrieve messages for a conversation
    @Transactional(readOnly = true)
    public List<ChatHistoryResponse> getConversationMessages(
            UUID conversationId) {

        if (!conversationRepository.existsById(conversationId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Conversation not found"
            );
        }

        return chatRepository
                .findByConversation_IdOrderByCreatedAtAsc(
                        conversationId
                )
                .stream()
                .map(this::toChatResponse)
                .toList();
    }

    // Retrieve all chat records
    @Transactional(readOnly = true)
    public List<ChatHistoryResponse> getAllChats() {

        return chatRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toChatResponse)
                .toList();
    }

    // Retrieve one chat record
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
