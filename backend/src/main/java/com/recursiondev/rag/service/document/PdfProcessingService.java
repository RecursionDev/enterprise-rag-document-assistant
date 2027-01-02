
package com.recursiondev.rag.service.document;

import com.recursiondev.rag.exception.DocumentProcessingException;
import com.recursiondev.rag.util.FileValidationUtil;

import org.springframework.ai.document.Document;
import org.springframework.ai.reader.pdf.PagePdfDocumentReader;
import org.springframework.ai.reader.pdf.config.PdfDocumentReaderConfig;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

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

        try {
            if (fileName.toLowerCase(Locale.ROOT)
                    .endsWith(".txt")) {

                return extractText(file, fileName);
            }

            return extractPdf(file, fileName);

        } catch (DocumentProcessingException ex) {
            throw ex;

        } catch (Exception ex) {
            throw new DocumentProcessingException(
                    "Unable to extract document content",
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

        List<Document> pages =
                new PagePdfDocumentReader(
                        resource,
                        config
                ).read();

        List<Document> result = new ArrayList<>();

        if (pages != null) {
            int pageNumber = 0;

            for (Document page : pages) {
                pageNumber++;

                if (page.getText() == null
                        || page.getText().isBlank()) {
                    continue;
                }

                Map<String, Object> metadata =
                        new HashMap<>(page.getMetadata());

                metadata.put("file_name", fileName);
                metadata.put("file_type", "pdf");
                metadata.putIfAbsent(
                        "page_number",
                        pageNumber
                );

                result.add(new Document(
                        page.getText().strip(),
                        metadata
                ));
            }
        }

        if (result.isEmpty()) {
            throw new DocumentProcessingException(
                    "PDF contains no extractable text"
            );
        }

        return result;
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
            throw new DocumentProcessingException(
                    "TXT file contains invalid UTF-8",
                    ex
            );
        }

        if (text.isBlank()) {
            throw new DocumentProcessingException(
                    "TXT file contains no readable text"
            );
        }

        return List.of(new Document(
                text.strip(),
                Map.of(
                        "file_name", fileName,
                        "file_type", "txt",
                        "page_number", 1
                )
        ));
    }
}
