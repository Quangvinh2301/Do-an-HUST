package com.hust.ielts.dto.request;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class SessionEngagementRequest {

    @Min(0)
    private Integer totalDurationSec;

    @Min(0)
    private Integer focusedDurationSec;

    @DecimalMin("0.00")
    @DecimalMax("100.00")
    @Digits(integer = 3, fraction = 2)
    private BigDecimal focusScore;

    @Min(0)
    private Integer distractionCount;

    @JsonProperty("eFaceScore")
    @DecimalMin("0.0000")
    @DecimalMax("1.0000")
    @Digits(integer = 1, fraction = 4)
    private BigDecimal eFaceScore;

    private LocalDateTime endedAt;

    @Size(max = 2000)
    private List<Map<String, Object>> focusTimeline;

    @Size(max = 500)
    private List<@Valid AttentionEventInput> events;

    @JsonIgnore
    @AssertTrue(message = "focusedDurationSec must not exceed totalDurationSec")
    public boolean isFocusedDurationValid() {
        return totalDurationSec == null || focusedDurationSec == null || focusedDurationSec <= totalDurationSec;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    public static class AttentionEventInput {

        @NotBlank
        @Size(max = 50)
        private String eventType;

        private LocalDateTime occurredAt;

        @Positive
        private Integer durationSeconds;

        @DecimalMin("0.0000")
        @DecimalMax("1.0000")
        @Digits(integer = 1, fraction = 4)
        private BigDecimal confidence;
    }
}
