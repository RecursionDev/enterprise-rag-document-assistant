
package com.recursiondev.rag.controller;

import com.recursiondev.rag.dto.response.DocumentResponse;
import com.recursiondev.rag.service.document.RecentDocumentsService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/documents")
public class RecentDocumentsController {

    private final RecentDocumentsService service;

    public RecentDocumentsController(
            RecentDocumentsService service) {
        this.service = service;
    }

    @GetMapping("/recent")
    public ResponseEntity<List<DocumentResponse>> getRecent(
            @RequestParam(defaultValue = "5")
            int limit) {

        return ResponseEntity.ok(
                service.getRecentDocuments(limit)
        );
    }
}
