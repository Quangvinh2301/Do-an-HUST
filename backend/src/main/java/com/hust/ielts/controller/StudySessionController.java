package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.dto.request.AiAnalyticsPayload;
import com.hust.ielts.dto.request.SessionEngagementRequest;
import com.hust.ielts.dto.request.SessionFeedbackRequest;
import com.hust.ielts.dto.request.StartSessionRequest;
import com.hust.ielts.dto.response.MyEngagementSummaryResponse;
import com.hust.ielts.dto.response.SessionFeedbackResponse;
import com.hust.ielts.dto.response.StudySessionResponse;
import com.hust.ielts.exception.UnauthorizedException;
import com.hust.ielts.service.StudySessionService;
import jakarta.validation.Valid;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping("/api/v1/sessions")
public class StudySessionController {

    private final StudySessionService studySessionService;
    private final String webhookApiKey;

    public StudySessionController(
            StudySessionService studySessionService,
            @Value("${app.ai.webhook-api-key:}") String webhookApiKey) {
        this.studySessionService = studySessionService;
        this.webhookApiKey = webhookApiKey != null ? webhookApiKey.trim() : "";
    }

    @PostMapping
    public ResponseEntity<BaseResponse<StudySessionResponse>> start(
            @Valid @RequestBody StartSessionRequest request,
            @AuthenticationPrincipal UserDetails principal) {
        StudySessionResponse created = studySessionService.start(request, principal.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(BaseResponse.ok(created, "Study session started"));
    }

    @GetMapping("/me/summary")
    public ResponseEntity<BaseResponse<MyEngagementSummaryResponse>> mySummary(
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(studySessionService.getMySummary(principal.getUsername())));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BaseResponse<StudySessionResponse>> get(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(studySessionService.get(id, principal.getUsername())));
    }

    @PostMapping("/ai-analytics")
    public ResponseEntity<BaseResponse<StudySessionResponse>> receiveAiAnalytics(
            @RequestHeader(value = "X-API-Key", required = false) String apiKey,
            @Valid @RequestBody AiAnalyticsPayload payload) {
        if (webhookApiKey.isEmpty() || apiKey == null
                || !MessageDigest.isEqual(
                        webhookApiKey.getBytes(StandardCharsets.UTF_8),
                        apiKey.getBytes(StandardCharsets.UTF_8))) {
            throw new UnauthorizedException("Invalid or missing webhook X-API-Key");
        }
        StudySessionResponse updated = studySessionService.applyAiAnalytics(payload);
        return ResponseEntity.ok(BaseResponse.ok(updated, "AI analytics recorded"));
    }

    @PostMapping("/{id}/engagement")
    public ResponseEntity<BaseResponse<StudySessionResponse>> recordEngagement(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody SessionEngagementRequest request) {
        StudySessionResponse updated = studySessionService.recordEngagement(id, principal.getUsername(), request);
        return ResponseEntity.ok(BaseResponse.ok(updated, "Session engagement recorded"));
    }

    @PostMapping("/{id}/feedback")
    public ResponseEntity<BaseResponse<SessionFeedbackResponse>> submitFeedback(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody SessionFeedbackRequest request) {
        SessionFeedbackResponse response = studySessionService.submitFeedback(id, principal.getUsername(), request);
        return ResponseEntity.ok(BaseResponse.ok(response, "Session feedback recorded"));
    }
}
