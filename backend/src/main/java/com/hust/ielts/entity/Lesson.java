package com.hust.ielts.entity;

import com.hust.ielts.common.BaseEntity;
import com.hust.ielts.enums.LessonType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "lessons")
@SQLDelete(sql = "UPDATE lessons SET is_deleted = true, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
@SQLRestriction("is_deleted = false")
public class Lesson extends BaseEntity {

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "section_id", nullable = false)
    private Section section;

    @NotBlank
    @Size(max = 255)
    @Column(name = "title", nullable = false, length = 255)
    private String title;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "lesson_type", nullable = false, length = 20)
    private LessonType lessonType;

    @Size(max = 500)
    @Pattern(regexp = "^(https?://\\S+|/api/v1/media/\\S+)$", message = "Video URL must be a valid URL")
    @Column(name = "video_url", length = 500)
    private String videoUrl;

    @Positive
    @Column(name = "video_duration")
    private Integer videoDuration;

    @Size(max = 500)
    @Pattern(regexp = "^(https?://\\S+|/api/v1/media/\\S+)$", message = "Document URL must be a valid URL")
    @Column(name = "document_url", length = 500)
    private String documentUrl;

    @NotNull
    @Min(0)
    @Column(name = "ordering", nullable = false)
    private Integer ordering = 0;
}
