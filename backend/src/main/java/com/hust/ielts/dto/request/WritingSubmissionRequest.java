package com.hust.ielts.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class WritingSubmissionRequest {

    @NotBlank(message = "essay must not be blank")
    @Size(min = 20, max = 15000, message = "essay must be between 20 and 15000 characters")
    private String essay;

    @Min(value = 0, message = "timeSpentSeconds must be at least 0")
    private Integer timeSpentSeconds;
}
