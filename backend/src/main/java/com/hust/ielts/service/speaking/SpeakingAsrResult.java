package com.hust.ielts.service.speaking;

import java.util.Map;

public record SpeakingAsrResult(
        String transcript,
        Double durationSec,
        Integer wordCount,
        Double wordsPerMinute,
        Integer pauseCount,
        Double totalPauseSec,
        Double longestPauseSec,
        Map<String, Object> rawMeta
) {
}
