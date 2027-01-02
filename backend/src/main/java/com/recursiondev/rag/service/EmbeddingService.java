
package com.recursiondev.rag.service;

import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class EmbeddingService {

    private final VectorStore vectorStore;

    private final int topK;
    private final double similarityThreshold;

    public EmbeddingService(
            VectorStore vectorStore,
            @Value("${rag.retrieval.top-k:5}")
            int topK,
            @Value("${rag.retrieval.similarity-threshold:0.0}")
            double similarityThreshold) {

        if (topK < 1 || topK > 20) {
            throw new IllegalArgumentException(
                    "RAG top-k must be between 1 and 20"
            );
        }

        if (!Double.isFinite(similarityThreshold)
                || similarityThreshold < 0
                || similarityThreshold > 1) {

            throw new IllegalArgumentException(
                    "Similarity threshold must be between 0 and 1"
            );
        }

        this.vectorStore = vectorStore;
        this.topK = topK;
        this.similarityThreshold = similarityThreshold;
    }

    // Store document chunks in pgvector
    public void storeDocuments(List<Document> chunks) {

        if (chunks == null || chunks.isEmpty()) {
            throw new IllegalArgumentException(
                    "Document chunks cannot be empty"
            );
        }

        vectorStore.add(chunks);
    }

    // Retrieve matching chunks for a question
    public List<Document> searchSimilar(String question) {

        if (question == null || question.isBlank()) {
            throw new IllegalArgumentException(
                    "Search question cannot be empty"
            );
        }

        SearchRequest request = SearchRequest.builder()
                .query(question.strip())
                .topK(topK)
                .similarityThreshold(similarityThreshold)
                .build();

        List<Document> results =
                vectorStore.similaritySearch(request);

        return results == null
                ? List.of()
                : results;
    }

    // Remove embeddings belonging to a document
    public void deleteDocumentEmbeddings(UUID documentId) {

        if (documentId == null) {
            throw new IllegalArgumentException(
                    "Document ID is required"
            );
        }

        String filter = "document_id == '"
                + documentId
                + "'";

        vectorStore.delete(filter);
    }
}
