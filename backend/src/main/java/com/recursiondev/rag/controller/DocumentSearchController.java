
package com.recursiondev.rag.controller;

import com.recursiondev.rag.dto.response.DocumentResponse;
import com.recursiondev.rag.enums.DocumentStatus;
import com.recursiondev.rag.service.document.DocumentSearchService;

import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/documents")
public class DocumentSearchController {

    private final DocumentSearchService service;

    public DocumentSearchController(
            DocumentSearchService service) {
        this.service = service;
    }

    @GetMapping("/advanced-search")
    public ResponseEntity<Page<DocumentResponse>> search(
            @RequestParam(defaultValue = "")
            String name,

            @RequestParam(required = false)
            DocumentStatus status,

            @RequestParam(required = false)
            @DateTimeFormat(
                    iso = DateTimeFormat.ISO.DATE
            )
            LocalDate from,

            @RequestParam(required = false)
            @DateTimeFormat(
                    iso = DateTimeFormat.ISO.DATE
            )
            LocalDate to,

            @RequestParam(defaultValue = "0")
            int page,

            @RequestParam(defaultValue = "10")
            int size) {

        return ResponseEntity.ok(
                service.search(
                        name,
                        status,
                        from,
                        to,
                        page,
                        size
                )
        );
    }
}
