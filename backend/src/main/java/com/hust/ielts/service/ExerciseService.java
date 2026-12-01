package com.hust.ielts.service;

import com.hust.ielts.dto.request.CreateExerciseRequest;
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

    ExercisePracticeResponse getForPractice(UUID exerciseId, String email);

    ExerciseResponse create(CreateExerciseRequest request);
}
