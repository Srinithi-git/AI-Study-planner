package com.aibusinessassistant.service;

import com.aibusinessassistant.exception.OpenAiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class OpenAiService {

    private final RestTemplate restTemplate;

    @Value("${openai.api.key}")
    private String apiKey;

    @Value("${openai.model}")
    private String model;

    @Value("${openai.api.url}")
    private String apiUrl;

    @Value("${app.mock.enabled:false}")
    private boolean mockEnabled;

    public OpenAiService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public String askWithContext(String question, String context) {
        // Keep answers grounded in uploaded document content.
        String prompt = "You are an assistant that answers questions strictly based on the provided document content. " +
                "If the answer is not in the content, say that clearly.\n\nDocument Content:\n" + context +
                "\n\nQuestion: " + question;
        return generateText(prompt);
    }

    public String chat(String message) {
        String prompt = "You are AI Business Assistant. Give concise and useful answers.\nUser: " + message;
        return generateText(prompt);
    }

    public String analyzeResume(String resumeText) {
        String prompt = "Analyze this resume. Return:\n1) Short summary\n2) Key skills as comma-separated list\n3) Top role fit\n\nResume:\n" + resumeText;
        return generateText(prompt);
    }

    private String generateText(String prompt) {
        if (mockEnabled) {
            return mockResponse(prompt);
        }

        if (apiKey == null || apiKey.isBlank()) {
            throw new OpenAiException("Missing OPENAI_API_KEY. Set environment variable before starting backend.");
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(apiKey);

        Map<String, Object> requestBody = Map.of(
                "model", model,
                "messages", List.of(
                        Map.of("role", "system", "content", "You are a helpful business AI assistant."),
                        Map.of("role", "user", "content", prompt)
                ),
                "temperature", 0.2
        );

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(
                    apiUrl,
                    new HttpEntity<>(requestBody, headers),
                    Map.class
            );

            if (response.getBody() == null) {
                throw new OpenAiException("OpenAI returned an empty response body");
            }

            // Parse Chat Completions response safely from generic Map payload.
            Object choicesObject = response.getBody().get("choices");
            if (!(choicesObject instanceof List<?> choices) || choices.isEmpty()) {
                throw new OpenAiException("OpenAI returned an unexpected response");
            }

            Object firstChoice = choices.get(0);
            if (!(firstChoice instanceof Map<?, ?> firstChoiceMap)) {
                throw new OpenAiException("OpenAI response choice format is invalid");
            }

            Object messageObject = firstChoiceMap.get("message");
            if (!(messageObject instanceof Map<?, ?> messageMap)) {
                throw new OpenAiException("OpenAI response message format is invalid");
            }

            Object content = messageMap.get("content");
            if (content == null) {
                throw new OpenAiException("OpenAI response content is empty");
            }

            return content.toString().trim();
        } catch (OpenAiException ex) {
            throw ex;
        } catch (HttpStatusCodeException ex) {
            String responseBody = ex.getResponseBodyAsString();
            throw new OpenAiException(
                    "OpenAI API error " + ex.getStatusCode().value() + ": " + responseBody,
                    ex
            );
        } catch (Exception ex) {
            throw new OpenAiException("Failed to call OpenAI API: " + ex.getMessage(), ex);
        }
    }

    private String mockResponse(String prompt) {
        String lower = prompt.toLowerCase();

        if (lower.contains("analyze this resume")) {
            return "Summary: Candidate has a strong base in software development with project-oriented experience.\n"
                    + "Key skills: Java, Spring Boot, React, REST APIs, SQL, Problem Solving\n"
                    + "Top role fit: Full Stack Developer (Java + React)";
        }

        if (lower.contains("document content")) {
            return "Mock mode answer: Based on the uploaded document context, this is a demo response. "
                    + "Enable real mode to get OpenAI-powered grounded answers.";
        }

        return "Mock mode answer: This is a simulated AI chatbot response for demo/interview use.";
    }
}
