package com.hust.ielts.entity;

import com.hust.ielts.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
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
@Table(name = "flashcards")
@SQLDelete(sql = "UPDATE flashcards SET is_deleted = true, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
@SQLRestriction("is_deleted = false")
public class Flashcard extends BaseEntity {

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "deck_id", nullable = false)
    private FlashcardDeck deck;

    @NotBlank
    @Size(max = 255)
    @Column(name = "front_text", nullable = false, length = 255)
    private String frontText;

    @Size(max = 100)
    @Column(name = "phonetic", length = 100)
    private String phonetic;

    @Size(max = 50)
    @Column(name = "part_of_speech", length = 50)
    private String partOfSpeech;

    @NotBlank
    @Column(name = "back_meaning", nullable = false, columnDefinition = "TEXT")
    private String backMeaning;

    @Column(name = "example_sentence", columnDefinition = "TEXT")
    private String exampleSentence;

    @NotNull
    @Min(0)
    @Column(name = "ordering", nullable = false)
    private Integer ordering = 0;
}
