package com.hust.ielts.dto.response;

import com.hust.ielts.enums.DifficultyLevel;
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
public class MyCourseResponse {
    private UUID courseId;
    private String title;
    private DifficultyLevel difficultyLevel;
    private BigDecimal passThreshold;
    private BigDecimal progressPercentage;
    private long completedLessons;
    private long totalLessons;
    private BigDecimal finalExamScore;
    private Boolean passed;
    private LocalDateTime enrollmentDate;
    private LocalDateTime completionDate;
}
