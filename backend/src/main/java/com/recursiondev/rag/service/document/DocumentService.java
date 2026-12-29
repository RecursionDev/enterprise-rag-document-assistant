
package com.recursiondev.rag.service.document;

import com.recursiondev.rag.util.FileValidationUtil;

import org.springframework.ai.document.Document;
import org.springframework.ai.reader.pdf.PagePdfDocumentReader;
import org.springframework.ai.reader.pdf.config.PdfDocumentReaderConfig;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class PdfProcessingService {

    public List<Document> extract(MultipartFile file) {

        FileValidationUtil.validate(file);

        String fileName = FileValidationUtil.safeFileName(
                file.getOriginalFilename()
        );

        String lowerName = fileName.toLowerCase(
                Locale.ROOT
        );

        try {
            if (lowerName.endsWith(".txt")) {
                return extractText(file, fileName);
            }

            return extractPdf(file, fileName);


        } catch (ResponseStatusException ex) {

            markAsFailed(entity);
            throw ex;

        } catch (IllegalArgumentException ex) {

            markAsFailed(entity);

            throw new ResponseStatusException(
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "Document could not be processed",
                    ex
            );

        } catch (Exception ex) {

            markAsFailed(entity);

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Document processing failed",
                    ex
            );
        }

    }

    private List<Document> extractPdf(
            MultipartFile file,
            String fileName) throws IOException {

        ByteArrayResource resource =
                new ByteArrayResource(file.getBytes()) {

                    @Override
                    public String getFilename() {
                        return fileName;
                    }
                };

        PdfDocumentReaderConfig config =
                PdfDocumentReaderConfig.builder()
                        .withPagesPerDocument(1)
                        .build();

        PagePdfDocumentReader reader =
                new PagePdfDocumentReader(
                        resource,
                        config
                );

        List<Document> pages = reader.read();

        if (pages == null || pages.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "No readable PDF pages found"
            );
        }

        List<Document> extracted = new ArrayList<>();

        int pageIndex = 0;

        for (Document page : pages) {

            pageIndex++;

            String text = normalizeText(page.getText());

            if (text.isBlank()) {
                continue;
            }

            Map<String, Object> metadata =
                    new HashMap<>(page.getMetadata());

            metadata.put("file_name", fileName);
            metadata.put("file_type", "pdf");

            // Keep the reader's page number when provided
            Object pageNumber = metadata.get(
                    "page_number"
            );

            if (pageNumber == null) {
                pageNumber = metadata.get("page");
            }

            if (pageNumber == null) {
                pageNumber = pageIndex;
            }

            metadata.put("page_number", pageNumber);

            extracted.add(
                    new Document(text, metadata)
            );
        }

        if (extracted.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "PDF contains no extractable text"
            );
        }

        return extracted;
    }

    private List<Document> extractText(
            MultipartFile file,
            String fileName) throws IOException {

        String text;

        try {
            text = StandardCharsets.UTF_8
                    .newDecoder()
                    .decode(
                            ByteBuffer.wrap(file.getBytes())
                    )
                    .toString();

        } catch (CharacterCodingException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "TXT file must use UTF-8 encoding",
                    ex
            );
        }

        text = normalizeText(text);

        if (text.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "TXT file contains no readable text"
            );
        }

        Map<String, Object> metadata =
                new HashMap<>();

        metadata.put("file_name", fileName);
        metadata.put("file_type", "txt");
        metadata.put("page_number", 1);

        return List.of(
                new Document(text, metadata)
        );
    }

    private String normalizeText(String text) {

        if (text == null) {
            return "";
        }

        return text
                .replace("\r\n", "\n")
                .replace('\r', '\n')
                .replace("\u0000", "")
                .strip();
    }
}
