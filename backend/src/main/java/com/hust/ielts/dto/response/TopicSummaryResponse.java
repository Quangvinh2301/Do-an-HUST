package com.hust.ielts.dto.response;

public record TopicSummaryResponse(
        String topic,
        long deckCount,
        long cardCount
) {
}
