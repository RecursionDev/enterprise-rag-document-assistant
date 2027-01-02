
package com.recursiondev.rag.entity;

import com.recursiondev.rag.enums.DocumentStatus;

import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(
        name = "uploaded_documents",
        indexes = {
                @Index(
                        name = "idx_document_status",
                        columnList = "status"
                ),
                @Index(
                        name = "idx_document_uploaded_at",
                        columnList = "uploaded_at"
                ),
                @Index(
                        name = "idx_document_owner",
                        columnList = "owner_id"
                )
        }
)
public class UploadedDocument {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String fileName;

    private String contentType;

    private Long fileSize;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DocumentStatus status =
            DocumentStatus.UPLOADED;

    @Column(nullable = false, updatable = false)
    private LocalDateTime uploadedAt;

    @Column(name = "owner_id")
    private UUID ownerId;

    @PrePersist
    public void onCreate() {

        if (uploadedAt == null) {
            uploadedAt = LocalDateTime.now();
        }
    }

    public UUID getId() {
        return id;
    }

    public String getFileName() {
        return fileName;
    }

    public void setFileName(String fileName) {
        this.fileName = fileName;
    }

    public String getContentType() {
        return contentType;
    }

    public void setContentType(String contentType) {
        this.contentType = contentType;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public void setFileSize(Long fileSize) {
        this.fileSize = fileSize;
    }

    public DocumentStatus getStatus() {
        return status;
    }

    public void setStatus(DocumentStatus status) {
        this.status = status;
    }

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }

    public UUID getOwnerId() {
        return ownerId;
    }

    public void setOwnerId(UUID ownerId) {
        this.ownerId = ownerId;
    }
}
