package com.hust.ielts.service.grading;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hust.ielts.exception.AiGradingException;
import com.hust.ielts.service.llm.LlmClient;
import com.hust.ielts.service.speaking.SpeakingAsrResult;
import java.math.BigDecimal;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import tools.jackson.databind.json.JsonMapper;

class SpeakingGraderTest {

    private final LlmClient llmClient = mock(LlmClient.class);
    private final SpeakingGrader grader = new SpeakingGrader(llmClient, JsonMapper.builder().build());

    @Test
    void gradesSpeakingTranscriptIntoHalfBandAverage() {
        String json = """
                {
                  "overall_band": 6.5,
                  "criteria": [
                    {"criterion_id": "CRIT_S_FC", "band": 6.5, "feedback": "Trôi chảy", "evidence": []},
                    {"criterion_id": "CRIT_S_LR", "band": 7.0, "feedback": "Từ vựng khá", "evidence": []},
                    {"criterion_id": "CRIT_S_GRA", "band": 6.5, "feedback": "Câu phức tốt", "evidence": []},
                    {"criterion_id": "CRIT_S_P", "band": 7.0, "feedback": "Phát âm rõ", "evidence": []}
                  ],
                  "summary": "Bài nói tự nhiên.",
                  "improvements": ["Mở rộng câu trả lời"]
                }
                """;
        when(llmClient.chat(anyString(), anyString())).thenReturn(json);

        SpeakingGradingResult result = grader.grade("Describe your hometown", "My hometown is very peaceful...");

        // (6.5 + 7.0 + 6.5 + 7.0) / 4 = 6.75 -> 7.0
        assertEquals(new BigDecimal("7.0"), result.getOverallBand());
        assertEquals(4, result.getCriteria().size());
        assertEquals("Bài nói tự nhiên.", result.getSummary());
    }

    @Test
    void throwsWhenRequiredCriterionMissing() {
        String missingCritJson = """
                {
                  "criteria": [
                    {"criterion_id": "CRIT_S_FC", "band": 6.5, "feedback": "OK", "evidence": []}
                  ],
                  "summary": "Thiếu tiêu chí"
                }
                """;
        when(llmClient.chat(anyString(), anyString())).thenReturn(missingCritJson);

        assertThrows(AiGradingException.class, () -> grader.grade("Q", "Transcript"));
    }

    @Test
    void includesSpeechMetricsAndTranscriptTagsInPrompt() {
        String validJson = """
                {
                  "overall_band": 6.5,
                  "criteria": [
                    {"criterion_id": "CRIT_S_FC", "band": 6.5, "feedback": "OK", "evidence": []},
                    {"criterion_id": "CRIT_S_LR", "band": 6.5, "feedback": "OK", "evidence": []},
                    {"criterion_id": "CRIT_S_GRA", "band": 6.5, "feedback": "OK", "evidence": []},
                    {"criterion_id": "CRIT_S_P", "band": 6.5, "feedback": "OK", "evidence": []}
                  ],
                  "summary": "Ổn.",
                  "improvements": ["Luyện thêm"]
                }
                """;
        when(llmClient.chat(anyString(), anyString())).thenReturn(validJson);

        SpeakingAsrResult asr = new SpeakingAsrResult(
                "My hometown is peaceful.", 22.5, 45, 120.0, 2, 1.5, 0.9, Map.of());
        grader.grade("Describe your hometown", asr);

        ArgumentCaptor<String> userPromptCaptor = ArgumentCaptor.forClass(String.class);
        verify(llmClient).chat(anyString(), userPromptCaptor.capture());
        String sentPrompt = userPromptCaptor.getValue();
        assertTrue(sentPrompt.contains("speech_rate_wpm: 120.0"));
        assertTrue(sentPrompt.contains("longest_pause_sec: 0.9"));
        assertTrue(sentPrompt.contains("<transcript>"));
        assertTrue(sentPrompt.contains("My hometown is peaceful."));
    }
}
