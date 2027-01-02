
package com.recursiondev.rag.dto.response;

import java.util.List;

public record GeneratedRagAnswer(
        String answer,
        List<Integer> citedSourceNumbers
) {
}
