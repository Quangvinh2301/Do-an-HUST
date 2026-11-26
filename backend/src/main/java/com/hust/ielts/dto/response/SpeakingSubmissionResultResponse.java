package com.hust.ielts.dto.response;

import com.hust.ielts.enums.GradingMethod;
import com.hust.ielts.enums.SubmissionStatus;
import com.hust.ielts.service.grading.AiGraderSupport.CriterionFeedback;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SpeakingSubmissionResultResponse {
    private UUID submissionId;
    private UUID exerciseId;
    private int attemptNumber;
    private BigDecimal overallBand;
    private Boolean passed;
    private String transcript;
    private Double durationSec;
    private String summary;
    private List<String> improvements;
    private List<CriterionFeedback> criteria;
    private GradingMethod gradingMethod;
    private SubmissionStatus status;
    private LocalDateTime gradedAt;
}
