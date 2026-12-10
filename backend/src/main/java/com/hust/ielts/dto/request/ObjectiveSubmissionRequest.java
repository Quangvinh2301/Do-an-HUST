package com.hust.ielts.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.util.Map;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class ObjectiveSubmissionRequest {

    @NotNull(message = "answers must not be null")
    private Map<String, Object> answers;

    @Min(value = 0, message = "timeSpentSeconds must be at least 0")
    private Integer timeSpentSeconds;
}
