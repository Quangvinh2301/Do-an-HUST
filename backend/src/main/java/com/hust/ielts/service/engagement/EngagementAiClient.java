package com.hust.ielts.service.engagement;

import com.hust.ielts.config.EngagementAiConfig;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@Slf4j
@Component
public class EngagementAiClient {

    private static final double WEIGHT_FACE = 0.3;
    private static final double WEIGHT_STARS = 0.3;

    private final EngagementAiConfig config;
    private final JsonMapper jsonMapper;
    private final RestClient restClient;

    public EngagementAiClient(
            EngagementAiConfig config,
            JsonMapper jsonMapper,
            RestClient.Builder restClientBuilder) {
        this.config = config;
        this.jsonMapper = jsonMapper;
        this.restClient = restClientBuilder.build();
    }

    @Autowired
    public EngagementAiClient(EngagementAiConfig config, JsonMapper jsonMapper) {
        this(config, jsonMapper, RestClient.builder().requestFactory(createRequestFactory(config)));
    }

    private static SimpleClientHttpRequestFactory createRequestFactory(EngagementAiConfig config) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        int timeoutSec = config.getTimeoutSeconds() != null ? config.getTimeoutSeconds() : 15;
        factory.setReadTimeout(Duration.ofSeconds(timeoutSec));
        return factory;
    }

    /**
     * Calls FastAPI POST /v1/satisfaction; falls back to local Sindex calculation if AI service is unavailable.
     */
    public EngagementSatisfactionResult computeSatisfaction(
            UUID sessionId,
            Integer stars,
            String comment,
            BigDecimal eface,
            List<Map<String, Object>> expressionWindows) {

        Map<String, Object> payload = new LinkedHashMap<>();
        if (sessionId != null) {
            payload.put("session_id", sessionId.toString());
        }
        if (stars != null) {
            payload.put("stars", stars);
        }
        if (comment != null && !comment.isBlank()) {
            payload.put("comment", comment.trim());
        }
        if (eface != null) {
            payload.put("eface", eface);
        }
        if (expressionWindows != null && !expressionWindows.isEmpty()) {
            payload.put("expression_windows", expressionWindows);
        }

        String endpoint = normalizeBaseUrl(config.getUrl()) + "/v1/satisfaction";
        try {
            String requestJson = jsonMapper.writeValueAsString(payload);
            RestClient.RequestBodySpec req = restClient.post()
                    .uri(endpoint)
                    .contentType(MediaType.APPLICATION_JSON);
            if (config.getApiKey() != null && !config.getApiKey().isBlank()) {
                req = req.header("X-API-Key", config.getApiKey().trim());
            }
            String responseBody = req.body(requestJson)
                    .retrieve()
                    .body(String.class);

            return parseResponse(responseBody, stars);
        } catch (ResourceAccessException | RestClientResponseException | JacksonException | IllegalArgumentException ex) {
            log.warn("Engagement AI unavailable or returned invalid payload at {} ({}); computing local fallback Sindex",
                    endpoint, ex.getMessage());
            return computeLocalFallback(stars, eface, expressionWindows);
        }
    }

    EngagementSatisfactionResult parseResponse(String responseBody, Integer requestedStars) throws JacksonException {
        if (responseBody == null || responseBody.isBlank()) {
            throw new IllegalArgumentException("Empty response from engagement AI service");
        }
        JsonNode root = jsonMapper.readTree(responseBody);
        if (!root.hasNonNull("sindex") || !root.get("sindex").isNumber()) {
            throw new IllegalArgumentException("Missing numeric sindex in engagement AI response");
        }
        BigDecimal sindex = root.get("sindex").decimalValue().setScale(2, RoundingMode.HALF_UP);
        String level = root.path("level").asString("");
        if (level.isBlank()) {
            level = levelOf(sindex.doubleValue());
        }
        BigDecimal eface = readScaledDecimal(root, "eface", 4);
        BigDecimal etext = readScaledDecimal(root, "etext", 4);
        Integer stars = root.hasNonNull("stars") && root.get("stars").isInt()
                ? root.get("stars").intValue()
                : requestedStars;

        JsonNode sentimentNode = root.get("sentiment");
        String sentimentLabel = null;
        if (sentimentNode != null && !sentimentNode.isNull()) {
            String rawLabel = sentimentNode.path("label").asString("").trim();
            if (!rawLabel.isBlank()) {
                sentimentLabel = rawLabel;
            }
        }
        String model = root.path("model").asString("phobert");

        return new EngagementSatisfactionResult(
                sindex,
                level,
                eface,
                etext,
                stars,
                sentimentLabel,
                model,
                false
        );
    }

    private static EngagementSatisfactionResult computeLocalFallback(
            Integer stars,
            BigDecimal providedEface,
            List<Map<String, Object>> expressionWindows) {

        BigDecimal effectiveEface = providedEface != null ? providedEface : aggregateValence(expressionWindows);
        double weightedSum = 0.0;
        double totalWeight = 0.0;

        if (effectiveEface != null) {
            double clampedEface = clamp(effectiveEface.doubleValue(), 0.0, 1.0);
            effectiveEface = BigDecimal.valueOf(clampedEface).setScale(4, RoundingMode.HALF_UP);
            weightedSum += WEIGHT_FACE * clampedEface;
            totalWeight += WEIGHT_FACE;
        }
        if (stars != null) {
            double starScore = clamp(stars / 5.0, 0.0, 1.0);
            weightedSum += WEIGHT_STARS * starScore;
            totalWeight += WEIGHT_STARS;
        }

        double sindexValue = totalWeight > 0.0 ? (100.0 * weightedSum / totalWeight) : 50.0;
        BigDecimal sindex = BigDecimal.valueOf(sindexValue).setScale(2, RoundingMode.HALF_UP);

        return new EngagementSatisfactionResult(
                sindex,
                levelOf(sindexValue),
                effectiveEface,
                null,
                stars,
                null,
                "fallback-local",
                true
        );
    }

    private static BigDecimal aggregateValence(List<Map<String, Object>> windows) {
        if (windows == null || windows.isEmpty()) {
            return null;
        }
        double num = 0.0;
        double den = 0.0;
        for (Map<String, Object> w : windows) {
            if (w == null) {
                continue;
            }
            Double valence = toDouble(w.get("valence_mean"));
            if (valence == null) {
                continue;
            }
            Double frames = toDouble(w.get("frames"));
            Double ratio = toDouble(w.get("face_present_ratio"));
            double f = frames != null ? frames : 1.0;
            if (frames != null && f <= 0.0) {
                continue;
            }
            double r = ratio != null ? ratio : 1.0;
            if (r <= 0.0) {
                continue;
            }
            double n = Math.max(1.0, Math.round(f * r));
            num += valence * n;
            den += n;
        }
        if (den == 0.0) {
            return null;
        }
        return BigDecimal.valueOf(clamp(num / den, 0.0, 1.0)).setScale(4, RoundingMode.HALF_UP);
    }

    private static String levelOf(double sindex) {
        if (sindex >= 70.0) {
            return "SATISFIED";
        }
        if (sindex >= 40.0) {
            return "NEUTRAL";
        }
        return "UNSATISFIED";
    }

    private static BigDecimal readScaledDecimal(JsonNode root, String field, int scale) {
        if (root != null && root.hasNonNull(field) && root.get(field).isNumber()) {
            return root.get(field).decimalValue().setScale(scale, RoundingMode.HALF_UP);
        }
        return null;
    }

    private static Double toDouble(Object value) {
        if (value instanceof Number num) {
            return num.doubleValue();
        }
        if (value instanceof String str && !str.isBlank()) {
            try {
                return Double.parseDouble(str.trim());
            } catch (NumberFormatException ignored) {
                return null;
            }
        }
        return null;
    }

    private static double clamp(double value, double min, double max) {
        return Math.max(min, Math.min(max, value));
    }

    private static String normalizeBaseUrl(String raw) {
        String base = (raw == null || raw.isBlank()) ? "http://127.0.0.1:8001" : raw.trim();
        return base.endsWith("/") ? base.substring(0, base.length() - 1) : base;
    }
}
