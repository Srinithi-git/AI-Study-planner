package com.aibusinessassistant.service;

import com.aibusinessassistant.dto.DocumentInsightsResponse;
import com.aibusinessassistant.exception.DocumentNotUploadedException;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class DocumentContextService {

    private String documentText;

    public void saveDocumentText(String text) {
        this.documentText = text;
    }

    public String getDocumentText() {
        if (documentText == null || documentText.isBlank()) {
            throw new DocumentNotUploadedException("Upload a document before asking questions.");
        }
        return documentText;
    }

    public DocumentInsightsResponse getInsights() {
        String text = getDocumentText();
        String cleanedText = text.replaceAll("\\s+", " ").trim();
        String[] words = cleanedText.isBlank() ? new String[0] : cleanedText.split(" ");

        int wordCount = words.length;
        int characterCount = cleanedText.length();
        int estimatedReadingMinutes = Math.max(1, (int) Math.ceil(wordCount / 200.0));

        Set<String> stopWords = Set.of(
                "the", "and", "for", "with", "this", "that", "from", "have", "has", "you", "your", "into",
                "are", "was", "were", "will", "can", "not", "but", "all", "any", "our", "their", "they",
                "his", "her", "its", "about", "there", "here", "what", "when", "where", "which", "while",
                "also", "than", "then", "them", "been", "being", "each", "other", "more", "most", "some",
                "such", "only", "very", "over", "under", "out", "in", "on", "at", "to", "of", "is", "a", "an"
        );

        Map<String, Long> frequencies = Arrays.stream(words)
                .map(word -> word.toLowerCase().replaceAll("[^a-z0-9]", ""))
                .filter(word -> word.length() > 2)
                .filter(word -> !stopWords.contains(word))
                .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()));

        List<String> topKeywords = frequencies.entrySet().stream()
                .sorted((a, b) -> Long.compare(b.getValue(), a.getValue()))
                .limit(5)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());

        return new DocumentInsightsResponse(wordCount, characterCount, estimatedReadingMinutes, topKeywords);
    }

    public List<String> searchSnippets(String query) {
        String text = getDocumentText();
        String lowerQuery = query.toLowerCase();

        return Arrays.stream(text.split("\\R"))
                .map(String::trim)
                .filter(line -> !line.isBlank())
                .filter(line -> line.toLowerCase().contains(lowerQuery))
                .limit(5)
                .collect(Collectors.toList());
    }
}
