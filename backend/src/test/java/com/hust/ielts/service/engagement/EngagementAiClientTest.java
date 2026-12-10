package com.hust.ielts.service.engagement;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import com.hust.ielts.config.EngagementAiConfig;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.json.JsonMapper;

class EngagementAiClientTest {

    private final JsonMapper jsonMapper = JsonMapper.builder().build();

    @Test
    void callsFastApiSatisfactionAndParsesResponse() {
        EngagementAiConfig config = new EngagementAiConfig();
        config.setUrl("http://127.0.0.1:8001");
        config.setApiKey("test-key-123");

        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("http://127.0.0.1:8001/v1/satisfaction"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("X-API-Key", "test-key-123"))
                .andRespond(withSuccess("""
                        {
                          "session_id": "11111111-1111-1111-1111-111111111111",
                          "sindex": 84.5,
                          "level": "SATISFIED",
                          "eface": 0.72,
                          "etext": 0.91,
                          "stars": 5,
                          "sentiment": {
                            "label": "positive",
                            "probs": {"negative": 0.02, "neutral": 0.14, "positive": 0.84},
                            "etext": 0.91
                          },
                          "model": "phobert-onnx",
                          "latency_ms": 14.2
                        }
                        """, MediaType.APPLICATION_JSON));

        EngagementAiClient client = new EngagementAiClient(config, jsonMapper, builder);
        UUID sessionId = UUID.fromString("11111111-1111-1111-1111-111111111111");

        EngagementSatisfactionResult result = client.computeSatisfaction(
                sessionId, 5, "Bài giảng rất dễ hiểu", new BigDecimal("0.7200"), List.of());

        server.verify();
        assertFalse(result.fallbackUsed());
        assertEquals(new BigDecimal("84.50"), result.sindex());
        assertEquals("SATISFIED", result.level());
        assertEquals(new BigDecimal("0.7200"), result.eface());
        assertEquals(new BigDecimal("0.9100"), result.etext());
        assertEquals(5, result.stars());
        assertEquals("positive", result.sentimentLabel());
        assertEquals("phobert-onnx", result.model());
    }

    @Test
    void fallsBackToLocalWeightedSindexWhenAiUnavailable() {
        EngagementAiConfig config = new EngagementAiConfig();
        config.setUrl("http://127.0.0.1:8001");

        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("http://127.0.0.1:8001/v1/satisfaction"))
                .andRespond(withServerError());

        EngagementAiClient client = new EngagementAiClient(config, jsonMapper, builder);
        List<Map<String, Object>> windows = List.of(
                Map.of("valence_mean", 0.6, "frames", 50, "face_present_ratio", 1.0)
        );

        EngagementSatisfactionResult result = client.computeSatisfaction(
                UUID.randomUUID(), 4, "Bình thường", null, windows);

        server.verify();
        assertTrue(result.fallbackUsed());
        assertEquals("fallback-local", result.model());
        // eface=0.6 (weight 0.3), stars=4/5=0.8 (weight 0.3) -> avg 0.7 -> 70.00
        assertEquals(new BigDecimal("70.00"), result.sindex());
        assertEquals("SATISFIED", result.level());
        assertEquals(new BigDecimal("0.6000"), result.eface());
        assertNull(result.etext());
        assertNull(result.sentimentLabel());
    }
}
