package com.hust.ielts.service.grading;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class AnswerNormalizerTest {

    @Test
    void normalizesCaseWhitespaceQuotesAndEdgePunctuation() {
        assertEquals("", AnswerNormalizer.normalize(null));
        assertEquals("", AnswerNormalizer.normalize("   "));
        assertEquals("nineteenth century", AnswerNormalizer.normalize("  Nineteenth   Century. "));
        assertEquals("john's book", AnswerNormalizer.normalize("“John’s\u00A0book!”"));
    }
}
