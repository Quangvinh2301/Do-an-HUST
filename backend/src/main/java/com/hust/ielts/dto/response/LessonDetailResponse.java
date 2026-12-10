package com.hust.ielts.dto.response;

import com.hust.ielts.enums.LessonType;
import java.util.List;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LessonDetailResponse {
    private UUID id;
    private UUID sectionId;
    private UUID courseId;
    private String title;
    private LessonType lessonType;
    private String videoUrl;
    private Integer videoDuration;
    private String documentUrl;
    private Integer ordering;
    private LessonProgressResponse progress;
    private List<ExerciseSummaryResponse> exercises;
}
