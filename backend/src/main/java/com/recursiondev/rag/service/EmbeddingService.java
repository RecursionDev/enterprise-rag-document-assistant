
package com.recursiondev.rag.service;

import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class EmbeddingService {

    private final VectorStore vectorStore;

    public EmbeddingService(VectorStore vectorStore) {
        this.vectorStore = vectorStore;
    }

    // Store document chunks and their embeddings
    public void storeDocuments(List<Document> chunks) {

        if (chunks == null || chunks.isEmpty()) {
            throw new IllegalArgumentException(
                    "Document chunks cannot be empty"
            );
        }

        vectorStore.add(chunks);
    }

    // Retrieve relevant chunks
    public List<Document> searchSimilar(String question) {

        if (question == null || question.isBlank()) {
            throw new IllegalArgumentException(
                    "Search question cannot be empty"
            );
        }

        SearchRequest request = SearchRequest.builder()
                .query(question.strip())
                .topK(5)
                .build();

        List<Document> results =
                vectorStore.similaritySearch(request);

        return results == null ? List.of() : results;
    }

    // Delete all chunks belonging to one uploaded document
    public void deleteDocumentEmbeddings(UUID documentId) {

        if (documentId == null) {
            throw new IllegalArgumentException(
                    "Document ID is required"
            );
        }

        String filter = "document_id == '" + documentId + "'";

        vectorStore.delete(filter);
    }
}
