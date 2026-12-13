package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.common.Metadata;
import com.hust.ielts.dto.request.CreateCourseRequest;
import com.hust.ielts.dto.request.UpdateCourseRequest;
import com.hust.ielts.dto.response.CourseDetailResponse;
import com.hust.ielts.dto.response.CourseResponse;
import com.hust.ielts.dto.response.EnrollmentResponse;
import com.hust.ielts.dto.response.MyCourseResponse;
import com.hust.ielts.enums.DifficultyLevel;
import com.hust.ielts.service.CourseService;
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
@RequestMapping("/api/v1/courses")
@RequiredArgsConstructor
public class CourseController {

    private final CourseService courseService;

    @PostMapping
    public ResponseEntity<BaseResponse<CourseResponse>> create(
            @Valid @RequestBody CreateCourseRequest request,
            @AuthenticationPrincipal UserDetails principal) {
        CourseResponse created = courseService.create(request, principal.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(BaseResponse.ok(created, "Course created"));
    }

    @GetMapping
    public ResponseEntity<BaseResponse<List<CourseResponse>>> list(
            @RequestParam(required = false) DifficultyLevel difficultyLevel,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) @Min(0) Integer page,
            @RequestParam(required = false) @Min(1) @Max(100) Integer size) {
        if (difficultyLevel == null && (keyword == null || keyword.isBlank()) && page == null && size == null) {
            return ResponseEntity.ok(BaseResponse.ok(courseService.list()));
        }
        int pageIndex = page != null ? page : 0;
        int pageSize = size != null ? size : 20;
        PageRequest pageable = PageRequest.of(
                pageIndex,
                pageSize,
                Sort.by(Sort.Direction.DESC, "createdAt").and(Sort.by(Sort.Direction.ASC, "id")));
        Page<CourseResponse> result = courseService.list(difficultyLevel, keyword, pageable);
        return ResponseEntity.ok(BaseResponse.ok(result.getContent(), Metadata.from(result)));
    }

    @GetMapping("/my")
    public ResponseEntity<BaseResponse<List<MyCourseResponse>>> myCourses(
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(courseService.getMyCourses(principal.getUsername())));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BaseResponse<CourseResponse>> get(@PathVariable UUID id) {
        return ResponseEntity.ok(BaseResponse.ok(courseService.get(id)));
    }

    @GetMapping("/{id}/detail")
    public ResponseEntity<BaseResponse<CourseDetailResponse>> getDetail(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal) {
        String email = principal != null ? principal.getUsername() : null;
        return ResponseEntity.ok(BaseResponse.ok(courseService.getDetail(id, email)));
    }

    @PostMapping("/{id}/enroll")
    public ResponseEntity<BaseResponse<EnrollmentResponse>> enroll(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal) {
        EnrollmentResponse enrollment = courseService.enroll(id, principal.getUsername());
        return enrollment.isCreated()
                ? ResponseEntity.status(HttpStatus.CREATED).body(BaseResponse.ok(enrollment, "Enrolled in course"))
                : ResponseEntity.ok(BaseResponse.ok(enrollment, "Already enrolled"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BaseResponse<CourseResponse>> update(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateCourseRequest request,
            @AuthenticationPrincipal UserDetails principal) {
        CourseResponse updated = courseService.update(id, request, principal.getUsername());
        return ResponseEntity.ok(BaseResponse.ok(updated, "Course updated"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal) {
        courseService.delete(id, principal.getUsername());
        return ResponseEntity.noContent().build();
    }
}
