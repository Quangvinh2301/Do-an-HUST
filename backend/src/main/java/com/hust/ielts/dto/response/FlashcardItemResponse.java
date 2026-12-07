package com.hust.ielts.dto.response;

import com.hust.ielts.enums.FlashcardMastery;
import java.util.UUID;

public record FlashcardItemResponse(
        UUID id,
        UUID deckId,
        String frontText,
        String phonetic,
        String partOfSpeech,
        String backMeaning,
        String exampleSentence,
        int ordering,
        FlashcardMastery masteryStatus,
        int boxLevel,
        int reviewCount
) {
}
