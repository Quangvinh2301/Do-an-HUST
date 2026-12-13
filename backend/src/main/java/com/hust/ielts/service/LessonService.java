package com.hust.ielts.service;

import com.hust.ielts.dto.request.CreateLessonRequest;
import com.hust.ielts.dto.request.UpdateLessonProgressRequest;
import com.hust.ielts.dto.response.ExerciseSummaryResponse;
import com.hust.ielts.dto.response.LessonDetailResponse;
import com.hust.ielts.dto.response.LessonProgressResponse;
import com.hust.ielts.dto.response.LessonResponse;
import java.util.List;
import java.util.UUID;

public interface LessonService {
    LessonResponse create(UUID sectionId, CreateLessonRequest request);

    LessonResponse create(UUID sectionId, CreateLessonRequest request, String actorEmail);

    LessonResponse update(UUID id, CreateLessonRequest request, String actorEmail);

    List<LessonResponse> listBySection(UUID sectionId);

    List<LessonResponse> listBySection(UUID sectionId, String email);

    LessonDetailResponse getDetail(UUID lessonId, String email);

    LessonProgressResponse updateProgress(UUID lessonId, String email, UpdateLessonProgressRequest request);

    List<ExerciseSummaryResponse> getSectionExercises(UUID sectionId, String email);

    void delete(UUID id);

    void delete(UUID id, String actorEmail);
}
