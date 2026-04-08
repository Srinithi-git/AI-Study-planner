package com.aibusinessassistant.dto;

import java.util.List;

public class DocumentInsightsResponse {

    private int wordCount;
    private int characterCount;
    private int estimatedReadingMinutes;
    private List<String> topKeywords;

    public DocumentInsightsResponse(int wordCount, int characterCount, int estimatedReadingMinutes, List<String> topKeywords) {
        this.wordCount = wordCount;
        this.characterCount = characterCount;
        this.estimatedReadingMinutes = estimatedReadingMinutes;
        this.topKeywords = topKeywords;
    }

    public int getWordCount() {
        return wordCount;
    }

    public int getCharacterCount() {
        return characterCount;
    }

    public int getEstimatedReadingMinutes() {
        return estimatedReadingMinutes;
    }

    public List<String> getTopKeywords() {
        return topKeywords;
    }
}
