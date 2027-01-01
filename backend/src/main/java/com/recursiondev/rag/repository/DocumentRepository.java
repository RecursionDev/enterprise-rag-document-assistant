
package com.recursiondev.rag.repository;

import com.recursiondev.rag.entity.UploadedDocument;
import com.recursiondev.rag.enums.DocumentStatus;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface DocumentRepository
        extends JpaRepository<UploadedDocument, UUID> {

    // Existing filename search
    List<UploadedDocument>
    findByFileNameContainingIgnoreCaseOrderByUploadedAtDesc(
            String fileName
    );

    // Existing status filtering
    Page<UploadedDocument> findByStatus(
            DocumentStatus status,
            Pageable pageable
    );

    // Existing statistics
    long countByStatus(DocumentStatus status);

    // Existing recent documents
    List<UploadedDocument>
    findTop5ByOrderByUploadedAtDesc();

    // New: exact filename matching, ignoring case
    List<UploadedDocument>
    findByFileNameIgnoreCaseOrderByUploadedAtDescIdDesc(
            String fileName
    );
}
