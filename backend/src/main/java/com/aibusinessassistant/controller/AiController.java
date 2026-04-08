package com.aibusinessassistant.controller;

import com.aibusinessassistant.dto.ApiResponse;
import com.aibusinessassistant.dto.AskRequest;
import com.aibusinessassistant.dto.ChatRequest;
import com.aibusinessassistant.dto.DocumentInsightsResponse;
import com.aibusinessassistant.dto.StudyPlanRequest;
import com.aibusinessassistant.service.DocumentContextService;
import com.aibusinessassistant.service.OpenAiService;
import com.aibusinessassistant.service.PdfService;
import com.aibusinessassistant.service.StudyPlannerService;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:3000")
public class AiController {

    private final PdfService pdfService;
    private final DocumentContextService documentContextService;
    private final OpenAiService openAiService;
    private final StudyPlannerService studyPlannerService;

    public AiController(PdfService pdfService, DocumentContextService documentContextService, OpenAiService openAiService,
                        StudyPlannerService studyPlannerService) {
        this.pdfService = pdfService;
        this.documentContextService = documentContextService;
        this.openAiService = openAiService;
        this.studyPlannerService = studyPlannerService;
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, String> uploadPdf(@RequestParam("file") MultipartFile file) {
        String extractedText = pdfService.extractText(file);
        documentContextService.saveDocumentText(extractedText);
        return Map.of("message", "PDF uploaded and processed successfully");
    }

    @PostMapping("/ask")
    public ApiResponse askDocumentQuestion(@Valid @RequestBody AskRequest request) {
        String context = documentContextService.getDocumentText();
        String answer = openAiService.askWithContext(request.getQuestion(), context);
        return new ApiResponse(answer);
    }

    @GetMapping("/document/insights")
    public DocumentInsightsResponse getDocumentInsights() {
        return documentContextService.getInsights();
    }

    @GetMapping("/document/search")
    public Map<String, Object> searchInDocument(@RequestParam("query") String query) {
        return Map.of("matches", documentContextService.searchSnippets(query));
    }

    @PostMapping("/chat")
    public ApiResponse chat(@Valid @RequestBody ChatRequest request) {
        return new ApiResponse(openAiService.chat(request.getMessage()));
    }

    @PostMapping(value = "/resume/analyze", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse analyzeResume(@RequestParam("file") MultipartFile file) {
        String resumeText = pdfService.extractText(file);
        return new ApiResponse(openAiService.analyzeResume(resumeText));
    }

    @PostMapping("/study/plan")
    public Map<String, Object> generateStudyPlan(@Valid @RequestBody StudyPlanRequest request) {
        return studyPlannerService.generatePlan(request);
    }

    @GetMapping("/study/ideas")
    public Map<String, Object> getStudyIdeas() {
        return Map.of("ideas", studyPlannerService.getStudyPlannerIdeas());
    }
}
