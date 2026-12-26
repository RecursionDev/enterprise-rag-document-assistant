
package com.recursiondev.rag.controller;

import com.recursiondev.rag.dto.request.UpdateConversationRequest;
import com.recursiondev.rag.dto.response.ChatHistoryResponse;
import com.recursiondev.rag.dto.response.ConversationResponse;
import com.recursiondev.rag.service.ai.ChatHistoryService;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/conversations")
public class ChatHistoryController {

    private final ChatHistoryService chatHistoryService;

    public ChatHistoryController(
            ChatHistoryService chatHistoryService) {

        this.chatHistoryService = chatHistoryService;
    }

    // 1. Get paginated conversations
    @GetMapping
    public ResponseEntity<Page<ConversationResponse>>
    getConversations(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                chatHistoryService.getConversations(page, size)
        );
    }

    // 2. Get messages in a conversation
    @GetMapping("/{conversationId}/messages")
    public ResponseEntity<Page<ChatHistoryResponse>>
    getMessages(
            @PathVariable UUID conversationId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        return ResponseEntity.ok(
                chatHistoryService.getConversationMessages(
                        conversationId,
                        page,
                        size
                )
        );
    }

    // 3. Get all saved chat records
    @GetMapping("/history")
    public ResponseEntity<Page<ChatHistoryResponse>>
    getAllHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        return ResponseEntity.ok(
                chatHistoryService.getAllChats(page, size)
        );
    }

    // 4. Get one chat record
    @GetMapping("/history/{id}")
    public ResponseEntity<ChatHistoryResponse>
    getHistoryById(@PathVariable UUID id) {

        return ResponseEntity.ok(
                chatHistoryService.getChatById(id)
        );
    }

    // 5. Delete one chat record
    @DeleteMapping("/history/{id}")
    public ResponseEntity<Void>
    deleteHistory(@PathVariable UUID id) {

        chatHistoryService.deleteChat(id);

        return ResponseEntity.noContent().build();
    }

    // 6. Rename a conversation
    @PatchMapping("/{conversationId}")
    public ResponseEntity<ConversationResponse>
    renameConversation(
            @PathVariable UUID conversationId,
            @Valid @RequestBody UpdateConversationRequest request) {

        return ResponseEntity.ok(
                chatHistoryService.renameConversation(
                        conversationId,
                        request.title()
                )
        );
    }

    // 7. Delete an entire conversation
    @DeleteMapping("/{conversationId}")
    public ResponseEntity<Void>
    deleteConversation(@PathVariable UUID conversationId) {

        chatHistoryService.deleteConversation(conversationId);

        return ResponseEntity.noContent().build();
    }
}
