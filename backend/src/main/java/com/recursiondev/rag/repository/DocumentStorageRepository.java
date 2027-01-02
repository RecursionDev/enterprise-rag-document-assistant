
package com.recursiondev.rag.repository;

import com.recursiondev.rag.entity.UploadedDocument;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;

import java.util.UUID;

public interface DocumentStorageRepository
        extends Repository<UploadedDocument, UUID> {

    @Query("""
            SELECT COALESCE(SUM(d.fileSize), 0)
            FROM UploadedDocument d
            """)
    Long totalUploadedBytes();
}
