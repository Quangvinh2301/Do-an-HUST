package com.hust.ielts.dto.request;

import com.hust.ielts.enums.DifficultyLevel;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class UpdateCourseRequest {

    @NotBlank(message = "Course title is required")
    @Size(max = 255)
    private String title;

    @Size(max = 5000)
    private String description;

    private DifficultyLevel difficultyLevel;

    @Min(1)
    private Integer estimatedDuration;

    @DecimalMin("0.0")
    @DecimalMax("9.0")
    private BigDecimal passThreshold;

    private Boolean active;

    @Min(0)
    private Long priceVnd;

    @Min(0)
    private Long originalPriceVnd;

    private Boolean featured;
}
