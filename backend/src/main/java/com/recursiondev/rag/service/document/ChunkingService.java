
package com.recursiondev.rag.service.document;

import org.springframework.ai.document.Document;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ChunkingService {

    private final TokenTextSplitter splitter;

    public ChunkingService(
            @Value("${rag.chunking.chunk-size:500}")
            int chunkSize) {

        if (chunkSize < 100 || chunkSize > 2000) {
            throw new IllegalArgumentException(
                    "Chunk size must be between 100 and 2000"
            );
        }

        this.splitter = TokenTextSplitter.builder()
                .withChunkSize(chunkSize)
                .build();
    }

    public List<Document> split(
            List<Document> documents) {

        if (documents == null || documents.isEmpty()) {
            return List.of();
        }

        List<Document> allChunks = new ArrayList<>();

        for (Document source : documents) {

            if (source == null
                    || source.getText() == null
                    || source.getText().isBlank()) {

                continue;
            }

            List<Document> chunks =
                    splitter.apply(List.of(source));

            int chunkIndex = 0;

            for (Document chunk : chunks) {

                String text = chunk.getText();

                if (text == null || text.isBlank()) {
                    continue;
                }

                Map<String, Object> metadata =
                        new HashMap<>(
                                source.getMetadata()
                        );

                metadata.putAll(
                        chunk.getMetadata()
                );

                // Preserve document identity
                metadata.put(
                        "source_document_id",
                        source.getId()
                );

                // Identify individual chunks
                metadata.put(
                        "chunk_index",
                        chunkIndex
                );

                metadata.put(
                        "chunk_size",
                        text.length()
                );

                allChunks.add(
                        new Document(text, metadata)
                );

                chunkIndex++;
            }
        }

        return allChunks;
    }
}
