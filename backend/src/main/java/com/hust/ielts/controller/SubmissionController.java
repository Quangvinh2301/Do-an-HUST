package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.dto.request.AppealSubmissionRequest;
import com.hust.ielts.dto.response.MyLearningAnalyticsResponse;
import com.hust.ielts.dto.response.SubmissionDetailResponse;
import com.hust.ielts.dto.response.SubmissionSummaryResponse;
import com.hust.ielts.service.SubmissionService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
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
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping("/api/v1/submissions")
@RequiredArgsConstructor
public class SubmissionController {

    private final SubmissionService submissionService;

    @GetMapping("/me")
    public ResponseEntity<BaseResponse<List<SubmissionSummaryResponse>>> getMySubmissions(
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(
                submissionService.getMySubmissions(principal.getUsername())));
    }

    @GetMapping("/me/analytics")
    public ResponseEntity<BaseResponse<MyLearningAnalyticsResponse>> getMyAnalytics(
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(
                submissionService.getMyLearningAnalytics(principal.getUsername())));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BaseResponse<SubmissionDetailResponse>> getDetail(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(
                submissionService.getSubmissionDetail(id, principal.getUsername())));
    }

    @GetMapping("/{id}/audio")
    public ResponseEntity<Resource> streamSpeakingAudio(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal) {
        SubmissionService.AudioAsset asset = submissionService.loadSpeakingAudio(id, principal.getUsername());
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(asset.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + asset.filename() + "\"")
                .body(new FileSystemResource(asset.path()));
    }

    @PostMapping("/{id}/appeal")
    public ResponseEntity<BaseResponse<SubmissionDetailResponse>> appeal(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody AppealSubmissionRequest request) {
        SubmissionDetailResponse updated = submissionService.appealSubmission(id, principal.getUsername(), request);
        return ResponseEntity.ok(BaseResponse.ok(updated, "Đã gửi yêu cầu phúc khảo tới giảng viên"));
    }
}
