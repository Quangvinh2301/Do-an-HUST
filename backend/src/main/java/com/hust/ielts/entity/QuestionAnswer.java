package com.hust.ielts.entity;

import com.hust.ielts.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.type.SqlTypes;
import org.hibernate.validator.constraints.URL;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "question_answers")
@SQLDelete(sql = "UPDATE question_answers SET is_deleted = true, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
@SQLRestriction("is_deleted = false")
public class QuestionAnswer extends BaseEntity {

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "submission_id", nullable = false)
    private UserSubmission submission;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "question_id", nullable = false)
    private Question question;

    @Column(name = "answer_text", columnDefinition = "TEXT")
    private String answerText;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "selected_options", columnDefinition = "jsonb")
    private List<UUID> selectedOptions;

    @Size(max = 500)
    @URL
    @Column(name = "media_url", length = 500)
    private String mediaUrl;

    @Column(name = "is_correct")
    private Boolean correct;

    @DecimalMin("0.00")
    @Digits(integer = 4, fraction = 2)
    @Column(name = "points_earned", precision = 6, scale = 2)
    private BigDecimal pointsEarned;

    @DecimalMin("0.00")
    @Digits(integer = 4, fraction = 2)
    @Column(name = "ai_points", precision = 6, scale = 2)
    private BigDecimal aiPoints;

    @Column(name = "ai_feedback", columnDefinition = "TEXT")
    private String aiFeedback;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "ai_evaluation_meta", columnDefinition = "jsonb")
    private Map<String, Object> aiEvaluationMeta;
}
