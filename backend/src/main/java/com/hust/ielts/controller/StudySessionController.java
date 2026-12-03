package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.dto.request.AiAnalyticsPayload;
import com.hust.ielts.dto.request.SessionEngagementRequest;
import com.hust.ielts.dto.request.SessionFeedbackRequest;
import com.hust.ielts.dto.request.StartSessionRequest;
import com.hust.ielts.dto.response.SessionFeedbackResponse;
import com.hust.ielts.dto.response.StudySessionResponse;
import com.hust.ielts.service.StudySessionService;
import jakarta.validation.Valid;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping("/api/v1/sessions")
@RequiredArgsConstructor
public class StudySessionController {

    private final StudySessionService studySessionService;

    @PostMapping
    public ResponseEntity<BaseResponse<StudySessionResponse>> start(@Valid @RequestBody StartSessionRequest request) {
        StudySessionResponse created = studySessionService.start(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(BaseResponse.ok(created, "Study session started"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BaseResponse<StudySessionResponse>> get(@PathVariable UUID id) {
        return ResponseEntity.ok(BaseResponse.ok(studySessionService.get(id)));
    }

    @PostMapping("/ai-analytics")
    public ResponseEntity<BaseResponse<StudySessionResponse>> receiveAiAnalytics(
            @Valid @RequestBody AiAnalyticsPayload payload) {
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
