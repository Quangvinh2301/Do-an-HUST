package com.hust.ielts.dto.request;

import com.hust.ielts.enums.DeckScope;
import com.hust.ielts.enums.DifficultyLevel;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class SaveFlashcardDeckRequest {

    @NotBlank(message = "Title must not be blank")
    @Size(max = 255)
    private String title;

    @Size(max = 2000)
    private String description;

    @Size(max = 100)
    private String topic;

    private DifficultyLevel difficultyLevel;

    private DeckScope scope;

    private UUID courseId;

    private UUID sectionId;

    @Min(1)
    @Max(100)
    private Integer passThreshold;

    private Boolean mandatory;

    private Boolean published;

    @Min(0)
    private Integer ordering;
}
