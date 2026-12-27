
package com.recursiondev.rag.repository;

import com.recursiondev.rag.entity.UploadedDocument;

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
}
