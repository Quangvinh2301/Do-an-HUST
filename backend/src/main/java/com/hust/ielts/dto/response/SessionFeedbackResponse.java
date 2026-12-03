package com.hust.ielts.dto.response;

import java.math.BigDecimal;
import java.util.UUID;

public record SessionFeedbackResponse(
        UUID sessionId,
        BigDecimal sindex,
        String level,
        BigDecimal eface,
        BigDecimal etext,
        Integer stars,
        String sentimentLabel,
        String model,
        boolean fallbackUsed,
        StudySessionResponse session
) {
}
