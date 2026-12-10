package com.hust.ielts.dto.response;

import com.hust.ielts.enums.FlashcardQuizType;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record FlashcardQuizResultResponse(
        UUID deckId,
        int correctCount,
        int totalQuestions,
        BigDecimal scorePct,
        int passThreshold,
        boolean passed,
        boolean deckCompleted,
        BigDecimal courseProgressPercentage,
        List<QuestionOutcome> details
) {
    public record QuestionOutcome(
            UUID cardId,
            FlashcardQuizType questionType,
            String word,
            String phonetic,
            String backMeaning,
            boolean correct,
            String userAnswer,
            String correctAnswer
    ) {
    }
}
