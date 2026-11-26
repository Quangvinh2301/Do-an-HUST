package com.hust.ielts.dto;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import com.hust.ielts.dto.request.AiAnalyticsPayload;
import java.math.BigDecimal;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class AiAnalyticsPayloadTest {

    @Test
    void deserializesSnakeCaseJsonWithDetectedAspects() {
        String json = """
                {
                  "session_id": "33333333-3333-3333-3333-333333333333",
                  "e_face_score": 0.8732,
                  "sentiment_label": "POSITIVE",
                  "satisfaction_index": 0.9125,
                  "detected_aspects": [
                    {"aspect": "Nội dung", "sentiment": "POSITIVE", "score": 0.93},
                    {"aspect": "Giải thích", "sentiment": "NEUTRAL", "score": 0.61}
                  ]
                }
                """;

        JsonMapper mapper = JsonMapper.builder().build();
        AiAnalyticsPayload payload = mapper.readValue(json, AiAnalyticsPayload.class);

        assertEquals(UUID.fromString("33333333-3333-3333-3333-333333333333"), payload.getSessionId());
        assertEquals(new BigDecimal("0.8732"), payload.getEFaceScore());
        assertEquals("POSITIVE", payload.getSentimentLabel());
        assertEquals(new BigDecimal("0.9125"), payload.getSatisfactionIndex());
        assertNotNull(payload.getDetectedAspects());
        assertEquals(2, payload.getDetectedAspects().size());
        assertEquals("Nội dung", payload.getDetectedAspects().get(0).get("aspect"));
        assertEquals("Giải thích", payload.getDetectedAspects().get(1).get("aspect"));
    }
}
