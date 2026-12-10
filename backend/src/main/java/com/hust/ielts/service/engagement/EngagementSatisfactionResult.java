package com.hust.ielts.service.engagement;

import java.math.BigDecimal;

public record EngagementSatisfactionResult(
        BigDecimal sindex,
        String level,
        BigDecimal eface,
        BigDecimal etext,
        Integer stars,
        String sentimentLabel,
        String model,
        boolean fallbackUsed
) {
}
