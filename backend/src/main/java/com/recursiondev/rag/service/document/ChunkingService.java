
package com.recursiondev.rag.service.document;

import org.springframework.ai.document.Document;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ChunkingService {

    private static final int CHUNK_SIZE = 500;

    private final TokenTextSplitter splitter =
            TokenTextSplitter.builder()
                    .withChunkSize(CHUNK_SIZE)
                    .build();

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

                // Keep metadata added by the splitter
                metadata.putAll(chunk.getMetadata());

                metadata.put(
                        "chunk_index",
                        chunkIndex
                );

                metadata.put(
                        "chunk_size",
                        text.length()
                );

                metadata.put(
                        "source_document_id",
                        source.getId()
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
