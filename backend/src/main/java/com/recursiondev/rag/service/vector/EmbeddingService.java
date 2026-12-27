
package com.recursiondev.rag.service.vector;

import org.springframework.ai.document.Document;
import org.springframework.stereotype.Service;

import java.util.List;


public class EmbeddingService {

    public void storeDocuments(List<Document> chunks) {
        // Vector storage implementation will be added here.
    }

    public List<Document> searchSimilar(String question) {
        // Similarity search implementation will be added here.
        return List.of();
    }
}
