package com.hust.ielts.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.hust.ielts.entity.StudySession;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class StudySessionResponse {
    private UUID id;
    private UUID userId;
    private UUID lessonId;
    private UUID submissionId;
    private LocalDateTime startedAt;
    private LocalDateTime endedAt;
    private Integer totalDurationSec;
    private Integer focusedDurationSec;
    private BigDecimal focusScore;
    private Integer distractionCount;
    private List<Map<String, Object>> focusTimeline;
    @JsonProperty("eFaceScore")
    private BigDecimal eFaceScore;
    private String sentimentLabel;
    private BigDecimal satisfactionIndex;
    private List<Map<String, Object>> detectedAspects;
    private LocalDateTime createdAt;
    private String createdBy;
    private LocalDateTime updatedAt;
    private String updatedBy;

    public static StudySessionResponse from(StudySession session) {
        return new StudySessionResponse(
                session.getId(),
                session.getUser().getId(),
                session.getLesson() != null ? session.getLesson().getId() : null,
                session.getSubmission() != null ? session.getSubmission().getId() : null,
                session.getStartedAt(),
                session.getEndedAt(),
                session.getTotalDurationSec(),
                session.getFocusedDurationSec(),
                session.getFocusScore(),
                session.getDistractionCount(),
                session.getFocusTimeline(),
                session.getEFaceScore(),
                session.getSentimentLabel(),
                session.getSatisfactionIndex(),
                session.getDetectedAspects(),
                session.getCreatedAt(),
                session.getCreatedBy(),
                session.getUpdatedAt(),
                session.getUpdatedBy()
        );
    }
}
