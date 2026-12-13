package com.hust.ielts.entity;

import com.hust.ielts.common.BaseEntity;
import com.hust.ielts.enums.AppealStatus;
import com.hust.ielts.enums.GradingMethod;
import com.hust.ielts.enums.SubmissionStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "user_submissions")
@SQLDelete(sql = "UPDATE user_submissions SET is_deleted = true, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
@SQLRestriction("is_deleted = false")
public class UserSubmission extends BaseEntity {

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "exercise_id", nullable = false)
    private Exercise exercise;

    @NotNull
    @Min(1)
    @Column(name = "attempt_number", nullable = false)
    private Integer attemptNumber = 1;

    @DecimalMin("0.00")
    @Digits(integer = 4, fraction = 2)
    @Column(name = "score", precision = 6, scale = 2)
    private BigDecimal score;

    @DecimalMin("0.00")
    @Digits(integer = 4, fraction = 2)
    @Column(name = "max_score", precision = 6, scale = 2)
    private BigDecimal maxScore;

    @DecimalMin("0.00")
    @Digits(integer = 4, fraction = 2)
    @Column(name = "ai_score", precision = 6, scale = 2)
    private BigDecimal aiScore;

    @Column(name = "ai_feedback", columnDefinition = "TEXT")
    private String aiFeedback;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "grading_method", nullable = false, length = 20)
    private GradingMethod gradingMethod = GradingMethod.AUTO;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private SubmissionStatus status = SubmissionStatus.IN_PROGRESS;

    @Column(name = "submitted_at")
    private LocalDateTime submittedAt;

    @Column(name = "graded_at")
    private LocalDateTime gradedAt;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "appeal_status", nullable = false, length = 20)
    private AppealStatus appealStatus = AppealStatus.NONE;

    @Column(name = "appeal_reason", columnDefinition = "TEXT")
    private String appealReason;

    @Column(name = "appealed_at")
    private LocalDateTime appealedAt;

    @DecimalMin("0.00")
    @Digits(integer = 4, fraction = 2)
    @Column(name = "teacher_override_score", precision = 6, scale = 2)
    private BigDecimal teacherOverrideScore;

    @Column(name = "teacher_review_note", columnDefinition = "TEXT")
    private String teacherReviewNote;

    @Column(name = "reviewed_by", length = 255)
    private String reviewedBy;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;
}
