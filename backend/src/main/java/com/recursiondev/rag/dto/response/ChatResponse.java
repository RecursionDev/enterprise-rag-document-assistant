
package com.recursiondev.rag.dto.response;

import java.util.List;
import java.util.UUID;

public record ChatResponse(

        String question,
        String answer,
        List<SourceReference> sources,
        UUID conversationId

) {
}
