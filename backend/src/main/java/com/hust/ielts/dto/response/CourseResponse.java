package com.hust.ielts.dto.response;

import com.hust.ielts.entity.Course;
import com.hust.ielts.enums.DifficultyLevel;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CourseResponse {
    private UUID id;
    private UUID teacherId;
    private String title;
    private String description;
    private DifficultyLevel difficultyLevel;
    private Integer estimatedDuration;
    private BigDecimal passThreshold;
    private Boolean active;
    private LocalDateTime publishedAt;
    private LocalDateTime createdAt;
    private String createdBy;
    private LocalDateTime updatedAt;
    private String updatedBy;
    private Long priceVnd;
    private Long originalPriceVnd;
    private Boolean featured;
    private String thumbnailUrl;

    public static CourseResponse from(Course course) {
        return new CourseResponse(
                course.getId(),
                course.getTeacher().getId(),
                course.getTitle(),
                course.getDescription(),
                course.getDifficultyLevel(),
                course.getEstimatedDuration(),
                course.getPassThreshold(),
                course.getActive(),
                course.getPublishedAt(),
                course.getCreatedAt(),
                course.getCreatedBy(),
                course.getUpdatedAt(),
                course.getUpdatedBy(),
                course.getPriceVnd() != null ? course.getPriceVnd() : 0L,
                course.getOriginalPriceVnd() != null ? course.getOriginalPriceVnd() : 0L,
                Boolean.TRUE.equals(course.getFeatured()),
                course.getThumbnailUrl()
        );
    }
}
