package com.hust.ielts.dto.response;

import com.hust.ielts.enums.DifficultyLevel;
import com.hust.ielts.enums.LessonProgressStatus;
import com.hust.ielts.enums.LessonType;
import com.hust.ielts.enums.SkillType;
import java.math.BigDecimal;
import java.time.LocalDateTime;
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
public class CourseDetailResponse {
    private UUID id;
    private UUID teacherId;
    private String teacherName;
    private String title;
    private String description;
    private DifficultyLevel difficultyLevel;
    private Integer estimatedDuration;
    private BigDecimal passThreshold;
    private Boolean active;
    private LocalDateTime publishedAt;
    private boolean enrolled;
    private EnrollmentResponse enrollment;
    private long completedFlashcardDecks;
    private long totalFlashcardDecks;
    private List<SectionWithLessonsResponse> sections;
    private Long priceVnd;
    private Long originalPriceVnd;
    private Boolean featured;
    private String thumbnailUrl;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SectionWithLessonsResponse {
        private UUID id;
        private SkillType skillType;
        private String title;
        private String description;
        private Integer ordering;
        private List<LessonProgressItem> lessons;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LessonProgressItem {
        private UUID id;
        private String title;
        private LessonType lessonType;
        private String videoUrl;
        private Integer videoDuration;
        private String documentUrl;
        private Integer ordering;
        private LessonProgressStatus progressStatus;
    }
}
