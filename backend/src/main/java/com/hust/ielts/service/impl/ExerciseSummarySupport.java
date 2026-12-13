package com.hust.ielts.service.impl;

import com.hust.ielts.dto.response.ExerciseSummaryResponse;
import com.hust.ielts.entity.Exercise;
import com.hust.ielts.entity.UserSubmission;
import com.hust.ielts.enums.SubmissionStatus;
import com.hust.ielts.repository.QuestionRepository;
import com.hust.ielts.repository.UserSubmissionRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ExerciseSummarySupport {

    private final QuestionRepository questionRepository;
    private final UserSubmissionRepository userSubmissionRepository;

    public ExerciseSummaryResponse toSummary(Exercise exercise, UUID userId) {
        long questionCount = questionRepository.countByExerciseId(exercise.getId());
        long attemptsUsed = 0L;
        BigDecimal bestScore = null;
        if (userId != null) {
            List<UserSubmission> subs = userSubmissionRepository
                    .findByUserIdAndExerciseIdOrderByAttemptNumberDesc(userId, exercise.getId());
            attemptsUsed = subs.stream()
                    .filter(s -> s.getStatus() != SubmissionStatus.FAILED)
                    .count();
            bestScore = subs.stream()
                    .filter(s -> s.getStatus() != SubmissionStatus.FAILED)
                    .map(UserSubmission::getScore)
                    .filter(Objects::nonNull)
                    .max(BigDecimal::compareTo)
                    .orElse(null);
        }
        return new ExerciseSummaryResponse(
                exercise.getId(),
                exercise.getCourse().getId(),
                exercise.getLesson() != null ? exercise.getLesson().getId() : null,
                exercise.getTitle(),
                exercise.getExerciseType(),
                exercise.getSkillType(),
                exercise.getTimeLimit(),
                exercise.getMaxAttempts(),
                exercise.getPassingScore(),
                exercise.getMandatory(),
                exercise.getOrdering(),
                questionCount,
                attemptsUsed,
                bestScore
        );
    }
}
