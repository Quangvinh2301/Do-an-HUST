package com.hust.ielts.dto.response;

import com.hust.ielts.enums.ExerciseType;
import com.hust.ielts.enums.SkillType;
import java.math.BigDecimal;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ExerciseSummaryResponse {
    private UUID id;
    private UUID courseId;
    private UUID lessonId;
    private String title;
    private ExerciseType exerciseType;
    private SkillType skillType;
    private Integer timeLimit;
    private Integer maxAttempts;
    private BigDecimal passingScore;
    private Boolean mandatory;
    private Integer ordering;
    private long questionCount;
    private long attemptsUsed;
    private BigDecimal bestScore;
}
