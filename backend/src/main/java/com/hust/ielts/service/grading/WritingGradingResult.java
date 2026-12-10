package com.hust.ielts.service.grading;

import com.hust.ielts.service.grading.AiGraderSupport.CriterionFeedback;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class WritingGradingResult {
    private final BigDecimal overallBand;
    private final List<CriterionFeedback> criteria;
    private final String summary;
    private final List<String> improvements;
    private final Map<String, Object> feedbackMap;
    private final int wordCount;
    private final String promptVersion;
}
