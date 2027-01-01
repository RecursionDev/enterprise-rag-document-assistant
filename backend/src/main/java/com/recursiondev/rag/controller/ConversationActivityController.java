
package com.recursiondev.rag.controller;

import com.recursiondev.rag.dto.response.ConversationActivityResponse;
import com.recursiondev.rag.service.ai.ConversationActivityService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/conversations")
public class ConversationActivityController {

    private final ConversationActivityService service;

    public ConversationActivityController(
            ConversationActivityService service) {
        this.service = service;
    }

    @GetMapping("/{conversationId}/activity")
    public ResponseEntity<ConversationActivityResponse>
    getActivity(@PathVariable UUID conversationId) {

        return ResponseEntity.ok(
                service.getActivity(conversationId)
        );
    }
}
