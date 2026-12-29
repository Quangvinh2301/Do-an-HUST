package com.hust.ielts.service.grading;

import com.hust.ielts.exception.AiGradingException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import lombok.AllArgsConstructor;
import lombok.Getter;
import tools.jackson.core.JacksonException;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

public final class AiGraderSupport {

    private static final Pattern CODE_BLOCK_PATTERN = Pattern.compile("```(?:json)?\\s*([\\s\\S]*?)\\s*```");
    private static final Pattern THINK_BLOCK_PATTERN = Pattern.compile("<think>[\\s\\S]*?</think>", Pattern.CASE_INSENSITIVE);
    private static final BigDecimal TWO = BigDecimal.valueOf(2);
    private static final BigDecimal NINE = BigDecimal.valueOf(9);
    private static final int MAX_IMPROVEMENTS = 5;

    private AiGraderSupport() {
    }

    static JsonNode parseJsonLenient(JsonMapper mapper, String raw) {
        if (raw == null || raw.isBlank()) {
            throw new AiGradingException("AI_EMPTY_OUTPUT", "LLM returned empty grading output");
        }
        String candidate = THINK_BLOCK_PATTERN.matcher(raw).replaceAll("").trim();
        Matcher matcher = CODE_BLOCK_PATTERN.matcher(candidate);
        if (matcher.find()) {
            candidate = matcher.group(1).trim();
        }
        try {
            return mapper.readTree(candidate);
        } catch (JacksonException ex) {
            int start = candidate.indexOf('{');
            int end = candidate.lastIndexOf('}');
            if (start >= 0 && end > start) {
                try {
                    return mapper.readTree(candidate.substring(start, end + 1));
                } catch (JacksonException ignored) {
                    // fall through to throw original error
                }
            }
            throw new AiGradingException("AI_INVALID_JSON", "LLM output is not valid JSON", ex);
        }
    }

    static Map<String, Object> toMap(JsonMapper mapper, JsonNode node) {
        return mapper.convertValue(node, new TypeReference<>() {
        });
    }

    static BigDecimal roundToHalfBand(BigDecimal value) {
        if (value == null) {
            return BigDecimal.ZERO.setScale(1, RoundingMode.HALF_UP);
        }
        BigDecimal clamped = value.max(BigDecimal.ZERO).min(NINE);
        BigDecimal doubled = clamped.multiply(TWO).setScale(0, RoundingMode.HALF_UP);
        return doubled.divide(TWO, 1, RoundingMode.HALF_UP);
    }

    static List<CriterionFeedback> parseCriteria(
            JsonNode root,
            List<String> requiredCriteria,
            Set<String> allowedFirstCriterionAliases) {
        JsonNode criteriaNode = root.get("criteria");
        if (criteriaNode == null || !criteriaNode.isArray() || criteriaNode.isEmpty()) {
            throw new AiGradingException("AI_SCHEMA_ERROR", "Missing criteria array in AI output");
        }

        List<CriterionFeedback> results = new ArrayList<>();
        Set<String> seenIds = new LinkedHashSet<>();
        for (JsonNode item : criteriaNode) {
            String criterionId = item.path("criterion_id").asString("").trim();
            if (criterionId.isBlank()) {
                throw new AiGradingException("AI_SCHEMA_ERROR", "Criterion item missing criterion_id");
            }
            if (!item.hasNonNull("band") || !item.get("band").isNumber()) {
                throw new AiGradingException("AI_SCHEMA_ERROR", "Criterion " + criterionId + " missing numeric band");
            }
            BigDecimal band = roundToHalfBand(item.get("band").decimalValue());
            String feedback = item.path("feedback").asString("").trim();
            if (feedback.isBlank()) {
                throw new AiGradingException("AI_SCHEMA_ERROR", "Criterion " + criterionId + " missing feedback");
            }

            List<EvidenceItem> evidence = new ArrayList<>();
            JsonNode evNode = item.get("evidence");
            if (evNode != null && evNode.isArray()) {
                for (JsonNode ev : evNode) {
                    evidence.add(new EvidenceItem(
                            ev.path("quote").asString(""),
                            ev.path("comment").asString(""),
                            ev.path("error_type").asString("")
                    ));
                }
            }

            seenIds.add(criterionId);
            results.add(new CriterionFeedback(criterionId, band, feedback, evidence));
        }

        for (int i = 0; i < requiredCriteria.size(); i++) {
            String required = requiredCriteria.get(i);
            boolean matched = seenIds.contains(required)
                    || (i == 0 && allowedFirstCriterionAliases != null
                    && seenIds.stream().anyMatch(allowedFirstCriterionAliases::contains));
            if (!matched) {
                throw new AiGradingException("AI_SCHEMA_ERROR", "Missing required criterion: " + required);
            }
        }
        return results;
    }

    static BigDecimal averageBand(List<CriterionFeedback> criteria) {
        BigDecimal sum = criteria.stream()
                .map(CriterionFeedback::getBand)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal avg = sum.divide(BigDecimal.valueOf(criteria.size()), 4, RoundingMode.HALF_UP);
        return roundToHalfBand(avg);
    }

    static List<String> parseImprovements(JsonNode root) {
        List<String> items = new ArrayList<>();
        JsonNode node = root.get("improvements");
        if (node != null && node.isArray()) {
            for (JsonNode n : node) {
                String text = n.asString("").trim();
                if (!text.isBlank()) {
                    items.add(text);
                    if (items.size() >= MAX_IMPROVEMENTS) {
                        break;
                    }
                }
            }
        }
        return items;
    }

    static int countWords(String text) {
        if (text == null || text.isBlank()) {
            return 0;
        }
        return text.trim().split("\\s+").length;
    }

    @Getter
    @AllArgsConstructor
    public static class CriterionFeedback {
        private final String criterionId;
        private final BigDecimal band;
        private final String feedback;
        private final List<EvidenceItem> evidence;
    }

    @Getter
    @AllArgsConstructor
    public static class EvidenceItem {
        private final String quote;
        private final String comment;
        private final String errorType;
    }
}
