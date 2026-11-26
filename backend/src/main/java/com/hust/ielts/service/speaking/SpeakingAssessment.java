package com.hust.ielts.service.speaking;

import com.hust.ielts.service.grading.SpeakingGradingResult;

public record SpeakingAssessment(
        SpeakingAsrResult asr,
        SpeakingGradingResult grading
) {
}
