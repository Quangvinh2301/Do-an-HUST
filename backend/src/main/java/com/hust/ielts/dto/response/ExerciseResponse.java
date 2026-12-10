package com.hust.ielts.dto.response;

import com.hust.ielts.entity.Exercise;
import com.hust.ielts.enums.ExerciseType;
import com.hust.ielts.enums.SkillType;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ExerciseResponse {
    private UUID id;
    private UUID courseId;
    private UUID lessonId;
    private String title;
    private String instruction;
    private ExerciseType exerciseType;
    private SkillType skillType;
    private String audioUrl;
    private Integer timeLimit;
    private Integer maxAttempts;
    private BigDecimal passingScore;
    private LocalDateTime dueDate;
    private Boolean mandatory;
    private Integer ordering;
    private LocalDateTime createdAt;
    private String createdBy;

    public static ExerciseResponse from(Exercise exercise) {
        return new ExerciseResponse(
                exercise.getId(),
                exercise.getCourse().getId(),
                exercise.getLesson() != null ? exercise.getLesson().getId() : null,
                exercise.getTitle(),
                exercise.getInstruction(),
                exercise.getExerciseType(),
                exercise.getSkillType(),
                exercise.getAudioUrl(),
                exercise.getTimeLimit(),
                exercise.getMaxAttempts(),
                exercise.getPassingScore(),
                exercise.getDueDate(),
                exercise.getMandatory(),
                exercise.getOrdering(),
                exercise.getCreatedAt(),
                exercise.getCreatedBy()
        );
    }
}
