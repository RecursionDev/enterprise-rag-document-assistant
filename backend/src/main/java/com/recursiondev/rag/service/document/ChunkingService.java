package com.recursiondev.rag.service.document;

import org.springframework.ai.document.Document;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ChunkingService {

    private final TokenTextSplitter splitter =
            TokenTextSplitter.builder()
                    .withChunkSize(500)
                    .build();

    public List<Document> split(List<Document> documents) {
        if (documents == null || documents.isEmpty()) {
            return List.of();
        }

        return splitter.apply(documents).stream()
                .filter(doc -> doc.getText() != null)
                .filter(doc -> !doc.getText().isBlank())
                .toList();
    }
}