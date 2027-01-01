
package com.recursiondev.rag.repository;

import com.recursiondev.rag.entity.UploadedDocument;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;

import java.util.List;
import java.util.UUID;

public interface FileTypeStatsRepository
        extends Repository<UploadedDocument, UUID> {

    @Query("""
            SELECT d.contentType,
                   COUNT(d),
                   COALESCE(SUM(d.fileSize), 0)
            FROM UploadedDocument d
            GROUP BY d.contentType
            ORDER BY COUNT(d) DESC
            """)
    List<Object[]> getFileTypeStatistics();
}
