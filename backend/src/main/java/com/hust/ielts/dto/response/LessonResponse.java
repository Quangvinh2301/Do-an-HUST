package com.hust.ielts.dto.response;

import com.hust.ielts.entity.Lesson;
import com.hust.ielts.enums.LessonType;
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
public class LessonResponse {
    private UUID id;
    private UUID sectionId;
    private String title;
    private LessonType lessonType;
    private String videoUrl;
    private Integer videoDuration;
    private String documentUrl;
    private Integer ordering;
    private LocalDateTime createdAt;
    private String createdBy;
    private LocalDateTime updatedAt;
    private String updatedBy;

    public static LessonResponse from(Lesson lesson) {
        return new LessonResponse(
                lesson.getId(),
                lesson.getSection().getId(),
                lesson.getTitle(),
                lesson.getLessonType(),
                lesson.getVideoUrl(),
                lesson.getVideoDuration(),
                lesson.getDocumentUrl(),
                lesson.getOrdering(),
                lesson.getCreatedAt(),
                lesson.getCreatedBy(),
                lesson.getUpdatedAt(),
                lesson.getUpdatedBy()
        );
    }
}
