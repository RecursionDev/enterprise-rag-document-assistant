
package com.recursiondev.rag.controller;

import com.recursiondev.rag.dto.response.ChatHistoryResponse;
import com.recursiondev.rag.service.ai.ChatSearchService;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/conversations")
public class ChatSearchController {

    private final ChatSearchService service;

    public ChatSearchController(ChatSearchService service) {
        this.service = service;
    }

    @GetMapping("/search-messages")
    public ResponseEntity<Page<ChatHistoryResponse>> search(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0")
            int page,
            @RequestParam(defaultValue = "10")
            int size) {

        return ResponseEntity.ok(
                service.search(keyword, page, size)
        );
    }
}
