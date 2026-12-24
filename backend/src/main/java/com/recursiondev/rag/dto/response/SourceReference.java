package com.recursiondev.rag.dto.response;

public record SourceReference(

        String documentId,
        String fileName,
        String page,
        String excerpt

) {
}