
package com.recursiondev.rag.controller;

import com.recursiondev.rag.dto.response.DocumentResponse;
import com.recursiondev.rag.service.document.DocumentMatchService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/documents")
public class DocumentMatchController {

    private final DocumentMatchService service;

    public DocumentMatchController(DocumentMatchService service) {
        this.service = service;
    }

    @GetMapping("/matching-filename")
    public ResponseEntity<List<DocumentResponse>> findMatches(
            @RequestParam("name") String name) {

        return ResponseEntity.ok(
                service.findByFileName(name)
        );
    }
}
