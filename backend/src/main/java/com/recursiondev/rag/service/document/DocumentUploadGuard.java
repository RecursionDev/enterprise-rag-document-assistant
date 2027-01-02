
package com.recursiondev.rag.service.document;

import com.recursiondev.rag.enums.DocumentStatus;
import com.recursiondev.rag.repository.DocumentRepository;
import com.recursiondev.rag.util.FileValidationUtil;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;
import java.util.concurrent.locks.ReentrantLock;
import java.util.function.Supplier;

@Component
public class DocumentUploadGuard {

    private static final int STRIPES = 64;

    private final ReentrantLock[] locks =
            new ReentrantLock[STRIPES];

    private final DocumentRepository repository;

    public DocumentUploadGuard(DocumentRepository repository) {
        this.repository = repository;

        for (int i = 0; i < locks.length; i++) {
            locks[i] = new ReentrantLock();
        }
    }

    public <T> T execute(
            MultipartFile file,
            Supplier<T> operation) {

        FileValidationUtil.validate(file);

        String name = FileValidationUtil.safeFileName(
                file.getOriginalFilename()
        ).toLowerCase(Locale.ROOT);

        int index = Math.floorMod(
                name.hashCode(),
                STRIPES
        );

        ReentrantLock lock = locks[index];

        if (!lock.tryLock()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Another document upload is currently processing"
            );
        }

        try {
            if (repository.existsByFileNameIgnoreCaseAndStatus(
                    name,
                    DocumentStatus.PROCESSING)) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Document with this filename is processing"
                );
            }

            return operation.get();

        } finally {
            lock.unlock();
        }
    }
}
