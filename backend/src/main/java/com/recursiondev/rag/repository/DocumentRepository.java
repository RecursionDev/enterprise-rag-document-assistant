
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

    List<UploadedDocument>
    findByFileNameContainingIgnoreCaseOrderByUploadedAtDesc(
            String fileName
    );

    Page<UploadedDocument> findByStatus(
            DocumentStatus status,
            Pageable pageable
    );

    long countByStatus(DocumentStatus status);

    List<UploadedDocument>
    findTop5ByOrderByUploadedAtDesc();

    List<UploadedDocument>
    findByFileNameIgnoreCaseOrderByUploadedAtDescIdDesc(
            String fileName
    );

    boolean existsByFileNameIgnoreCaseAndStatus(
            String fileName,
            DocumentStatus status
    );

    Page<UploadedDocument> findByOwnerId(
            UUID ownerId,
            Pageable pageable
    );
}
