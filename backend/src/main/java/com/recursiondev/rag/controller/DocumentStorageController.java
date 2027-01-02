
package com.recursiondev.rag.controller;

import com.recursiondev.rag.dto.response.DocumentStorageResponse;
import com.recursiondev.rag.service.document.DocumentStorageService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/documents")
public class DocumentStorageController {

    private final DocumentStorageService service;

    public DocumentStorageController(
            DocumentStorageService service) {
        this.service = service;
    }

    @GetMapping("/storage-stats")
    public ResponseEntity<DocumentStorageResponse> getStats() {
        return ResponseEntity.ok(
                service.getStorageStats()
        );
    }
}
