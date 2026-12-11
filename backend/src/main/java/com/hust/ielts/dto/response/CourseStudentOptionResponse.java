package com.hust.ielts.dto.response;

import java.math.BigDecimal;
import java.util.UUID;

public record CourseStudentOptionResponse(
        UUID userId,
        String fullName,
        String email,
        BigDecimal progressPercentage
) {
}
