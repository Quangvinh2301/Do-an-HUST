package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.dto.request.ObjectiveSubmissionRequest;
import com.hust.ielts.dto.request.WritingSubmissionRequest;
import com.hust.ielts.dto.response.ObjectiveSubmissionResultResponse;
import com.hust.ielts.dto.response.SpeakingSubmissionResultResponse;
import com.hust.ielts.dto.response.SubmissionSummaryResponse;
import com.hust.ielts.dto.response.WritingSubmissionResultResponse;
import com.hust.ielts.service.ObjectiveSubmissionService;
import com.hust.ielts.service.SpeakingSubmissionService;
import com.hust.ielts.service.SubmissionService;
import com.hust.ielts.service.WritingSubmissionService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@Validated
@RestController
@RequestMapping("/api/v1/exercises")
@RequiredArgsConstructor
public class ExerciseSubmissionController {

    private final ObjectiveSubmissionService objectiveSubmissionService;
    private final WritingSubmissionService writingSubmissionService;
    private final SpeakingSubmissionService speakingSubmissionService;
    private final SubmissionService submissionService;

    @PostMapping("/{id}/submit")
    public ResponseEntity<BaseResponse<ObjectiveSubmissionResultResponse>> submitObjective(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody ObjectiveSubmissionRequest request) {
        return ResponseEntity.ok(BaseResponse.ok(
                objectiveSubmissionService.submit(id, principal.getUsername(), request),
                "Exercise graded"));
    }

    @PostMapping("/{id}/submit/writing")
    public ResponseEntity<BaseResponse<WritingSubmissionResultResponse>> submitWriting(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody WritingSubmissionRequest request) {
        return ResponseEntity.ok(BaseResponse.ok(
                writingSubmissionService.submit(id, principal.getUsername(), request),
                "Writing essay graded by AI"));
    }

    @PostMapping(value = "/{id}/submit/speaking", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<BaseResponse<SpeakingSubmissionResultResponse>> submitSpeaking(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal,
            @RequestParam(value = "audio", required = false) MultipartFile audio,
            @RequestParam(value = "timeSpentSeconds", required = false) @Min(0) Integer timeSpentSeconds,
            @RequestParam(value = "transcript", required = false) String transcript) {
        return ResponseEntity.ok(BaseResponse.ok(
                speakingSubmissionService.submit(id, principal.getUsername(), audio, timeSpentSeconds, transcript),
                "Speaking audio graded by AI"));
    }

    @GetMapping("/{id}/submissions")
    public ResponseEntity<BaseResponse<List<SubmissionSummaryResponse>>> history(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(
                submissionService.getExerciseHistory(id, principal.getUsername())));
    }
}
