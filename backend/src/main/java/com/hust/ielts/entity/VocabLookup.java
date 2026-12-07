package com.hust.ielts.entity;

import com.hust.ielts.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "vocab_lookups")
@SQLDelete(sql = "UPDATE vocab_lookups SET is_deleted = true, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
@SQLRestriction("is_deleted = false")
public class VocabLookup extends BaseEntity {

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "study_session_id")
    private UUID studySessionId;

    @Column(name = "lesson_id")
    private UUID lessonId;

    @Column(name = "exercise_id")
    private UUID exerciseId;

    @NotBlank
    @Size(max = 255)
    @Column(name = "query_term", nullable = false, length = 255)
    private String queryTerm;

    @NotBlank
    @Size(max = 255)
    @Column(name = "normalized_term", nullable = false, length = 255)
    private String normalizedTerm;

    @NotBlank
    @Size(max = 32)
    @Column(name = "entry_type", nullable = false, length = 32)
    private String entryType = "WORD";

    @Size(max = 150)
    @Column(name = "phonetic", length = 150)
    private String phonetic;

    @Size(max = 60)
    @Column(name = "part_of_speech", length = 60)
    private String partOfSpeech;

    @NotBlank
    @Column(name = "meaning_vi", nullable = false, columnDefinition = "TEXT")
    private String meaningVi;

    @Column(name = "usage_note", columnDefinition = "TEXT")
    private String usageNote;

    @Column(name = "example_en", columnDefinition = "TEXT")
    private String exampleEn;

    @Column(name = "context_sentence", columnDefinition = "TEXT")
    private String contextSentence;

    @NotNull
    @Column(name = "lookup_count", nullable = false)
    private Integer lookupCount = 1;

    @NotNull
    @Column(name = "last_looked_up_at", nullable = false)
    private LocalDateTime lastLookedUpAt = LocalDateTime.now();
}
