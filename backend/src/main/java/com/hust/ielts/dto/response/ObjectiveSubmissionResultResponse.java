package com.hust.ielts.dto.response;

import com.hust.ielts.enums.GradingMethod;
import com.hust.ielts.enums.QuestionType;
import com.hust.ielts.enums.SubmissionStatus;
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
public class ObjectiveSubmissionResultResponse {
    private UUID submissionId;
    private UUID exerciseId;
    private int attemptNumber;
    private BigDecimal score;
    private BigDecimal maxScore;
    private BigDecimal percentage;
    private int correctCount;
    private int totalQuestions;
    private BigDecimal bandScore;
    private Boolean passed;
    private GradingMethod gradingMethod;
    private SubmissionStatus status;
    private LocalDateTime submittedAt;
    private List<QuestionTypeStat> statsByQuestionType;
    private List<IncorrectQuestionItem> incorrectQuestions;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QuestionTypeStat {
        private QuestionType questionType;
        private int correctCount;
        private int totalCount;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class IncorrectQuestionItem {
        private UUID questionId;
        private String questionText;
        private String learnerAnswer;
        private String correctAnswer;
        private String explanation;
    }
}
