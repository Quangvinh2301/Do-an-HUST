package com.hust.ielts.dto.request;

import com.hust.ielts.enums.FlashcardQuizType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class SubmitFlashcardQuizRequest {

    private String quizToken;

    @NotEmpty(message = "Quiz answers must not be empty")
    @Size(max = 50)
    private List<@Valid QuizAnswerInput> items;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QuizAnswerInput {

        @NotNull
        private UUID cardId;

        @NotNull
        private FlashcardQuizType questionType;

        private String answer;
    }
}
