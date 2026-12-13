package com.hust.ielts.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record MyEngagementSummaryResponse(
        int totalSessions,
        long totalStudySeconds,
        BigDecimal avgFocusScore,
        BigDecimal avgSatisfactionIndex,
        long totalDistractions,
        List<SessionPoint> recentSessions
) {
    public record SessionPoint(
            UUID sessionId,
            BigDecimal focusScore,
            BigDecimal satisfactionIndex,
            Integer totalDurationSec,
            LocalDateTime startedAt
    ) {
    }
}
