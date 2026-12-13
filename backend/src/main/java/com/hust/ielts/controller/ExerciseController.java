package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.common.Metadata;
import com.hust.ielts.dto.request.CheckQuizAnswerRequest;
import com.hust.ielts.dto.request.CreateExerciseRequest;
import com.hust.ielts.dto.response.CheckQuizAnswerResponse;
import com.hust.ielts.dto.response.ExerciseManageResponse;
import com.hust.ielts.dto.response.ExercisePracticeResponse;
import com.hust.ielts.dto.response.ExerciseResponse;
import com.hust.ielts.enums.ExerciseType;
import com.hust.ielts.enums.SkillType;
import com.hust.ielts.service.ExerciseService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping("/api/v1/exercises")
@RequiredArgsConstructor
public class ExerciseController {

    private final ExerciseService exerciseService;

    @GetMapping
    public ResponseEntity<BaseResponse<List<ExerciseResponse>>> list(
            @RequestParam(required = false) UUID courseId,
            @RequestParam(required = false) UUID lessonId,
            @RequestParam(required = false) SkillType skillType,
            @RequestParam(required = false) ExerciseType exerciseType,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size,
            @AuthenticationPrincipal UserDetails principal) {
        PageRequest pageable = PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.ASC, "ordering")
                        .and(Sort.by(Sort.Direction.DESC, "createdAt"))
                        .and(Sort.by(Sort.Direction.ASC, "id")));
        String email = principal != null ? principal.getUsername() : null;
        Page<ExerciseResponse> result = exerciseService.list(courseId, lessonId, skillType, exerciseType, pageable, email);
        return ResponseEntity.ok(BaseResponse.ok(result.getContent(), Metadata.from(result)));
    }

    @GetMapping("/{id}/practice")
    public ResponseEntity<BaseResponse<ExercisePracticeResponse>> getForPractice(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(exerciseService.getForPractice(id, principal.getUsername())));
    }

    @PostMapping("/{id}/questions/{questionId}/check")
    public ResponseEntity<BaseResponse<CheckQuizAnswerResponse>> checkQuizAnswer(
            @PathVariable UUID id,
            @PathVariable UUID questionId,
            @RequestBody CheckQuizAnswerRequest request,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(
                exerciseService.checkQuizAnswer(id, questionId, request, principal.getUsername())));
    }

    @GetMapping("/{id}/manage")
    public ResponseEntity<BaseResponse<ExerciseManageResponse>> getForManage(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(exerciseService.getForManage(id, principal.getUsername())));
    }

    @PostMapping
    public ResponseEntity<BaseResponse<ExerciseResponse>> create(
            @Valid @RequestBody CreateExerciseRequest request,
            @AuthenticationPrincipal UserDetails principal) {
        ExerciseResponse created = exerciseService.create(request, principal.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(BaseResponse.ok(created, "Exercise created"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BaseResponse<ExerciseResponse>> update(
            @PathVariable UUID id,
            @Valid @RequestBody CreateExerciseRequest request,
            @AuthenticationPrincipal UserDetails principal) {
        ExerciseResponse updated = exerciseService.update(id, request, principal.getUsername());
        return ResponseEntity.ok(BaseResponse.ok(updated, "Exercise updated"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal) {
        exerciseService.delete(id, principal.getUsername());
        return ResponseEntity.noContent().build();
    }
}
