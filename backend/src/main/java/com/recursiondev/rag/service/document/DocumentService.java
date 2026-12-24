package com.recursiondev.rag.service.document;

import com.recursiondev.rag.dto.response.DocumentResponse;
import com.recursiondev.rag.entity.UploadedDocument;
import com.recursiondev.rag.enums.DocumentStatus;
import com.recursiondev.rag.repository.DocumentRepository;
import com.recursiondev.rag.service.vector.EmbeddingService;
import com.recursiondev.rag.util.FileValidationUtil;

import org.springframework.ai.document.Document;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class DocumentService {

    private final DocumentRepository repository;
    private final PdfProcessingService pdfService;
    private final ChunkingService chunkingService;
    private final EmbeddingService embeddingService;

    public DocumentService(
            DocumentRepository repository,
            PdfProcessingService pdfService,
            ChunkingService chunkingService,
            EmbeddingService embeddingService) {

        this.repository = repository;
        this.pdfService = pdfService;
        this.chunkingService = chunkingService;
        this.embeddingService = embeddingService;
    }

    // Upload, extract, split and index a document
    public DocumentResponse upload(MultipartFile file) {

        FileValidationUtil.validate(file);

        String fileName = FileValidationUtil.safeFileName(
                file.getOriginalFilename()
        );

        UploadedDocument entity = new UploadedDocument();
        entity.setFileName(fileName);
        entity.setContentType(file.getContentType());
        entity.setFileSize(file.getSize());
        entity.setStatus(DocumentStatus.PROCESSING);

        entity = repository.save(entity);

        try {
            List<Document> extracted = pdfService.extract(file);

            List<Document> prepared = new ArrayList<>();

            for (Document document : extracted) {
                if (document.getText() == null
                        || document.getText().isBlank()) {
                    continue;
                }

                Map<String, Object> metadata =
                        new HashMap<>(document.getMetadata());

                metadata.put("document_id", entity.getId().toString());
                metadata.put("file_name", fileName);

                prepared.add(
                        new Document(document.getText(), metadata)
                );
            }

            List<Document> chunks = chunkingService.split(prepared);

            if (chunks.isEmpty()) {
                throw new IllegalStateException(
                        "No readable text found in the document"
                );
            }

            embeddingService.storeDocuments(chunks);

            entity.setStatus(DocumentStatus.COMPLETED);

        } catch (Exception ex) {
            entity.setStatus(DocumentStatus.FAILED);
            repository.save(entity);

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Document processing failed", ex
            );
        }

        return toResponse(repository.save(entity));
    }

    // Get all uploaded documents
    public List<DocumentResponse> getAllDocuments() {
        return repository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Get document by ID
    public DocumentResponse getDocumentById(UUID id) {
        return toResponse(findDocument(id));
    }

    // Update processing status
    public DocumentResponse updateStatus(
            UUID id,
            DocumentStatus status) {

        if (status == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Document status is required"
            );
        }

        UploadedDocument document = findDocument(id);
        document.setStatus(status);

        return toResponse(repository.save(document));
    }

    private UploadedDocument findDocument(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Document not found"
                ));
    }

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