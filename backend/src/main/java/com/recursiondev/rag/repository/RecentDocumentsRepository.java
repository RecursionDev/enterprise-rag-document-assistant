
package com.recursiondev.rag.repository;

import com.recursiondev.rag.entity.UploadedDocument;

import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.Repository;

import java.util.List;
import java.util.UUID;

public interface RecentDocumentsRepository
        extends Repository<UploadedDocument, UUID> {

    List<UploadedDocument>
    findAllByOrderByUploadedAtDescIdDesc(
            Pageable pageable
    );
}
