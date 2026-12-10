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
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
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
@Table(name = "question_options")
@SQLDelete(sql = "UPDATE question_options SET is_deleted = true, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
@SQLRestriction("is_deleted = false")
public class QuestionOption extends BaseEntity {

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "question_id", nullable = false)
    private Question question;

    @NotBlank
    @Column(name = "option_text", nullable = false, columnDefinition = "TEXT")
    private String optionText;

    @NotNull
    @Column(name = "is_correct", nullable = false)
    private Boolean correct = false;

    @DecimalMin("0.00")
    @Digits(integer = 4, fraction = 2)
    @Column(name = "point", precision = 6, scale = 2)
    private BigDecimal point = BigDecimal.ZERO;

    @Column(name = "explanation", columnDefinition = "TEXT")
    private String explanation;

    @NotNull
    @Min(0)
    @Column(name = "ordering", nullable = false)
    private Integer ordering = 0;
}
