package com.hust.ielts.dto.response;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.hust.ielts.entity.Enrollment;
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
public class EnrollmentResponse {
    private UUID id;
    private UUID userId;
    private UUID courseId;
    private BigDecimal progressPercentage;
    private BigDecimal finalExamScore;
    private Boolean passed;
    private LocalDateTime enrollmentDate;
    private LocalDateTime completionDate;

    @JsonIgnore
    private boolean created;

    public static EnrollmentResponse from(Enrollment enrollment, boolean created) {
        return new EnrollmentResponse(
                enrollment.getId(),
                enrollment.getUser().getId(),
                enrollment.getCourse().getId(),
                enrollment.getProgressPercentage(),
                enrollment.getFinalExamScore(),
                enrollment.getPassed(),
                enrollment.getEnrollmentDate(),
                enrollment.getCompletionDate(),
                created
        );
    }
}
