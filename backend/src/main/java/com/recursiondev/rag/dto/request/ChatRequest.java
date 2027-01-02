
package com.recursiondev.rag.dto.request;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record ChatRequest(

        @NotBlank(message = "Question is required")
        @Size(
                max = 2000,
                message = "Question cannot exceed 2000 characters"
        )
        String question,

        UUID conversationId

) {

        @AssertTrue(
                message = "Question contains unsupported control characters"
        )
        public boolean isQuestionTextValid() {

                if (question == null) {
                        return true;
                }

                for (int i = 0; i < question.length(); i++) {

                        char character = question.charAt(i);

                        if (Character.isISOControl(character)
                                && character != '\n'
                                && character != '\r'
                                && character != '\t') {

                                return false;
                        }
                }

                return true;
        }
}
