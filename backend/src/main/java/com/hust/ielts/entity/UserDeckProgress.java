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
@Table(name = "user_deck_progress")
@SQLDelete(sql = "UPDATE user_deck_progress SET is_deleted = true, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
@SQLRestriction("is_deleted = false")
public class UserDeckProgress extends BaseEntity {

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "deck_id", nullable = false)
    private FlashcardDeck deck;

    @NotNull
    @Min(0)
    @Column(name = "attempts_count", nullable = false)
    private Integer attemptsCount = 0;

    @DecimalMin("0.00")
    @DecimalMax("100.00")
    @Column(name = "last_score_pct", precision = 5, scale = 2)
    private BigDecimal lastScorePct;

    @DecimalMin("0.00")
    @DecimalMax("100.00")
    @Column(name = "best_score_pct", precision = 5, scale = 2)
    private BigDecimal bestScorePct;

    @NotNull
    @Column(name = "is_completed", nullable = false)
    private Boolean completed = false;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;
}
