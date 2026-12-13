package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.dto.request.CreateLessonRequest;
import com.hust.ielts.dto.request.UpdateLessonProgressRequest;
import com.hust.ielts.dto.response.ExerciseSummaryResponse;
import com.hust.ielts.dto.response.LessonDetailResponse;
import com.hust.ielts.dto.response.LessonProgressResponse;
import com.hust.ielts.dto.response.LessonResponse;
import com.hust.ielts.service.LessonService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class LessonController {

    private final LessonService lessonService;

    @PostMapping("/sections/{sectionId}/lessons")
    public ResponseEntity<BaseResponse<LessonResponse>> create(
            @PathVariable UUID sectionId,
            @Valid @RequestBody CreateLessonRequest request,
            @AuthenticationPrincipal UserDetails principal) {
        LessonResponse created = lessonService.create(sectionId, request, principal.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(BaseResponse.ok(created, "Lesson created"));
    }

    @GetMapping("/sections/{sectionId}/lessons")
    public ResponseEntity<BaseResponse<List<LessonResponse>>> listBySection(
            @PathVariable UUID sectionId,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(lessonService.listBySection(sectionId, principal.getUsername())));
    }

    @GetMapping("/sections/{sectionId}/exercises")
    public ResponseEntity<BaseResponse<List<ExerciseSummaryResponse>>> listSectionExercises(
            @PathVariable UUID sectionId,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(lessonService.getSectionExercises(sectionId, principal.getUsername())));
    }

    @GetMapping("/lessons/{id}")
    public ResponseEntity<BaseResponse<LessonDetailResponse>> getDetail(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(lessonService.getDetail(id, principal.getUsername())));
    }

    @PutMapping("/lessons/{id}/progress")
    public ResponseEntity<BaseResponse<LessonProgressResponse>> updateProgress(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody UpdateLessonProgressRequest request) {
        LessonProgressResponse updated = lessonService.updateProgress(id, principal.getUsername(), request);
        return ResponseEntity.ok(BaseResponse.ok(updated, "Lesson progress updated"));
    }

    @PutMapping("/lessons/{id}")
    public ResponseEntity<BaseResponse<LessonResponse>> update(
            @PathVariable UUID id,
            @Valid @RequestBody CreateLessonRequest request,
            @AuthenticationPrincipal UserDetails principal) {
        LessonResponse updated = lessonService.update(id, request, principal.getUsername());
        return ResponseEntity.ok(BaseResponse.ok(updated, "Lesson updated"));
    }

    @DeleteMapping("/lessons/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal) {
        lessonService.delete(id, principal.getUsername());
        return ResponseEntity.noContent().build();
    }
}
