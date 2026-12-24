
package com.recursiondev.rag.controller;

import com.recursiondev.rag.dto.response.DocumentResponse;
import com.recursiondev.rag.enums.DocumentStatus;
import com.recursiondev.rag.service.document.DocumentService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    private final DocumentService documentService;

    public DocumentController(DocumentService documentService) {
        this.documentService = documentService;
    }

    // 1. Get all uploaded documents
    @GetMapping
    public ResponseEntity<List<DocumentResponse>> getAllDocuments() {

        List<DocumentResponse> documents =
                documentService.getAllDocuments();

        return ResponseEntity.ok(documents);
    }

    // 2. Get document details by ID
    @GetMapping("/{id}")
    public ResponseEntity<DocumentResponse> getDocumentById(
            @PathVariable UUID id) {

        DocumentResponse document =
                documentService.getDocumentById(id);

        return ResponseEntity.ok(document);
    }

    // 3. Update document processing status
    @PatchMapping("/{id}/status")
    public ResponseEntity<DocumentResponse> updateDocumentStatus(
            @PathVariable UUID id,
            @RequestParam DocumentStatus status) {

        DocumentResponse document =
                documentService.updateStatus(id, status);

        return ResponseEntity.ok(document);
    }
}
