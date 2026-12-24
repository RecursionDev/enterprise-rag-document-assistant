
package com.recursiondev.rag.service.document;

import com.recursiondev.rag.dto.response.DocumentResponse;
import com.recursiondev.rag.entity.UploadedDocument;
import com.recursiondev.rag.enums.DocumentStatus;
import com.recursiondev.rag.repository.DocumentRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
public class DocumentService {

    private final DocumentRepository documentRepository;

    public DocumentService(DocumentRepository documentRepository) {
        this.documentRepository = documentRepository;
    }

    // Save document metadata in PostgreSQL
    @Transactional
    public DocumentResponse createDocument(
            String fileName,
            String contentType,
            Long fileSize) {

        if (fileName == null || fileName.isBlank()
                || fileSize == null || fileSize < 0) {
            throw new IllegalArgumentException(
                    "Valid file name and file size are required"
            );
        }

        UploadedDocument document = new UploadedDocument();

        document.setFileName(fileName);
        document.setContentType(contentType);
        document.setFileSize(fileSize);
        document.setStatus(DocumentStatus.UPLOADED);

        return toResponse(documentRepository.save(document));
    }

    // Retrieve all documents
    @Transactional(readOnly = true)
    public List<DocumentResponse> getAllDocuments() {
        return documentRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Retrieve document by ID
    @Transactional(readOnly = true)
    public DocumentResponse getDocumentById(UUID id) {
        return toResponse(findDocument(id));
    }

    // Update document processing status
    @Transactional
    public DocumentResponse updateStatus(
            UUID id,
            DocumentStatus status) {

        if (status == null) {
            throw new IllegalArgumentException(
                    "Document status is required"
            );
        }

        UploadedDocument document = findDocument(id);
        document.setStatus(status);

        return toResponse(documentRepository.save(document));
    }

    // Find document or return 404
    private UploadedDocument findDocument(UUID id) {
        return documentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Document not found: " + id
                ));
    }

    // Convert entity into response DTO
    private DocumentResponse toResponse(UploadedDocument document) {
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
