package com.hust.ielts.dto.response;

import com.hust.ielts.enums.ExerciseType;
import com.hust.ielts.enums.QuestionType;
import com.hust.ielts.enums.SkillType;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record ExerciseManageResponse(
        UUID id,
        UUID courseId,
        UUID lessonId,
        String title,
        String instruction,
        ExerciseType exerciseType,
        SkillType skillType,
        String audioUrl,
        Integer timeLimit,
        Integer maxAttempts,
        BigDecimal passingScore,
        Boolean mandatory,
        Integer ordering,
        List<GroupDetail> questionGroups,
        List<QuestionDetail> ungroupedQuestions
) {
    public record GroupDetail(
            UUID id,
            String groupTitle,
            String groupInstruction,
            String passageReference,
            String imageUrl,
            QuestionType questionType,
            Integer ordering,
            List<QuestionDetail> questions
    ) {
    }

    public record QuestionDetail(
            UUID id,
            String questionText,
            QuestionType questionType,
            String imageUrl,
            String audioUrl,
            String explanation,
            BigDecimal points,
            Integer ordering,
            List<OptionDetail> options
    ) {
    }

    public record OptionDetail(
            UUID id,
            String optionText,
            Boolean correct,
            BigDecimal point,
            String explanation,
            Integer ordering
    ) {
    }
}
