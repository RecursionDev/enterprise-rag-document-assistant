package com.recursiondev.rag.dto.response;

import java.util.List;

public record ChatResponse(

        String question,
        String answer,
        List<SourceReference> sources

) {
}