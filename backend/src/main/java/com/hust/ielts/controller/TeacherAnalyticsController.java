package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.dto.response.TeacherAnalyticsResponse;
import com.hust.ielts.service.impl.TeacherAnalyticsServiceImpl;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/teacher")
@PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
@RequiredArgsConstructor
public class TeacherAnalyticsController {

    private final TeacherAnalyticsServiceImpl teacherAnalyticsService;

    @GetMapping("/analytics")
    public ResponseEntity<BaseResponse<TeacherAnalyticsResponse>> getAnalytics(
            @AuthenticationPrincipal UserDetails principal,
            @RequestParam(required = false) UUID courseId) {
        return ResponseEntity.ok(BaseResponse.ok(
                teacherAnalyticsService.getAnalytics(principal.getUsername(), courseId)));
    }
}
