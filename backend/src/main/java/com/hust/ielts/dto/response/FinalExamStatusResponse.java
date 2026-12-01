package com.hust.ielts.dto.response;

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
public class FinalExamStatusResponse {
    private UUID courseId;
    private ExerciseSummaryResponse exercise;
    private boolean enrolled;
    private boolean eligible;
    private long completedLessons;
    private long totalLessons;
    private long remainingLessons;
    private long attemptsUsed;
    private Integer maxAttempts;
    private BigDecimal passThreshold;
    private BigDecimal bestScore;
    private boolean passed;
    private FinalExamSessionResponse activeSession;
}
