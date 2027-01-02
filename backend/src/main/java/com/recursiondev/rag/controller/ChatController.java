
package com.recursiondev.rag.controller;

import com.recursiondev.rag.dto.request.ChatRequest;
import com.recursiondev.rag.dto.response.ChatResponse;
import com.recursiondev.rag.service.ai.RagService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final RagService ragService;

    public ChatController(RagService ragService) {
        this.ragService = ragService;
    }

    @PostMapping("/ask")
    public ResponseEntity<ChatResponse> askQuestion(
            @Valid @RequestBody ChatRequest request) {

        String cleanQuestion =
                request.question().strip();

        ChatResponse response =
                ragService.ask(
                        cleanQuestion,
                        request.conversationId()
                );

        return ResponseEntity.ok(response);
    }
}
