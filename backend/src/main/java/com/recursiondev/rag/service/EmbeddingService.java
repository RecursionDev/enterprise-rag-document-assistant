package com.recursiondev.rag.service;

import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EmbeddingService {

    private final VectorStore vectorStore;

    public EmbeddingService(VectorStore vectorStore) {
        this.vectorStore = vectorStore;
    }

    // Generate embeddings and store chunks
    public void storeDocuments(List<Document> documents) {
        if (documents == null || documents.isEmpty()) {
            throw new IllegalArgumentException(
                    "No document chunks to store"
            );
        }

        vectorStore.add(documents);
    }

    // Retrieve relevant document chunks
    public List<Document> searchSimilar(String question) {
        if (question == null || question.isBlank()) {
            throw new IllegalArgumentException(
                    "Question cannot be empty"
            );
        }

        List<Document> results = vectorStore.similaritySearch(
                SearchRequest.builder()
                        .query(question)
                        .topK(4)
                        .build()
        );

        return results == null ? List.of() : results;
    }
}