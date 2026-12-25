package com.hust.ielts.dto.request;

import com.hust.ielts.enums.LessonType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class CreateLessonRequest {

    @NotBlank(message = "title must not be blank")
    @Size(max = 255, message = "title must be at most 255 characters")
    private String title;

    @NotNull(message = "lessonType must not be null")
    private LessonType lessonType;

    @Size(max = 500, message = "videoUrl must be at most 500 characters")
    @Pattern(regexp = "^(https?://\\S+|/api/v1/media/\\S+)$", message = "videoUrl must be a valid URL")
    private String videoUrl;

    @Positive(message = "videoDuration must be greater than 0")
    private Integer videoDuration;

    @Size(max = 500, message = "documentUrl must be at most 500 characters")
    @Pattern(regexp = "^(https?://\\S+|/api/v1/media/\\S+)$", message = "documentUrl must be a valid URL")
    private String documentUrl;

    @NotNull(message = "ordering must not be null")
    @Min(value = 0, message = "ordering must be at least 0")
    private Integer ordering = 0;
}
