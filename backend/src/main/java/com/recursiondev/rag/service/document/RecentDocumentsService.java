
package com.recursiondev.rag.service.document;

import com.recursiondev.rag.dto.response.DocumentResponse;
import com.recursiondev.rag.repository.RecentDocumentsRepository;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class RecentDocumentsService {

    private final RecentDocumentsRepository repository;

    public RecentDocumentsService(
            RecentDocumentsRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<DocumentResponse> getRecentDocuments(int limit) {

        if (limit < 1 || limit > 50) {
            throw new IllegalArgumentException(
                    "Limit must be between 1 and 50"
            );
        }

        return repository
                .findAllByOrderByUploadedAtDescIdDesc(
                        PageRequest.of(0, limit)
                )
                .stream()
                .map(document -> new DocumentResponse(
                        document.getId(),
                        document.getFileName(),
                        document.getContentType(),
                        document.getFileSize(),
                        document.getStatus(),
                        document.getUploadedAt()
                ))
                .toList();
    }
}
