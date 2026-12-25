package com.hust.ielts.entity;

import com.hust.ielts.common.BaseEntity;
import com.hust.ielts.enums.ExerciseType;
import com.hust.ielts.enums.SkillType;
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
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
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
@Table(name = "exercises")
@SQLDelete(sql = "UPDATE exercises SET is_deleted = true, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
@SQLRestriction("is_deleted = false")
public class Exercise extends BaseEntity {

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lesson_id")
    private Lesson lesson;

    @NotBlank
    @Size(max = 255)
    @Column(name = "title", nullable = false, length = 255)
    private String title;

    @Column(name = "instruction", columnDefinition = "TEXT")
    private String instruction;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "exercise_type", nullable = false, length = 20)
    private ExerciseType exerciseType;

    @Enumerated(EnumType.STRING)
    @Column(name = "skill_type", length = 20)
    private SkillType skillType;

    @Size(max = 500)
    @Pattern(regexp = "^(https?://\\S+|/api/v1/media/\\S+)$", message = "Audio URL must be a valid URL")
    @Column(name = "audio_url", length = 500)
    private String audioUrl;

    @Positive
    @Column(name = "time_limit")
    private Integer timeLimit;

    @Positive
    @Column(name = "max_attempts")
    private Integer maxAttempts;

    @DecimalMin("0.00")
    @Digits(integer = 4, fraction = 2)
    @Column(name = "passing_score", precision = 6, scale = 2)
    private BigDecimal passingScore;

    @Column(name = "due_date")
    private LocalDateTime dueDate;

    @NotNull
    @Column(name = "is_mandatory", nullable = false)
    private Boolean mandatory = false;

    @NotNull
    @Min(0)
    @Column(name = "ordering", nullable = false)
    private Integer ordering = 0;
}
