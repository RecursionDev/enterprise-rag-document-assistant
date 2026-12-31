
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

    @GetMapping
    public ResponseEntity<Page<ConversationResponse>>
    getConversations(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                chatHistoryService.getConversations(page, size)
        );
    }

    // New: Search conversations by title
    @GetMapping("/search")
    public ResponseEntity<Page<ConversationResponse>>
    searchConversations(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                chatHistoryService.searchConversations(
                        keyword,
                        page,
                        size
                )
        );
    }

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

    @GetMapping("/history")
    public ResponseEntity<Page<ChatHistoryResponse>>
    getAllHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        return ResponseEntity.ok(
                chatHistoryService.getAllChats(page, size)
        );
    }

    @GetMapping("/history/{id}")
    public ResponseEntity<ChatHistoryResponse>
    getHistoryById(@PathVariable UUID id) {

        return ResponseEntity.ok(
                chatHistoryService.getChatById(id)
        );
    }

    @DeleteMapping("/history/{id}")
    public ResponseEntity<Void>
    deleteHistory(@PathVariable UUID id) {

        chatHistoryService.deleteChat(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{conversationId}")
    public ResponseEntity<ConversationResponse>
    renameConversation(
            @PathVariable UUID conversationId,
            @Valid @RequestBody
            UpdateConversationRequest request) {

        return ResponseEntity.ok(
                chatHistoryService.renameConversation(
                        conversationId,
                        request.title()
                )
        );
    }

    @DeleteMapping("/{conversationId}")
    public ResponseEntity<Void>
    deleteConversation(
            @PathVariable UUID conversationId) {

        chatHistoryService.deleteConversation(
                conversationId
        );

        return ResponseEntity.noContent().build();
    }
}
