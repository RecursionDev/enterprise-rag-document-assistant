
package com.recursiondev.rag.controller;

import com.recursiondev.rag.dto.response.ChatHistoryResponse;
import com.recursiondev.rag.dto.response.ConversationResponse;
import com.recursiondev.rag.service.ai.ChatHistoryService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/conversations")
public class ChatHistoryController {

    private final ChatHistoryService chatHistoryService;

    public ChatHistoryController(
            ChatHistoryService chatHistoryService) {

        this.chatHistoryService = chatHistoryService;
    }

    // Get all conversations
    @GetMapping
    public ResponseEntity<List<ConversationResponse>>
    getConversations() {

        return ResponseEntity.ok(
                chatHistoryService.getConversations()
        );
    }

    // Get messages of a particular conversation
    @GetMapping("/{conversationId}/messages")
    public ResponseEntity<List<ChatHistoryResponse>>
    getMessages(@PathVariable UUID conversationId) {

        return ResponseEntity.ok(
                chatHistoryService.getConversationMessages(
                        conversationId
                )
        );
    }

    // Get all stored chat records
    @GetMapping("/history")
    public ResponseEntity<List<ChatHistoryResponse>>
    getAllHistory() {

        return ResponseEntity.ok(
                chatHistoryService.getAllChats()
        );
    }

    // Get one chat record
    @GetMapping("/history/{id}")
    public ResponseEntity<ChatHistoryResponse>
    getHistoryById(@PathVariable UUID id) {

        return ResponseEntity.ok(
                chatHistoryService.getChatById(id)
        );
    }

    // Delete a chat record
    @DeleteMapping("/history/{id}")
    public ResponseEntity<Void>
    deleteHistory(@PathVariable UUID id) {

        chatHistoryService.deleteChat(id);

        return ResponseEntity.noContent().build();
    }
}
