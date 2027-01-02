
package com.recursiondev.rag.service.document;

import com.recursiondev.rag.dto.response.DocumentResponse;
import com.recursiondev.rag.dto.response.DocumentStatsResponse;
import com.recursiondev.rag.entity.UploadedDocument;
import com.recursiondev.rag.enums.DocumentStatus;
import com.recursiondev.rag.exception.DocumentProcessingException;
import com.recursiondev.rag.repository.DocumentRepository;
import com.recursiondev.rag.service.EmbeddingService;
import com.recursiondev.rag.util.FileValidationUtil;

import org.springframework.ai.document.Document;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class DocumentService {

    private static final Set<String> ALLOWED_SORT_FIELDS =
            Set.of(
                    "uploadedAt",
                    "fileName",
                    "fileSize",
                    "status"
            );

    private final DocumentRepository repository;
    private final PdfProcessingService pdfService;
    private final ChunkingService chunkingService;
    private final EmbeddingService embeddingService;
    private final DocumentUploadGuard uploadGuard;

    public DocumentService(
            DocumentRepository repository,
            PdfProcessingService pdfService,
            ChunkingService chunkingService,
            EmbeddingService embeddingService,
            DocumentUploadGuard uploadGuard) {

        this.repository = repository;
        this.pdfService = pdfService;
        this.chunkingService = chunkingService;
        this.embeddingService = embeddingService;
        this.uploadGuard = uploadGuard;
    }

    // Public upload entry point with duplicate-processing guard
    public DocumentResponse upload(MultipartFile file) {

        return uploadGuard.execute(
                file,
                () -> processUpload(file)
        );
    }

    // Internal document processing workflow
    private DocumentResponse processUpload(MultipartFile file) {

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

            List<Document> extracted =
                    pdfService.extract(file);

            if (extracted == null || extracted.isEmpty()) {
                throw new DocumentProcessingException(
                        "Document contains no readable content"
                );
            }

            List<Document> prepared = new ArrayList<>();

            for (Document document : extracted) {

                if (document == null) {
                    continue;
                }

                String text = document.getText();

                if (text == null || text.isBlank()) {
                    continue;
                }

                Map<String, Object> metadata =
                        new HashMap<>(
                                document.getMetadata()
                        );

                metadata.put(
                        "document_id",
                        entity.getId().toString()
                );

                metadata.put(
                        "file_name",
                        fileName
                );

                prepared.add(
                        new Document(text, metadata)
                );
            }

            List<Document> chunks =
                    chunkingService.split(prepared);

            if (chunks == null || chunks.isEmpty()) {
                throw new DocumentProcessingException(
                        "No readable text chunks generated"
                );
            }

            embeddingService.storeDocuments(chunks);

            entity.setStatus(DocumentStatus.COMPLETED);

            return toResponse(
                    repository.save(entity)
            );

        } catch (ResponseStatusException ex) {

            markAsFailed(entity);
            throw ex;

        } catch (DocumentProcessingException ex) {

            markAsFailed(entity);
            throw ex;

        } catch (IllegalArgumentException ex) {

            markAsFailed(entity);

            throw new ResponseStatusException(
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "Document could not be processed",
                    ex
            );

        } catch (Exception ex) {

            markAsFailed(entity);

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Document processing failed",
                    ex
            );
        }
    }

    private void markAsFailed(UploadedDocument entity) {

        entity.setStatus(DocumentStatus.FAILED);
        repository.save(entity);
    }

    // Retrieve all documents
    @Transactional(readOnly = true)
    public List<DocumentResponse> getAllDocuments() {

        return repository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Pagination and sorting
    @Transactional(readOnly = true)
    public Page<DocumentResponse> getDocuments(
            int page,
            int size,
            String sortBy,
            String direction) {

        Pageable pageable = createPageable(
                page,
                size,
                sortBy,
                direction
        );

        return repository.findAll(pageable)
                .map(this::toResponse);
    }

    // Filter documents by processing status
    @Transactional(readOnly = true)
    public Page<DocumentResponse> getDocumentsByStatus(
            DocumentStatus status,
            int page,
            int size) {

        if (status == null) {
            throw new IllegalArgumentException(
                    "Document status is required"
            );
        }

        Pageable pageable = createPageable(
                page,
                size,
                "uploadedAt",
                "desc"
        );

        return repository.findByStatus(
                status,
                pageable
        ).map(this::toResponse);
    }

    // Search documents by filename
    @Transactional(readOnly = true)
    public List<DocumentResponse> searchDocuments(
            String query) {

        if (query == null || query.isBlank()) {
            throw new IllegalArgumentException(
                    "Search query cannot be empty"
            );
        }

        String cleanQuery = query.strip();

        if (cleanQuery.length() > 200) {
            throw new IllegalArgumentException(
                    "Search query is too long"
            );
        }

        return repository
                .findByFileNameContainingIgnoreCaseOrderByUploadedAtDesc(
                        cleanQuery
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Retrieve document using UUID
    @Transactional(readOnly = true)
    public DocumentResponse getDocumentById(UUID id) {

        return toResponse(findDocument(id));
    }

    // Update document processing status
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

        return toResponse(
                repository.save(document)
        );
    }

    // Delete document and associated vector embeddings
    public void deleteDocument(UUID id) {

        UploadedDocument document = findDocument(id);

        embeddingService.deleteDocumentEmbeddings(id);

        repository.delete(document);
    }

    // Document dashboard statistics
    @Transactional(readOnly = true)
    public DocumentStatsResponse getDocumentStats() {

        return new DocumentStatsResponse(
                repository.count(),
                repository.countByStatus(
                        DocumentStatus.UPLOADED
                ),
                repository.countByStatus(
                        DocumentStatus.PROCESSING
                ),
                repository.countByStatus(
                        DocumentStatus.COMPLETED
                ),
                repository.countByStatus(
                        DocumentStatus.FAILED
                )
        );
    }

    // Create pageable object
    private Pageable createPageable(
            int page,
            int size,
            String sortBy,
            String direction) {

        if (page < 0) {
            throw new IllegalArgumentException(
                    "Page number cannot be negative"
            );
        }

        if (size < 1 || size > 100) {
            throw new IllegalArgumentException(
                    "Page size must be between 1 and 100"
            );
        }

        if (!ALLOWED_SORT_FIELDS.contains(sortBy)) {
            throw new IllegalArgumentException(
                    "Invalid sorting field"
            );
        }

        Sort.Direction sortDirection;

        if ("asc".equalsIgnoreCase(direction)) {
            sortDirection = Sort.Direction.ASC;

        } else if ("desc".equalsIgnoreCase(direction)) {
            sortDirection = Sort.Direction.DESC;

        } else {
            throw new IllegalArgumentException(
                    "Sort direction must be asc or desc"
            );
        }

        Sort sort = Sort.by(
                sortDirection,
                sortBy
        ).and(
                Sort.by(
                        Sort.Direction.ASC,
                        "id"
                )
        );

        return PageRequest.of(
                page,
                size,
                sort
        );
    }

    private UploadedDocument findDocument(UUID id) {

        return repository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Document not found"
                        )
                );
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
