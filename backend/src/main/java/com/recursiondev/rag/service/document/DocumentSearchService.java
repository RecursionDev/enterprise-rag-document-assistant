
package com.recursiondev.rag.service.document;

import com.recursiondev.rag.dto.response.DocumentResponse;
import com.recursiondev.rag.enums.DocumentStatus;
import com.recursiondev.rag.repository.DocumentSearchRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DocumentSearchService {

    private final DocumentSearchRepository repository;

    public DocumentSearchService(
            DocumentSearchRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public Page<DocumentResponse> search(
            String name,
            DocumentStatus status,
            int page,
            int size) {

        if (page < 0 || size < 1 || size > 100) {
            throw new IllegalArgumentException(
                    "Invalid pagination parameters"
            );
        }

        String cleanName =
                name == null ? "" : name.strip();

        if (cleanName.length() > 200) {
            throw new IllegalArgumentException(
                    "Filename search is too long"
            );
        }

        var pageable = PageRequest.of(
                page,
                size,
                Sort.by(
                        Sort.Direction.DESC,
                        "uploadedAt"
                ).and(Sort.by("id"))
        );

        return repository.search(
                cleanName,
                status,
                pageable
        ).map(document -> new DocumentResponse(
                document.getId(),
                document.getFileName(),
                document.getContentType(),
                document.getFileSize(),
                document.getStatus(),
                document.getUploadedAt()
        ));
    }
}
