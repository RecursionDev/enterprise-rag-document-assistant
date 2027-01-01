
package com.recursiondev.rag.service.document;

import com.recursiondev.rag.dto.response.DocumentResponse;
import com.recursiondev.rag.entity.UploadedDocument;
import com.recursiondev.rag.repository.DocumentRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DocumentMatchService {

    private final DocumentRepository repository;

    public DocumentMatchService(DocumentRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<DocumentResponse> findByFileName(String name) {

        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException(
                    "Filename is required"
            );
        }

        String cleanName = name.strip();

        if (cleanName.length() > 255) {
            throw new IllegalArgumentException(
                    "Filename is too long"
            );
        }

        return repository
                .findByFileNameIgnoreCaseOrderByUploadedAtDescIdDesc(
                        cleanName
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private DocumentResponse toResponse(
            UploadedDocument document) {

        return new DocumentResponse(
                document.getId(),
                document.getFileName(),
                document.getContentType(),
                document.getFileSize(),
                document.getStatus(),
                document.getUploadedAt()
        );
    }
}
