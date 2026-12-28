
package com.recursiondev.rag.controller;

import com.recursiondev.rag.dto.response.DocumentResponse;
feat(document): implement pagination and sortingimport com.recursiondev.rag.dto.response.DocumentStatsResponse;
import com.recursiondev.rag.enums.DocumentStatus;
import com.recursiondev.rag.service.document.DocumentService;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    private final DocumentService documentService;

    public DocumentController(
            DocumentService documentService) {

        this.documentService = documentService;
    }

    // Upload PDF or TXT
    @PostMapping(
            value = "/upload",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<DocumentResponse> upload(
            @RequestParam("file") MultipartFile file) {

        DocumentResponse response =
                documentService.upload(file);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // List all documents
    @GetMapping
    public ResponseEntity<List<DocumentResponse>> getAll() {

        return ResponseEntity.ok(
                documentService.getAllDocuments()
        );
    }

    // Paginated and sorted list
    @GetMapping("/page")
    public ResponseEntity<Page<DocumentResponse>> getPage(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "uploadedAt")
            String sortBy,
            @RequestParam(defaultValue = "desc")
            String direction) {

        return ResponseEntity.ok(
                documentService.getDocuments(
                        page,
                        size,
                        sortBy,
                        direction
                )
        );
    }

    // Filter documents by status
    @GetMapping("/filter")
    public ResponseEntity<Page<DocumentResponse>> filter(
            @RequestParam DocumentStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                documentService.getDocumentsByStatus(
                        status,
                        page,
                        size
                )
        );
    }

    // Search documents by filename
    @GetMapping("/search")
    public ResponseEntity<List<DocumentResponse>> search(
            @RequestParam("query") String query) {

        return ResponseEntity.ok(
                documentService.searchDocuments(query)
        );
    }

    // Get document statistics
    @GetMapping("/stats")
    public ResponseEntity<DocumentStatsResponse> getStats() {

        return ResponseEntity.ok(
                documentService.getDocumentStats()
        );
    }

    // Get document details
    @GetMapping("/{id}")
    public ResponseEntity<DocumentResponse> getById(
            @PathVariable UUID id) {

        return ResponseEntity.ok(
                documentService.getDocumentById(id)
        );
    }

    // Delete document and associated vector chunks
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable UUID id) {

        documentService.deleteDocument(id);

        return ResponseEntity.noContent().build();
    }
}
