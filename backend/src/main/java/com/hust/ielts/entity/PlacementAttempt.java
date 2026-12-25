package com.hust.ielts.entity;

import com.hust.ielts.common.BaseEntity;
import com.hust.ielts.enums.DifficultyLevel;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "placement_attempts")
@SQLDelete(sql = "UPDATE placement_attempts SET is_deleted = true, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
@SQLRestriction("is_deleted = false")
public class PlacementAttempt extends BaseEntity {

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @NotNull
    @Column(name = "grammar_score", nullable = false)
    private Integer grammarScore = 0;

    @NotNull
    @Column(name = "vocab_score", nullable = false)
    private Integer vocabScore = 0;

    @NotNull
    @Column(name = "reading_score", nullable = false)
    private Integer readingScore = 0;

    @NotNull
    @Column(name = "listening_score", nullable = false)
    private Integer listeningScore = 0;

    @NotNull
    @Column(name = "total_correct", nullable = false)
    private Integer totalCorrect = 0;

    @NotNull
    @Column(name = "total_questions", nullable = false)
    private Integer totalQuestions = 12;

    @NotNull
    @Column(name = "estimated_band", nullable = false, precision = 3, scale = 1)
    private BigDecimal estimatedBand;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "recommended_level", nullable = false, length = 20)
    private DifficultyLevel recommendedLevel;
}
