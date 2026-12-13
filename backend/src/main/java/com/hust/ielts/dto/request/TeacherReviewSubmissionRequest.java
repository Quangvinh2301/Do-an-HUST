package com.hust.ielts.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class TeacherReviewSubmissionRequest {

    @DecimalMin("0.0")
    @DecimalMax("9.0")
    private BigDecimal overrideScore;

    @NotBlank(message = "Review note is required")
    @Size(max = 3000)
    private String reviewNote;
}
