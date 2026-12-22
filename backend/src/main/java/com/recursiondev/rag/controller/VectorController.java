package com.recursiondev.rag.controller;

import com.recursiondev.rag.service.VectorService;
import org.springframework.ai.document.Document;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vector")
public class VectorController {

    private final VectorService vectorService;

    public VectorController(VectorService vectorService) {
        this.vectorService = vectorService;
    }

    @PostMapping("/add")
    public String addText(@RequestBody String text) {
        vectorService.addText(text);
        return "Document stored successfully";
    }

    @GetMapping("/search")
    public List<Document> search(@RequestParam("query") String query) {
        return vectorService.search(query);
    }
}