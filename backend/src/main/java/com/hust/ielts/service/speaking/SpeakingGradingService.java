package com.hust.ielts.service.speaking;

import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.service.grading.SpeakingGrader;
import com.hust.ielts.service.grading.SpeakingGradingResult;
import java.nio.file.Path;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class SpeakingGradingService {

    private final SpeakingAsrClient asrClient;
    private final SpeakingGrader grader;

    @Value("${app.speaking.min-transcript-words:10}")
    private int minTranscriptWords;

    public SpeakingAssessment assess(Path audio, String originalFilename, String question) {
        return assess(audio, originalFilename, question, null, null);
    }

    public SpeakingAssessment assess(
            Path audio,
            String originalFilename,
            String question,
            String clientTranscript,
            Integer durationHintSec) {
        SpeakingAsrResult asr = asrClient.transcribe(audio, originalFilename, clientTranscript, durationHintSec);
        int words = countWords(asr.transcript());
        if (words < minTranscriptWords) {
            log.warn("Transcript has {} words, below minimum {}", words, minTranscriptWords);
            throw new BadRequestException("TRANSCRIPT_TOO_SHORT",
                    "Bài nói quá ngắn (" + words + " từ; cần tối thiểu " + minTranscriptWords + " từ để AI chấm chuẩn IELTS).");
        }
        SpeakingGradingResult grading = grader.grade(question, asr);
        return new SpeakingAssessment(asr, grading);
    }

    private static int countWords(String text) {
        if (text == null || text.isBlank()) {
            return 0;
        }
        return text.trim().split("\\s+").length;
    }
}
