package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.common.Metadata;
import com.hust.ielts.dto.request.SendNotificationRequest;
import com.hust.ielts.dto.response.CourseStudentOptionResponse;
import com.hust.ielts.dto.response.NotificationResponse;
import com.hust.ielts.dto.response.SendNotificationResultResponse;
import com.hust.ielts.service.NotificationService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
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

@Validated
@RestController
@RequestMapping("/api/v1/manage/notifications")
@RequiredArgsConstructor
public class NotificationManageController {

    private final NotificationService notificationService;

    @PostMapping("/send")
    public ResponseEntity<BaseResponse<SendNotificationResultResponse>> sendManual(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody SendNotificationRequest request) {
        SendNotificationResultResponse result = notificationService.sendManual(
                principal.getUsername(), request);
        return ResponseEntity.ok(BaseResponse.ok(result, "Notifications dispatched"));
    }

    @GetMapping("/sent")
    public ResponseEntity<BaseResponse<List<NotificationResponse>>> listSent(
            @AuthenticationPrincipal UserDetails principal,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        Page<NotificationResponse> result = notificationService.listSent(
                principal.getUsername(), PageRequest.of(page, size));
        return ResponseEntity.ok(BaseResponse.ok(result.getContent(), Metadata.from(result)));
    }

    @GetMapping("/courses/{courseId}/students")
    public ResponseEntity<BaseResponse<List<CourseStudentOptionResponse>>> listCourseStudents(
            @PathVariable UUID courseId,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(
                notificationService.listCourseStudents(courseId, principal.getUsername())));
    }

    @GetMapping("/students")
    public ResponseEntity<BaseResponse<List<CourseStudentOptionResponse>>> listAllStudents(
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(
                notificationService.listAllStudents(principal.getUsername())));
    }

    @PostMapping("/{id}/retry-email")
    public ResponseEntity<BaseResponse<NotificationResponse>> retryEmail(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(
                notificationService.retryEmail(id, principal.getUsername()),
                "Email retry completed"));
    }
}
