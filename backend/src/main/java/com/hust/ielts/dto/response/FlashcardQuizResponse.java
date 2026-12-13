package com.hust.ielts.dto.response;

import com.hust.ielts.enums.FlashcardQuizType;
import java.util.List;
import java.util.UUID;

public record FlashcardQuizResponse(
        UUID deckId,
        String deckTitle,
        int passThreshold,
        String quizToken,
        List<QuizQuestionItem> questions
) {
    public record QuizQuestionItem(
            UUID cardId,
            FlashcardQuizType questionType,
            String prompt,
            String maskedSentence,
            String vietnameseHint,
            String posHint,
            String phoneticHint,
            List<QuizOptionItem> options
    ) {
    }

    public record QuizOptionItem(
            String optionKey,
            String label,
            String speakWord
    ) {
    }
}
