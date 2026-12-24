package com.recursiondev.rag.util;

import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.Locale;

public final class FileValidationUtil {

    private static final long MAX_FILE_SIZE = 20L * 1024 * 1024;

    private FileValidationUtil() {
    }

    public static void validate(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "File cannot be empty"
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Maximum file size is 20 MB"
            );
        }

        String fileName = file.getOriginalFilename();

        if (fileName == null || fileName.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid filename"
            );
        }

        String lowerName = fileName.toLowerCase(Locale.ROOT);

        if (!lowerName.endsWith(".pdf")
                && !lowerName.endsWith(".txt")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only PDF and TXT files are allowed"
            );
        }

        try {
            byte[] header = file.getInputStream().readNBytes(5);

            if (lowerName.endsWith(".pdf")) {
                String signature = new String(
                        header, java.nio.charset.StandardCharsets.US_ASCII
                );

                if (!"%PDF-".equals(signature)) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Invalid PDF file"
                    );
                }
            }
        } catch (IOException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot read uploaded file", ex
            );
        }
    }

    public static String safeFileName(String originalName) {
        String normalized = originalName.replace('\\', '/');
        String name = normalized.substring(
                normalized.lastIndexOf('/') + 1
        );

        return name.replaceAll("[\\p{Cntrl}]", "_");
    }
}