
package com.recursiondev.rag.service.document;

import com.recursiondev.rag.dto.response.FileTypeStatsResponse;
import com.recursiondev.rag.repository.FileTypeStatsRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FileTypeStatsService {

    private final FileTypeStatsRepository repository;

    public FileTypeStatsService(
            FileTypeStatsRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<FileTypeStatsResponse> getStatistics() {

        return repository.getFileTypeStatistics()
                .stream()
                .map(row -> new FileTypeStatsResponse(
                        row[0] == null
                                ? "unknown"
                                : (String) row[0],
                        ((Number) row[1]).longValue(),
                        ((Number) row[2]).longValue()
                ))
                .toList();
    }
}
