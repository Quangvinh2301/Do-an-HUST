package com.hust.ielts.service;

import com.hust.ielts.dto.request.CheckQuizAnswerRequest;
import com.hust.ielts.dto.request.CreateExerciseRequest;
import com.hust.ielts.dto.response.CheckQuizAnswerResponse;
import com.hust.ielts.dto.response.ExerciseManageResponse;
import com.hust.ielts.dto.response.ExercisePracticeResponse;
import com.hust.ielts.dto.response.ExerciseResponse;
import com.hust.ielts.enums.ExerciseType;
import com.hust.ielts.enums.SkillType;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ExerciseService {

    Page<ExerciseResponse> list(
            UUID courseId, UUID lessonId, SkillType skillType, ExerciseType exerciseType, Pageable pageable);

    Page<ExerciseResponse> list(
            UUID courseId, UUID lessonId, SkillType skillType, ExerciseType exerciseType, Pageable pageable, String email);

    ExercisePracticeResponse getForPractice(UUID exerciseId, String email);

    ExerciseManageResponse getForManage(UUID exerciseId, String actorEmail);

    CheckQuizAnswerResponse checkQuizAnswer(UUID exerciseId, UUID questionId, CheckQuizAnswerRequest request, String email);

    ExerciseResponse create(CreateExerciseRequest request);

    ExerciseResponse create(CreateExerciseRequest request, String actorEmail);

    ExerciseResponse update(UUID exerciseId, CreateExerciseRequest request, String actorEmail);

    void delete(UUID exerciseId, String actorEmail);
}
