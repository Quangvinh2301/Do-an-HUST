package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.dto.request.TeacherReviewSubmissionRequest;
import com.hust.ielts.dto.response.SubmissionDetailResponse;
import com.hust.ielts.dto.response.TeacherAnalyticsResponse;
import com.hust.ielts.service.SubmissionService;
import com.hust.ielts.service.impl.TeacherAnalyticsServiceImpl;
import jakarta.validation.Valid;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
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

@Validated
@RestController
@RequestMapping("/api/v1/teacher")
@PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
@RequiredArgsConstructor
public class TeacherAnalyticsController {

    private final TeacherAnalyticsServiceImpl teacherAnalyticsService;
    private final SubmissionService submissionService;

    @GetMapping("/analytics")
    public ResponseEntity<BaseResponse<TeacherAnalyticsResponse>> getAnalytics(
            @AuthenticationPrincipal UserDetails principal,
            @RequestParam(required = false) UUID courseId) {
        return ResponseEntity.ok(BaseResponse.ok(
                teacherAnalyticsService.getAnalytics(principal.getUsername(), courseId)));
    }

    @PostMapping("/submissions/{id}/review")
    public ResponseEntity<BaseResponse<SubmissionDetailResponse>> reviewSubmission(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody TeacherReviewSubmissionRequest request) {
        SubmissionDetailResponse updated = submissionService.reviewSubmission(id, principal.getUsername(), request);
        return ResponseEntity.ok(BaseResponse.ok(updated, "Đã cập nhật kết quả phúc khảo"));
    }
}
