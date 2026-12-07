package com.hust.ielts.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.List;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class BulkCreateFlashcardsRequest {

    @NotEmpty
    @Size(max = 100)
    private List<@Valid SaveFlashcardRequest> cards;
}
