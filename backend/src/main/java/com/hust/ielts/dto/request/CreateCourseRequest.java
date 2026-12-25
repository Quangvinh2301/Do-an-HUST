package com.hust.ielts.dto.request;

import com.hust.ielts.enums.DifficultyLevel;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class CreateCourseRequest {

    @NotNull(message = "teacherId must not be null")
    private UUID teacherId;

    @NotBlank(message = "title must not be blank")
    @Size(max = 255, message = "title must be at most 255 characters")
    private String title;

    @Size(max = 5000, message = "description must be at most 5000 characters")
    private String description;

    private DifficultyLevel difficultyLevel;

    @Positive(message = "estimatedDuration must be greater than 0")
    @Max(value = 100000, message = "estimatedDuration must be at most 100000")
    private Integer estimatedDuration;

    @DecimalMin(value = "0.00", message = "passThreshold must be at least 0.00")
    @DecimalMax(value = "100.00", message = "passThreshold must be at most 100.00")
    @Digits(integer = 3, fraction = 2, message = "passThreshold must have at most 3 integer digits and 2 decimal places")
    private BigDecimal passThreshold;

    @jakarta.validation.constraints.Min(value = 0, message = "priceVnd must be >= 0")
    private Long priceVnd;

    @jakarta.validation.constraints.Min(value = 0, message = "originalPriceVnd must be >= 0")
    private Long originalPriceVnd;

    private Boolean featured;
}
