
package com.recursiondev.rag.util;

import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.CodingErrorAction;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

public final class FileValidationUtil {

    private static final long MAX_FILE_SIZE =
            20L * 1024 * 1024;

    private static final int MAX_FILENAME_LENGTH = 255;

    private FileValidationUtil() {
    }

    public static void validate(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw badRequest("File cannot be empty");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw badRequest(
                    "Maximum file size is 20 MB"
            );
        }

        String fileName = safeFileName(
                file.getOriginalFilename()
        );

        String lowerName = fileName.toLowerCase(
                Locale.ROOT
        );

        if (lowerName.endsWith(".pdf")) {
            validatePdf(file);

        } else if (lowerName.endsWith(".txt")) {
            validateText(file);

        } else {
            throw badRequest(
                    "Only PDF and TXT files are allowed"
            );
        }
    }

    private static void validatePdf(MultipartFile file) {

        try (var input = file.getInputStream()) {

            byte[] header = input.readNBytes(5);

            String signature = new String(
                    header,
                    StandardCharsets.US_ASCII
            );

            if (!"%PDF-".equals(signature)) {
                throw badRequest(
                        "Invalid PDF file signature"
                );
            }

        } catch (IOException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot read PDF file",
                    ex
            );
        }
    }

    private static void validateText(MultipartFile file) {

        try {
            byte[] bytes = file.getBytes();

            String text = StandardCharsets.UTF_8
                    .newDecoder()
                    .onMalformedInput(
                            CodingErrorAction.REPORT
                    )
                    .onUnmappableCharacter(
                            CodingErrorAction.REPORT
                    )
                    .decode(ByteBuffer.wrap(bytes))
                    .toString();

            if (text.isBlank()) {
                throw badRequest(
                        "TXT file contains no readable text"
                );
            }

            if (text.indexOf('\0') >= 0) {
                throw badRequest(
                        "TXT file contains invalid binary content"
                );
            }

        } catch (CharacterCodingException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "TXT file must use valid UTF-8",
                    ex
            );

        } catch (IOException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot read TXT file",
                    ex
            );
        }
    }

    public static String safeFileName(String originalName) {

        if (originalName == null
                || originalName.isBlank()) {

            throw badRequest("Invalid filename");
        }

        String normalized = originalName
                .replace('\\', '/');

        String fileName = normalized.substring(
                normalized.lastIndexOf('/') + 1
        );

        fileName = fileName
                .replaceAll("[\\p{Cntrl}]", "_")
                .strip();

        if (fileName.isBlank()
                || fileName.equals(".")
                || fileName.equals("..")) {

            throw badRequest("Invalid filename");
        }

        if (fileName.length() > MAX_FILENAME_LENGTH) {
            throw badRequest(
                    "Filename cannot exceed 255 characters"
            );
        }

        return fileName;
    }

    private static ResponseStatusException badRequest(
            String message) {

        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                message
        );
    }
}
