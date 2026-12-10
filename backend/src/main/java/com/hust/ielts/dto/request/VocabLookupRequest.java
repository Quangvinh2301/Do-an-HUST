package com.hust.ielts.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.UUID;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class VocabLookupRequest {

    @NotBlank
    @Size(max = 255)
    private String term;

    @Size(max = 1000)
    private String contextSentence;

    private UUID studySessionId;
    private UUID lessonId;
    private UUID exerciseId;
}
