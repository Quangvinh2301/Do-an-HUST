package com.hust.ielts.dto.request;

import com.hust.ielts.enums.LessonProgressStatus;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class UpdateLessonProgressRequest {

    @NotNull(message = "status must not be null")
    private LessonProgressStatus status;

    @NotNull(message = "watchedSeconds must not be null")
    @Min(value = 0, message = "watchedSeconds must be at least 0")
    private Integer watchedSeconds = 0;

    @NotNull(message = "lastPositionSeconds must not be null")
    @Min(value = 0, message = "lastPositionSeconds must be at least 0")
    private Integer lastPositionSeconds = 0;
}
