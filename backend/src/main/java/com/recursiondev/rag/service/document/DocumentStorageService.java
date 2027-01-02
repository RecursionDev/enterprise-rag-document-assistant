
package com.recursiondev.rag.service.document;

import com.recursiondev.rag.dto.response.DocumentStorageResponse;
import com.recursiondev.rag.repository.DocumentRepository;
import com.recursiondev.rag.repository.DocumentStorageRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DocumentStorageService {

    private final DocumentRepository documentRepository;
    private final DocumentStorageRepository storageRepository;

    public DocumentStorageService(
            DocumentRepository documentRepository,
            DocumentStorageRepository storageRepository) {

        this.documentRepository = documentRepository;
        this.storageRepository = storageRepository;
    }

    @Transactional(readOnly = true)
    public DocumentStorageResponse getStorageStats() {

        long totalDocuments =
                documentRepository.count();

        Long total = storageRepository.totalUploadedBytes();

        long totalBytes = total == null ? 0 : total;

        double megabytes =
                totalBytes / (1024.0 * 1024.0);

        megabytes =
                Math.round(megabytes * 100.0) / 100.0;

        return new DocumentStorageResponse(
                totalDocuments,
                totalBytes,
                megabytes
        );
    }
}
