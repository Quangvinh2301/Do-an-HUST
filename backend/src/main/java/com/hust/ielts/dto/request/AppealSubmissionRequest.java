package com.hust.ielts.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class AppealSubmissionRequest {

    @NotBlank(message = "Appeal reason is required")
    @Size(min = 10, max = 2000, message = "Appeal reason must be between 10 and 2000 characters")
    private String reason;
}
