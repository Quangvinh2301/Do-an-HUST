package com.hust.ielts.dto.response;

import com.hust.ielts.enums.ExerciseType;
import com.hust.ielts.enums.GradingMethod;
import com.hust.ielts.enums.SkillType;
import com.hust.ielts.enums.SubmissionStatus;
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
public class SubmissionSummaryResponse {
    private UUID id;
    private UUID exerciseId;
    private String exerciseTitle;
    private ExerciseType exerciseType;
    private SkillType skillType;
    private int attemptNumber;
    private BigDecimal score;
    private BigDecimal maxScore;
    private BigDecimal aiScore;
    private GradingMethod gradingMethod;
    private SubmissionStatus status;
    private LocalDateTime submittedAt;
    private LocalDateTime gradedAt;
}
