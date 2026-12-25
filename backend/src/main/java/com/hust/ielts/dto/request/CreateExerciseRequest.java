package com.hust.ielts.dto.request;

import com.hust.ielts.enums.ExerciseType;
import com.hust.ielts.enums.QuestionType;
import com.hust.ielts.enums.SkillType;
import jakarta.validation.Valid;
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
import java.util.List;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class CreateExerciseRequest {

    @NotNull(message = "courseId must not be null")
    private UUID courseId;

    private UUID lessonId;

    @NotBlank(message = "title must not be blank")
    @Size(max = 255, message = "title must be at most 255 characters")
    private String title;

    private String instruction;

    @NotNull(message = "exerciseType must not be null")
    private ExerciseType exerciseType;

    private SkillType skillType;

    @Size(max = 500, message = "audioUrl must be at most 500 characters")
    @Pattern(regexp = "^(https?://\\S+|/api/v1/media/\\S+)$", message = "audioUrl must be a valid URL")
    private String audioUrl;

    @Positive(message = "timeLimit must be greater than 0")
    private Integer timeLimit;

    @Positive(message = "maxAttempts must be greater than 0")
    private Integer maxAttempts;

    @DecimalMin(value = "0.00", message = "passingScore must be at least 0.00")
    @Digits(integer = 4, fraction = 2, message = "passingScore must have at most 4 integer digits and 2 decimal places")
    private BigDecimal passingScore;

    private LocalDateTime dueDate;

    @NotNull(message = "mandatory must not be null")
    private Boolean mandatory = false;

    @NotNull(message = "ordering must not be null")
    @Min(value = 0, message = "ordering must be at least 0")
    private Integer ordering = 0;

    @Valid
    private List<QuestionGroupInput> questionGroups;

    @Valid
    private List<QuestionInput> questions;

    @Getter
    @Setter
    @NoArgsConstructor
    public static class QuestionGroupInput {
        @Size(max = 255)
        private String groupTitle;
        private String groupInstruction;
        private String passageReference;
        @Size(max = 500)
        @Pattern(regexp = "^(https?://\\S+|/api/v1/media/\\S+)$", message = "imageUrl must be a valid URL")
        private String imageUrl;
        private QuestionType questionType;
        @Min(0)
        private Integer ordering = 0;
        @Valid
        private List<QuestionInput> questions;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    public static class QuestionInput {
        @NotBlank(message = "questionText must not be blank")
        private String questionText;
        @NotNull(message = "questionType must not be null")
        private QuestionType questionType;
        @Size(max = 500)
        @Pattern(regexp = "^(https?://\\S+|/api/v1/media/\\S+)$", message = "imageUrl must be a valid URL")
        private String imageUrl;
        @Size(max = 500)
        @Pattern(regexp = "^(https?://\\S+|/api/v1/media/\\S+)$", message = "audioUrl must be a valid URL")
        private String audioUrl;
        private String explanation;
        @NotNull
        @DecimalMin("0.00")
        @Digits(integer = 4, fraction = 2)
        private BigDecimal points = BigDecimal.ONE;
        @Min(0)
        private Integer ordering = 0;
        @Valid
        private List<QuestionOptionInput> options;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    public static class QuestionOptionInput {
        @NotBlank(message = "optionText must not be blank")
        private String optionText;
        @NotNull(message = "correct must not be null")
        private Boolean correct = false;
        @DecimalMin("0.00")
        @Digits(integer = 4, fraction = 2)
        private BigDecimal point = BigDecimal.ZERO;
        private String explanation;
        @Min(0)
        private Integer ordering = 0;
    }
}
