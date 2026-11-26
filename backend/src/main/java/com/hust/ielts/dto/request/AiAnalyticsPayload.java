package com.hust.ielts.dto.request;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class AiAnalyticsPayload {

    @NotNull(message = "session_id must not be null")
    @JsonProperty("session_id")
    private UUID sessionId;

    @JsonProperty("user_id")
    private UUID userId;

    @DecimalMin(value = "0.0000", message = "e_face_score must be at least 0.0000")
    @DecimalMax(value = "1.0000", message = "e_face_score must be at most 1.0000")
    @Digits(integer = 1, fraction = 4, message = "e_face_score must have at most 1 integer digit and 4 decimal places")
    @JsonProperty("e_face_score")
    private BigDecimal eFaceScore;

    @Size(min = 1, max = 50, message = "sentiment_label must be between 1 and 50 characters")
    @Pattern(regexp = ".*\\S.*", message = "sentiment_label must not be blank")
    @JsonProperty("sentiment_label")
    private String sentimentLabel;

    @DecimalMin(value = "0.0000", message = "satisfaction_index must be at least 0.0000")
    @DecimalMax(value = "1.0000", message = "satisfaction_index must be at most 1.0000")
    @Digits(integer = 1, fraction = 4, message = "satisfaction_index must have at most 1 integer digit and 4 decimal places")
    @JsonProperty("satisfaction_index")
    private BigDecimal satisfactionIndex;

    @Size(max = 100, message = "detected_aspects must contain at most 100 items")
    @JsonProperty("detected_aspects")
    private List<
            @NotNull(message = "detected_aspects item must not be null")
            @NotEmpty(message = "detected_aspects item must not be empty")
            Map<@NotBlank(message = "aspect key must not be blank") String, Object>> detectedAspects;

    @DecimalMin(value = "0.00", message = "focus_score must be at least 0.00")
    @DecimalMax(value = "100.00", message = "focus_score must be at most 100.00")
    @Digits(integer = 3, fraction = 2, message = "focus_score must have at most 3 integer digits and 2 decimal places")
    @JsonProperty("focus_score")
    private BigDecimal focusScore;

    @Min(value = 0, message = "distraction_count must be at least 0")
    @JsonProperty("distraction_count")
    private Integer distractionCount;

    @Min(value = 0, message = "total_duration_sec must be at least 0")
    @JsonProperty("total_duration_sec")
    private Integer totalDurationSec;

    @Min(value = 0, message = "focused_duration_sec must be at least 0")
    @JsonProperty("focused_duration_sec")
    private Integer focusedDurationSec;

    @JsonProperty("ended_at")
    private LocalDateTime endedAt;

    @JsonIgnore
    @AssertTrue(message = "focused_duration_sec must not exceed total_duration_sec")
    public boolean isFocusedDurationValid() {
        return totalDurationSec == null || focusedDurationSec == null || focusedDurationSec <= totalDurationSec;
    }
}
