package com.hust.ielts.dto.response;

import com.hust.ielts.enums.QuestionType;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record MyLearningAnalyticsResponse(
        int currentStreakDays,
        int longestStreakDays,
        int totalActiveDays,
        List<DayActivity> last7Days,
        List<QuestionTypeStat> questionTypeStats
) {
    public record DayActivity(
            LocalDate date,
            boolean active
    ) {
    }

    public record QuestionTypeStat(
            QuestionType questionType,
            long totalAnswered,
            long correctCount,
            BigDecimal accuracyPct
    ) {
    }
}
