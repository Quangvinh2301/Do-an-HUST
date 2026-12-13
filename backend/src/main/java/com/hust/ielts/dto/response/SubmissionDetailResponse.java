package com.hust.ielts.dto.response;

import com.hust.ielts.enums.AppealStatus;
import com.hust.ielts.enums.ExerciseType;
import com.hust.ielts.enums.GradingMethod;
import com.hust.ielts.enums.QuestionType;
import com.hust.ielts.enums.SkillType;
import com.hust.ielts.enums.SubmissionStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SubmissionDetailResponse {
    private UUID id;
    private UUID userId;
    private UUID exerciseId;
    private String exerciseTitle;
    private ExerciseType exerciseType;
    private SkillType skillType;
    private int attemptNumber;
    private BigDecimal score;
    private BigDecimal maxScore;
    private BigDecimal aiScore;
    private String aiFeedback;
    private GradingMethod gradingMethod;
    private SubmissionStatus status;
    private Integer timeSpentSeconds;
    private LocalDateTime submittedAt;
    private LocalDateTime gradedAt;
    private AppealStatus appealStatus;
    private String appealReason;
    private LocalDateTime appealedAt;
    private BigDecimal teacherOverrideScore;
    private String teacherReviewNote;
    private String reviewedBy;
    private LocalDateTime reviewedAt;
    private List<AnswerDetail> answers;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AnswerDetail {
        private UUID questionId;
        private String questionText;
        private QuestionType questionType;
        private String answerText;
        private List<UUID> selectedOptions;
        private List<String> selectedOptionTexts;
        private String mediaUrl;
        private Boolean correct;
        private BigDecimal pointsEarned;
        private BigDecimal aiPoints;
        private String aiFeedback;
        private Map<String, Object> aiEvaluationMeta;
        private String explanation;
        private List<String> correctOptionTexts;
    }
}
