package com.hust.ielts.service.grading;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hust.ielts.exception.AiGradingException;
import com.hust.ielts.service.llm.LlmClient;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class WritingEssayGraderTest {

    private final LlmClient llmClient = mock(LlmClient.class);
    private final WritingEssayGrader grader = new WritingEssayGrader(llmClient, JsonMapper.builder().build());

    @Test
    void gradesValidFencedJsonAndAddsUnderLengthWarning() {
        String fencedJson = """
                ```json
                {
                  "overall_band": 7.0,
                  "criteria": [
                    {"criterion_id": "CRIT_W_TR", "band": 6.5, "feedback": "Khá tốt", "evidence": []},
                    {"criterion_id": "CRIT_W_CC", "band": 6.5, "feedback": "Mạch lạc", "evidence": []},
                    {"criterion_id": "CRIT_W_LR", "band": 7.0, "feedback": "Từ vựng tốt", "evidence": []},
                    {"criterion_id": "CRIT_W_GRA", "band": 6.5, "feedback": "Ngữ pháp ổn", "evidence": []}
                  ],
                  "summary": "Bài viết rõ ý.",
                  "improvements": ["Mở rộng ví dụ"]
                }
                ```
                """;
        when(llmClient.chat(anyString(), anyString())).thenReturn(fencedJson);

        WritingGradingResult result = grader.grade("Discuss both views", "Short essay with fewer words.");

        // (6.5 + 6.5 + 7.0 + 6.5) / 4 = 6.625 -> rounds to 6.5
        assertEquals(new BigDecimal("6.5"), result.getOverallBand());
        assertEquals(4, result.getCriteria().size());
        assertTrue(result.getSummary().contains("250 từ"));
        assertEquals(1, result.getImprovements().size());
    }

    @Test
    void retriesOnceOnMalformedJsonAndSucceeds() {
        String validJson = """
                {
                  "overall_band": 7.0,
                  "criteria": [
                    {"criterion_id": "CRIT_W_TR", "band": 7.0, "feedback": "Tốt", "evidence": []},
                    {"criterion_id": "CRIT_W_CC", "band": 7.0, "feedback": "Tốt", "evidence": []},
                    {"criterion_id": "CRIT_W_LR", "band": 7.0, "feedback": "Tốt", "evidence": []},
                    {"criterion_id": "CRIT_W_GRA", "band": 7.0, "feedback": "Tốt", "evidence": []}
                  ],
                  "summary": "Đạt yêu cầu.",
                  "improvements": ["Duy trì phong độ"]
                }
                """;
        when(llmClient.chat(anyString(), anyString()))
                .thenReturn("not-json")
                .thenReturn(validJson);

        String longEssay = ("word ").repeat(260);
        WritingGradingResult result = grader.grade("Prompt", longEssay);

        assertEquals(new BigDecimal("7.0"), result.getOverallBand());
        assertEquals("Đạt yêu cầu.", result.getSummary());
        verify(llmClient, times(2)).chat(anyString(), anyString());
    }

    @Test
    void throwsAiGradingExceptionWhenRetryStillInvalid() {
        when(llmClient.chat(anyString(), anyString())).thenReturn("{invalid");
        assertThrows(AiGradingException.class, () -> grader.grade("Prompt", "Essay body"));
        verify(llmClient, times(2)).chat(anyString(), anyString());
    }
}
