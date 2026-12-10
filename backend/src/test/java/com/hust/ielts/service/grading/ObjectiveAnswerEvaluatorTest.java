package com.hust.ielts.service.grading;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.hust.ielts.entity.Question;
import com.hust.ielts.entity.QuestionOption;
import com.hust.ielts.enums.QuestionType;
import com.hust.ielts.service.grading.ObjectiveAnswerEvaluator.Evaluation;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class ObjectiveAnswerEvaluatorTest {

    private final ObjectiveAnswerEvaluator evaluator = new ObjectiveAnswerEvaluator();

    @Test
    void evaluatesSingleChoiceAndTrueFalseNotGiven() {
        Question q = new Question();
        q.setId(UUID.randomUUID());
        q.setQuestionType(QuestionType.TRUE_FALSE_NOT_GIVEN);

        QuestionOption optTrue = option("TRUE", true);
        QuestionOption optFalse = option("FALSE", false);
        List<QuestionOption> opts = List.of(optTrue, optFalse);

        assertTrue(evaluator.validate(q, opts, optTrue.getId().toString()).isEmpty());
        assertTrue(evaluator.validate(q, opts, UUID.randomUUID().toString()).isPresent());

        Evaluation correctEval = evaluator.evaluate(q, opts, optTrue.getId().toString());
        assertTrue(correctEval.correct());
        assertEquals(List.of(optTrue.getId()), correctEval.selectedOptionIds());

        Evaluation wrongEval = evaluator.evaluate(q, opts, optFalse.getId().toString());
        assertFalse(wrongEval.correct());
    }

    @Test
    void evaluatesMultipleSelectExactSet() {
        Question q = new Question();
        q.setId(UUID.randomUUID());
        q.setQuestionType(QuestionType.MULTIPLE_SELECT);

        QuestionOption o1 = option("A", true);
        QuestionOption o2 = option("B", true);
        QuestionOption o3 = option("C", false);
        List<QuestionOption> opts = List.of(o1, o2, o3);

        assertTrue(evaluator.validate(q, opts, List.of(o1.getId().toString(), o2.getId().toString())).isEmpty());
        assertTrue(evaluator.validate(q, opts, "not-a-list").isPresent());

        assertTrue(evaluator.evaluate(q, opts, List.of(o2.getId().toString(), o1.getId().toString())).correct());
        assertFalse(evaluator.evaluate(q, opts, List.of(o1.getId().toString())).correct());
    }

    @Test
    void evaluatesFillInBlankUsingNormalizedAcceptedAnswers() {
        Question q = new Question();
        q.setId(UUID.randomUUID());
        q.setQuestionType(QuestionType.FILL_IN_BLANK);

        List<QuestionOption> opts = List.of(option("19th century", true), option("nineteenth century", true));

        assertTrue(evaluator.validate(q, opts, "Nineteenth Century.").isEmpty());
        assertTrue(evaluator.validate(q, opts, "a".repeat(201)).isPresent());
        assertTrue(evaluator.evaluate(q, opts, "  NINETEENTH   century! ").correct());
        assertFalse(evaluator.evaluate(q, opts, "18th century").correct());
    }

    private static QuestionOption option(String text, boolean correct) {
        QuestionOption o = new QuestionOption();
        o.setId(UUID.randomUUID());
        o.setOptionText(text);
        o.setCorrect(correct);
        return o;
    }
}
