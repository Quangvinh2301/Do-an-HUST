package com.hust.ielts.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class SaveFlashcardRequest {

    @NotBlank(message = "Front word must not be blank")
    @Size(max = 255)
    private String frontText;

    @Size(max = 100)
    private String phonetic;

    @Size(max = 50)
    private String partOfSpeech;

    @NotBlank(message = "Vietnamese meaning must not be blank")
    @Size(max = 1000)
    private String backMeaning;

    @Size(max = 1000)
    private String exampleSentence;

    @Min(0)
    private Integer ordering;
}
