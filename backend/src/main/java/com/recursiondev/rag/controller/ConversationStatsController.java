
package com.recursiondev.rag.controller;

import com.recursiondev.rag.dto.response.ConversationStatsResponse;
import com.recursiondev.rag.service.ai.ConversationStatsService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/conversations")
public class ConversationStatsController {

    private final ConversationStatsService service;

    public ConversationStatsController(
            ConversationStatsService service) {
        this.service = service;
    }

    @GetMapping("/stats")
    public ResponseEntity<ConversationStatsResponse> getStats() {
        return ResponseEntity.ok(service.getStats());
    }
}
