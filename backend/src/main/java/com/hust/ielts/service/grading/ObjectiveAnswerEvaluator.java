package com.hust.ielts.service.grading;

import com.hust.ielts.entity.Question;
import com.hust.ielts.entity.QuestionOption;
import com.hust.ielts.enums.QuestionType;
import java.util.Collection;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

@Component
public class ObjectiveAnswerEvaluator {

    static final int MAX_TEXT_LENGTH = 200;

    private static final Set<QuestionType> SINGLE_CHOICE_TYPES = Set.of(
            QuestionType.MULTIPLE_CHOICE,
            QuestionType.TRUE_FALSE_NOT_GIVEN,
            QuestionType.MATCHING);

    private static final Set<QuestionType> TEXT_TYPES = Set.of(
            QuestionType.FILL_IN_BLANK,
            QuestionType.SHORT_ANSWER);

    public boolean isGradable(QuestionType type) {
        return type == QuestionType.MULTIPLE_SELECT
                || SINGLE_CHOICE_TYPES.contains(type)
                || TEXT_TYPES.contains(type);
    }

    public Optional<String> validate(Question question, List<QuestionOption> options, Object rawAnswer) {
        if (isBlank(rawAnswer)) {
            return Optional.empty();
        }
        QuestionType type = question.getQuestionType();
        if (TEXT_TYPES.contains(type)) {
            if (!(rawAnswer instanceof String || rawAnswer instanceof Number)) {
                return Optional.of("text answer expected");
            }
            return rawAnswer.toString().length() > MAX_TEXT_LENGTH
                    ? Optional.of("answer longer than " + MAX_TEXT_LENGTH + " characters")
                    : Optional.empty();
        }
        if (type == QuestionType.MULTIPLE_SELECT) {
            return parseSelectedOptionIds(options, rawAnswer).isPresent()
                    ? Optional.empty()
                    : Optional.of("list of valid option ids of this question expected");
        }
        return findSelectedOption(options, rawAnswer).isPresent()
                ? Optional.empty()
                : Optional.of("id of an option of this question expected");
    }

    public Evaluation evaluate(Question question, List<QuestionOption> options, Object rawAnswer) {
        List<QuestionOption> correctOptions = options.stream()
                .filter(o -> Boolean.TRUE.equals(o.getCorrect()))
                .toList();
        String correctAnswer = correctOptions.stream()
                .map(QuestionOption::getOptionText)
                .collect(Collectors.joining(" / "));

        if (isBlank(rawAnswer)) {
            return new Evaluation(false, null, null, null, correctAnswer);
        }

        QuestionType type = question.getQuestionType();
        if (TEXT_TYPES.contains(type)) {
            String text = rawAnswer.toString().trim();
            String normalized = AnswerNormalizer.normalize(text);
            boolean correct = correctOptions.stream()
                    .anyMatch(o -> AnswerNormalizer.normalize(o.getOptionText()).equals(normalized));
            return new Evaluation(correct, text, null, text, correctAnswer);
        }

        if (type == QuestionType.MULTIPLE_SELECT) {
            Optional<List<QuestionOption>> selectedOpt = parseSelectedOptionIds(options, rawAnswer);
            if (selectedOpt.isEmpty()) {
                return new Evaluation(false, null, null, null, correctAnswer);
            }
            List<QuestionOption> selected = selectedOpt.get();
            Set<UUID> selectedIds = selected.stream().map(QuestionOption::getId).collect(Collectors.toSet());
            Set<UUID> correctIds = correctOptions.stream().map(QuestionOption::getId).collect(Collectors.toSet());
            boolean correct = !correctIds.isEmpty() && selectedIds.equals(correctIds);
            String learnerDisplay = selected.stream()
                    .map(QuestionOption::getOptionText)
                    .collect(Collectors.joining(" / "));
            return new Evaluation(correct, null, selected.stream().map(QuestionOption::getId).toList(),
                    learnerDisplay, correctAnswer);
        }

        Optional<QuestionOption> selected = findSelectedOption(options, rawAnswer);
        boolean correct = selected.map(o -> Boolean.TRUE.equals(o.getCorrect())).orElse(false);
        return new Evaluation(
                correct,
                null,
                selected.map(o -> List.of(o.getId())).orElse(null),
                selected.map(QuestionOption::getOptionText).orElse(null),
                correctAnswer);
    }

    private Optional<QuestionOption> findSelectedOption(List<QuestionOption> options, Object rawAnswer) {
        if (!(rawAnswer instanceof String text)) {
            return Optional.empty();
        }
        UUID id;
        try {
            id = UUID.fromString(text.trim());
        } catch (IllegalArgumentException ex) {
            return Optional.empty();
        }
        return options.stream().filter(o -> o.getId().equals(id)).findFirst();
    }

    private Optional<List<QuestionOption>> parseSelectedOptionIds(List<QuestionOption> options, Object rawAnswer) {
        if (!(rawAnswer instanceof Collection<?> rawList)) {
            return Optional.empty();
        }
        Set<UUID> ids = new LinkedHashSet<>();
        for (Object item : rawList) {
            if (!(item instanceof String text) || text.isBlank()) {
                return Optional.empty();
            }
            try {
                ids.add(UUID.fromString(text.trim()));
            } catch (IllegalArgumentException ex) {
                return Optional.empty();
            }
        }
        List<QuestionOption> matched = options.stream()
                .filter(o -> ids.contains(o.getId()))
                .toList();
        if (matched.size() != ids.size()) {
            return Optional.empty();
        }
        return Optional.of(matched);
    }

    private static boolean isBlank(Object rawAnswer) {
        if (rawAnswer == null) {
            return true;
        }
        if (rawAnswer instanceof Collection<?> c) {
            return c.isEmpty();
        }
        return rawAnswer.toString().isBlank();
    }

    public record Evaluation(
            boolean correct,
            String answerText,
            List<UUID> selectedOptionIds,
            String learnerDisplayAnswer,
            String correctDisplayAnswer
    ) {
    }
}
