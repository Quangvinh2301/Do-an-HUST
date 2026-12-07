package com.hust.ielts.dto.response;

import java.util.List;

public record FlashcardDeckDetailResponse(
        FlashcardDeckSummaryResponse deck,
        List<FlashcardItemResponse> cards
) {
}
