package com.hust.ielts.dto.response;

import com.hust.ielts.enums.DeckScope;
import com.hust.ielts.enums.DifficultyLevel;
import java.math.BigDecimal;
import java.util.UUID;

public record FlashcardDeckSummaryResponse(
        UUID id,
        String title,
        String description,
        String topic,
        DifficultyLevel difficultyLevel,
        DeckScope scope,
        UUID ownerId,
        String ownerName,
        UUID courseId,
        UUID sectionId,
        Integer passThreshold,
        boolean mandatory,
        boolean published,
        int ordering,
        long cardCount,
        long studiedCards,
        long masteredCards,
        boolean completed,
        BigDecimal bestScorePct
) {
}
