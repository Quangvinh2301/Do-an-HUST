package com.hust.ielts.entity;

import com.hust.ielts.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.type.SqlTypes;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "study_sessions")
@SQLDelete(sql = "UPDATE study_sessions SET is_deleted = true, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
@SQLRestriction("is_deleted = false")
public class StudySession extends BaseEntity {

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lesson_id")
    private Lesson lesson;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "submission_id")
    private UserSubmission submission;

    @NotNull
    @Column(name = "started_at", nullable = false)
    private LocalDateTime startedAt = LocalDateTime.now();

    @Column(name = "ended_at")
    private LocalDateTime endedAt;

    @Min(0)
    @Column(name = "total_duration_sec")
    private Integer totalDurationSec;

    @Min(0)
    @Column(name = "focused_duration_sec")
    private Integer focusedDurationSec;

    @DecimalMin("0.00")
    @DecimalMax("100.00")
    @Digits(integer = 3, fraction = 2)
    @Column(name = "focus_score", precision = 5, scale = 2)
    private BigDecimal focusScore;

    @NotNull
    @Min(0)
    @Column(name = "distraction_count", nullable = false)
    private Integer distractionCount = 0;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "focus_timeline", columnDefinition = "jsonb")
    private List<Map<String, Object>> focusTimeline;

    @DecimalMin("0.0000")
    @DecimalMax("1.0000")
    @Digits(integer = 1, fraction = 4)
    @Column(name = "e_face_score", precision = 5, scale = 4)
    private BigDecimal eFaceScore;

    @Size(min = 1, max = 50)
    @Pattern(regexp = ".*\\S.*")
    @Column(name = "sentiment_label", length = 50)
    private String sentimentLabel;

    @DecimalMin("0.0000")
    @DecimalMax("1.0000")
    @Digits(integer = 1, fraction = 4)
    @Column(name = "satisfaction_index", precision = 5, scale = 4)
    private BigDecimal satisfactionIndex;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "detected_aspects", columnDefinition = "jsonb")
    private List<Map<String, Object>> detectedAspects;
}
