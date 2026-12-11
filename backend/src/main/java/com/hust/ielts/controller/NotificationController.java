package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.common.Metadata;
import com.hust.ielts.dto.request.UpdateNotificationPreferenceRequest;
import com.hust.ielts.dto.response.NotificationPreferenceResponse;
import com.hust.ielts.dto.response.NotificationResponse;
import com.hust.ielts.dto.response.UnreadCountResponse;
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
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<BaseResponse<List<NotificationResponse>>> listMine(
            @AuthenticationPrincipal UserDetails principal,
            @RequestParam(required = false) Boolean unreadOnly,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        Page<NotificationResponse> result = notificationService.listMine(
                principal.getUsername(), unreadOnly, PageRequest.of(page, size));
        return ResponseEntity.ok(BaseResponse.ok(result.getContent(), Metadata.from(result)));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<BaseResponse<UnreadCountResponse>> unreadCount(
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(
                notificationService.getUnreadCount(principal.getUsername())));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<BaseResponse<NotificationResponse>> markRead(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(
                notificationService.markRead(id, principal.getUsername())));
    }

    @PatchMapping("/read-all")
    public ResponseEntity<BaseResponse<UnreadCountResponse>> markAllRead(
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(
                notificationService.markAllRead(principal.getUsername())));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<BaseResponse<Void>> deleteMine(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal) {
        notificationService.deleteMine(id, principal.getUsername());
        return ResponseEntity.ok(BaseResponse.ok(null, "Notification deleted"));
    }

    @GetMapping("/preferences")
    public ResponseEntity<BaseResponse<NotificationPreferenceResponse>> getPreferences(
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(
                notificationService.getPreferences(principal.getUsername())));
    }

    @PutMapping("/preferences")
    public ResponseEntity<BaseResponse<NotificationPreferenceResponse>> updatePreferences(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody UpdateNotificationPreferenceRequest request) {
        return ResponseEntity.ok(BaseResponse.ok(
                notificationService.updatePreferences(principal.getUsername(), request),
                "Notification preferences updated"));
    }
}
