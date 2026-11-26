package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.dto.response.FinalExamSessionResponse;
import com.hust.ielts.dto.response.FinalExamStatusResponse;
import com.hust.ielts.service.FinalExamService;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping("/api/v1/courses/{courseId}/final-exam")
@RequiredArgsConstructor
public class FinalExamController {

    private final FinalExamService finalExamService;

    @GetMapping
    public ResponseEntity<BaseResponse<FinalExamStatusResponse>> status(
            @PathVariable UUID courseId,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(finalExamService.getStatus(courseId, principal.getUsername())));
    }

    @PostMapping("/start")
    public ResponseEntity<BaseResponse<FinalExamSessionResponse>> start(
            @PathVariable UUID courseId,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(finalExamService.start(courseId, principal.getUsername()),
                "Final exam session started"));
    }
}
