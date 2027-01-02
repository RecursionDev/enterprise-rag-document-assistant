
package com.recursiondev.rag.repository;

import com.recursiondev.rag.entity.UploadedDocument;
import com.recursiondev.rag.enums.DocumentStatus;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.util.UUID;

public interface DocumentSearchRepository
        extends Repository<UploadedDocument, UUID> {

    @Query("""
            SELECT d FROM UploadedDocument d
            WHERE (
                :name = ''
                OR LOWER(d.fileName)
                    LIKE LOWER(CONCAT('%', :name, '%'))
            )
            AND (
                :status IS NULL
                OR d.status = :status
            )
            """)
    Page<UploadedDocument> search(
            @Param("name") String name,
            @Param("status") DocumentStatus status,
            Pageable pageable
    );
}
