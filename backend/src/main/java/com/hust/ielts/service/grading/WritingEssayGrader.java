package com.hust.ielts.service.grading;

import com.hust.ielts.exception.AiGradingException;
import com.hust.ielts.service.grading.AiGraderSupport.CriterionFeedback;
import com.hust.ielts.service.llm.LlmClient;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@Slf4j
@Component
@RequiredArgsConstructor
public class WritingEssayGrader {

    public static final String PROMPT_VERSION = "writing-v1.0";
    private static final int MAX_RETRIES = 1;
    private static final int TASK_2_MIN_WORDS = 250;
    private static final String UNDER_LENGTH_WARNING =
            "Lưu ý: Bài viết chưa đạt độ dài tối thiểu 250 từ của IELTS Writing Task 2.";

    private static final List<String> REQUIRED_CRITERIA =
            List.of("CRIT_W_TR", "CRIT_W_CC", "CRIT_W_LR", "CRIT_W_GRA");
    private static final Set<String> TASK_RESPONSE_ALIASES = Set.of("CRIT_W_TR", "CRIT_W_TA");

    private final LlmClient llmClient;
    private final JsonMapper jsonMapper;

    public WritingGradingResult grade(String prompt, String essay) {
        String systemInstruction = """
                You are an official IELTS Writing examiner.
                Evaluate the essay strictly against the 4 IELTS Writing criteria:
                - CRIT_W_TR (or CRIT_W_TA for Task 1): Task Response / Task Achievement
                - CRIT_W_CC: Coherence and Cohesion
                - CRIT_W_LR: Lexical Resource
                - CRIT_W_GRA: Grammatical Range and Accuracy
                Return ONLY valid JSON matching this exact structure:
                {
                  "overall_band": 6.5,
                  "criteria": [
                    {
                      "criterion_id": "CRIT_W_TR",
                      "band": 6.5,
                      "feedback": "Vietnamese feedback...",
                      "evidence": [{"quote": "...", "comment": "...", "error_type": "ERR_UNDERDEVELOPED"}]
                    },
                    {"criterion_id": "CRIT_W_CC", "band": 6.5, "feedback": "...", "evidence": []},
                    {"criterion_id": "CRIT_W_LR", "band": 6.0, "feedback": "...", "evidence": []},
                    {"criterion_id": "CRIT_W_GRA", "band": 6.5, "feedback": "...", "evidence": []}
                  ],
                  "summary": "Vietnamese overall summary...",
                  "improvements": ["Vietnamese actionable suggestion 1", "suggestion 2"]
                }
                Bands must be from 0.0 to 9.0 in 0.5 increments. Write feedback, summary, and improvements in Vietnamese.
                """;

        String userPrompt = "Prompt:\n" + (prompt != null ? prompt : "IELTS Writing essay") + "\n\nEssay:\n" + essay;

        AiGradingException lastError = null;
        for (int attempt = 0; attempt <= MAX_RETRIES; attempt++) {
            String raw = llmClient.chat(systemInstruction, userPrompt);
            try {
                JsonNode root = AiGraderSupport.parseJsonLenient(jsonMapper, raw);
                List<CriterionFeedback> criteria = AiGraderSupport.parseCriteria(
                        root, REQUIRED_CRITERIA, TASK_RESPONSE_ALIASES);
                BigDecimal overall = AiGraderSupport.averageBand(criteria);
                String summary = root.path("summary").asString("").trim();
                if (summary.isBlank()) {
                    throw new AiGradingException("AI_SCHEMA_ERROR", "Missing summary in Writing grading output");
                }
                int wordCount = AiGraderSupport.countWords(essay);
                if (wordCount < TASK_2_MIN_WORDS && !summary.contains(UNDER_LENGTH_WARNING)) {
                    summary = UNDER_LENGTH_WARNING + " " + summary;
                }
                List<String> improvements = AiGraderSupport.parseImprovements(root);
                Map<String, Object> feedbackMap = AiGraderSupport.toMap(jsonMapper, root);
                feedbackMap.put("computed_overall_band", overall);
                feedbackMap.put("word_count", wordCount);
                feedbackMap.put("prompt_version", PROMPT_VERSION);

                return new WritingGradingResult(
                        overall,
                        criteria,
                        summary,
                        improvements,
                        feedbackMap,
                        wordCount,
                        PROMPT_VERSION
                );
            } catch (AiGradingException ex) {
                lastError = ex;
                log.warn("Writing AI grading attempt {} failed validation: {}", attempt + 1, ex.getMessage());
            }
        }
        throw lastError;
    }
}
