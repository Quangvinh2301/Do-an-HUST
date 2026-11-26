package com.hust.ielts.dto.response;

import com.hust.ielts.entity.LessonProgress;
import com.hust.ielts.enums.LessonProgressStatus;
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
public class LessonProgressResponse {
    private UUID id;
    private UUID lessonId;
    private LessonProgressStatus status;
    private Integer watchedSeconds;
    private Integer lastPositionSeconds;
    private LocalDateTime completedAt;
    private BigDecimal courseProgressPercentage;

    public static LessonProgressResponse from(LessonProgress progress, BigDecimal courseProgressPercentage) {
        return new LessonProgressResponse(
                progress.getId(),
                progress.getLesson().getId(),
                progress.getStatus(),
                progress.getWatchedSeconds(),
                progress.getLastPositionSeconds(),
                progress.getCompletedAt(),
                courseProgressPercentage
        );
    }
}
