
package com.recursiondev.rag.controller;

import com.recursiondev.rag.dto.response.DocumentResponse;
import com.recursiondev.rag.service.document.DocumentService;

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

    public DocumentController(DocumentService documentService) {
        this.documentService = documentService;
    }

    // Upload a PDF or TXT document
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

    // Retrieve all uploaded documents
    @GetMapping
    public ResponseEntity<List<DocumentResponse>> getAll() {

        return ResponseEntity.ok(
                documentService.getAllDocuments()
        );
    }

    // Search documents using filename
    @GetMapping("/search")
    public ResponseEntity<List<DocumentResponse>> search(
            @RequestParam("query") String query) {

        return ResponseEntity.ok(
                documentService.searchDocuments(query)
        );
    }

    // Get one document by UUID
    @GetMapping("/{id}")
    public ResponseEntity<DocumentResponse> getById(
            @PathVariable UUID id) {

        return ResponseEntity.ok(
                documentService.getDocumentById(id)
        );
    }
    
 // Delete a document by UUID
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable UUID id) {

        documentService.deleteDocument(id);

        return ResponseEntity.noContent().build();
    }
}
