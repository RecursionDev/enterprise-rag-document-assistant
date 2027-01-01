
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

    // Filter documents by processing status
    Page<UploadedDocument> findByStatus(
            DocumentStatus status,
            Pageable pageable
    );

    // Count documents in each state
    long countByStatus(DocumentStatus status);

    //Retrieve the five most recently uploaded documents
    List<UploadedDocument>
    findTop5ByOrderByUploadedAtDesc();
}
