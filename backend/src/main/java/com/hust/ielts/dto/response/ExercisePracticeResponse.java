package com.hust.ielts.dto.response;

import com.hust.ielts.enums.ExerciseType;
import com.hust.ielts.enums.QuestionType;
import com.hust.ielts.enums.SkillType;
import java.math.BigDecimal;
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
public class ExercisePracticeResponse {
    private UUID id;
    private UUID courseId;
    private UUID lessonId;
    private String title;
    private String instruction;
    private ExerciseType exerciseType;
    private SkillType skillType;
    private String audioUrl;
    private Integer timeLimit;
    private Integer maxAttempts;
    private BigDecimal passingScore;
    private List<QuestionGroupPractice> questionGroups;
    private List<QuestionPractice> ungroupedQuestions;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QuestionGroupPractice {
        private UUID id;
        private String groupTitle;
        private String groupInstruction;
        private String passageReference;
        private String imageUrl;
        private QuestionType questionType;
        private Integer ordering;
        private List<QuestionPractice> questions;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QuestionPractice {
        private UUID id;
        private String questionText;
        private QuestionType questionType;
        private String imageUrl;
        private String audioUrl;
        private BigDecimal points;
        private Integer ordering;
        private List<QuestionOptionPractice> options;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QuestionOptionPractice {
        private UUID id;
        private String optionText;
        private Integer ordering;
    }
}
