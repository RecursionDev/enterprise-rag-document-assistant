
package com.recursiondev.rag.service.document;

import com.recursiondev.rag.dto.response.DocumentResponse;
import com.recursiondev.rag.enums.DocumentStatus;
import com.recursiondev.rag.repository.DocumentSearchRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
public class DocumentSearchService {

    private final DocumentSearchRepository repository;

    public DocumentSearchService(
            DocumentSearchRepository repository) {
        this.repository = repository;
    }

    // Existing method retained for compatibility
    @Transactional(readOnly = true)
    public Page<DocumentResponse> search(
            String name,
            DocumentStatus status,
            int page,
            int size) {

        return search(
                name, status, null, null, page, size
        );
    }

    // Advanced search including optional date range
    @Transactional(readOnly = true)
    public Page<DocumentResponse> search(
            String name,
            DocumentStatus status,
            LocalDate from,
            LocalDate to,
            int page,
            int size) {

        if (page < 0) {
            throw new IllegalArgumentException(
                    "Page cannot be negative"
            );
        }

        if (size < 1 || size > 100) {
            throw new IllegalArgumentException(
                    "Page size must be between 1 and 100"
            );
        }

        String cleanName =
                name == null ? "" : name.strip();

        if (cleanName.length() > 200) {
            throw new IllegalArgumentException(
                    "Filename search is too long"
            );
        }

        if (from != null && to != null
                && from.isAfter(to)) {
            throw new IllegalArgumentException(
                    "From date must not be after to date"
            );
        }

        // Non-null boundaries avoid database
        // parameter type ambiguity.
        LocalDateTime fromDate =
                from == null
                        ? LocalDate.of(1900, 1, 1)
                        .atStartOfDay()
                        : from.atStartOfDay();

        LocalDateTime toDateExclusive =
                to == null
                        ? LocalDate.of(9999, 12, 31)
                        .atStartOfDay()
                        : to.plusDays(1).atStartOfDay();

        var pageable = PageRequest.of(
                page,
                size,
                Sort.by(
                        Sort.Direction.DESC,
                        "uploadedAt"
                ).and(
                        Sort.by(
                                Sort.Direction.ASC,
                                "id"
                        )
                )
        );

        return repository.search(
                cleanName,
                status,
                fromDate,
                toDateExclusive,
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
