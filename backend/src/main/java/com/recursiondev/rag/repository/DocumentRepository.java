package com.recursiondev.rag.repository;

import com.recursiondev.rag.entity.UploadedDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface DocumentRepository
        extends JpaRepository<UploadedDocument, UUID> {
}