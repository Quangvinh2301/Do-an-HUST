package com.hust.ielts.service;

import com.hust.ielts.dto.request.CreateCourseRequest;
import com.hust.ielts.dto.response.CourseDetailResponse;
import com.hust.ielts.dto.response.CourseResponse;
import com.hust.ielts.dto.response.EnrollmentResponse;
import com.hust.ielts.dto.response.MyCourseResponse;
import com.hust.ielts.enums.DifficultyLevel;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface CourseService {
    CourseResponse create(CreateCourseRequest request);

    List<CourseResponse> list();

    Page<CourseResponse> list(DifficultyLevel difficultyLevel, String keyword, Pageable pageable);

    CourseResponse get(UUID id);

    CourseDetailResponse getDetail(UUID courseId, String email);

    EnrollmentResponse enroll(UUID courseId, String email);

    List<MyCourseResponse> getMyCourses(String email);

    void delete(UUID id);
}
