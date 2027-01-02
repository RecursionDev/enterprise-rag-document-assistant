
package com.recursiondev.rag.controller;

import com.recursiondev.rag.dto.response.FileTypeStatsResponse;
import com.recursiondev.rag.service.document.FileTypeStatsService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/documents")
public class FileTypeStatsController {

    private final FileTypeStatsService service;

    public FileTypeStatsController(FileTypeStatsService service) {
        this.service = service;
    }

    @GetMapping("/file-type-stats")
    public ResponseEntity<List<FileTypeStatsResponse>> getStats() {

        return ResponseEntity.ok(
                service.getStatistics()
        );
    }
}
