package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.dto.request.CreateSectionRequest;
import com.hust.ielts.dto.response.SectionResponse;
import com.hust.ielts.service.SectionService;
import jakarta.validation.Valid;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping("/api/v1/courses/{courseId}/sections")
@RequiredArgsConstructor
public class SectionController {

    private final SectionService sectionService;

    @PostMapping
    public ResponseEntity<BaseResponse<SectionResponse>> create(
            @PathVariable UUID courseId,
            @Valid @RequestBody CreateSectionRequest request,
            @AuthenticationPrincipal UserDetails principal) {
        SectionResponse created = sectionService.create(courseId, request, principal.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(BaseResponse.ok(created, "Section created"));
    }
}
