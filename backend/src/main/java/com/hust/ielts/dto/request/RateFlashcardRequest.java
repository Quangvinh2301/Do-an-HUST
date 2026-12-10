package com.hust.ielts.dto.request;

import com.hust.ielts.enums.FlashcardRating;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class RateFlashcardRequest {

    @NotNull(message = "Rating must not be null")
    private FlashcardRating rating;
}
