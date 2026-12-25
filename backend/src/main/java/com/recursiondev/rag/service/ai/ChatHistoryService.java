
package com.recursiondev.rag.service.ai;

import com.recursiondev.rag.entity.ChatHistory;
import com.recursiondev.rag.repository.ChatHistoryRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
public class ChatHistoryService {

    private final ChatHistoryRepository repository;

    public ChatHistoryService(ChatHistoryRepository repository) {
        this.repository = repository;
    }

    // Save a question and AI answer
    @Transactional
    public ChatHistory saveChat(String question, String answer) {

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

        ChatHistory chatHistory =
                new ChatHistory(question, answer);

        return repository.save(chatHistory);
    }

    // Get previous conversations, newest first
    @Transactional(readOnly = true)
    public List<ChatHistory> getAllChats() {
        return repository.findAllByOrderByCreatedAtDesc();
    }

    // Get a single conversation
    @Transactional(readOnly = true)
    public ChatHistory getChatById(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Chat history not found"
                ));
    }

    // Delete a conversation record
    @Transactional
    public void deleteChat(UUID id) {

        if (!repository.existsById(id)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Chat history not found"
            );
        }

        repository.deleteById(id);
    }
}
