package com.recursiondev.rag.service.document;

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
import java.util.List;
import java.util.Map;

@Service
public class PdfProcessingService {

    public List<Document> extract(MultipartFile file) {
        String name = file.getOriginalFilename();

        if (name == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Missing filename"
            );
        }

        try {
            if (name.toLowerCase().endsWith(".txt")) {
                return extractText(file);
            }

            ByteArrayResource resource =
                    new ByteArrayResource(file.getBytes()) {
                        @Override
                        public String getFilename() {
                            return "upload.pdf";
                        }
                    };

            PdfDocumentReaderConfig config =
                    PdfDocumentReaderConfig.builder()
                            .withPagesPerDocument(1)
                            .build();

            PagePdfDocumentReader reader =
                    new PagePdfDocumentReader(resource, config);

            return reader.read();

        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Document extraction failed", ex
            );
        }
    }

    private List<Document> extractText(
            MultipartFile file) throws IOException {

        String text;

        try {
            text = StandardCharsets.UTF_8
                    .newDecoder()
                    .decode(ByteBuffer.wrap(file.getBytes()))
                    .toString();
        } catch (CharacterCodingException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "TXT files must use UTF-8 encoding", ex
            );
        }

        if (text.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Text document contains no content"
            );
        }

        return List.of(new Document(
                text,
                Map.of("page_number", 1)
        ));
    }
}