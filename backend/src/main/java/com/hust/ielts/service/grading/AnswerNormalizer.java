package com.hust.ielts.service.grading;

import java.util.Locale;
import java.util.regex.Pattern;

public final class AnswerNormalizer {

    private static final Pattern SPACES = Pattern.compile("\\s+");
    private static final Pattern EDGE_PUNCTUATION = Pattern.compile("^[\\p{Punct}\\s]+|[\\p{Punct}\\s]+$");

    private AnswerNormalizer() {
    }

    public static String normalize(String answer) {
        if (answer == null) {
            return "";
        }
        String text = answer
                .replace('\u2018', '\'')
                .replace('\u2019', '\'')
                .replace('\u201C', '"')
                .replace('\u201D', '"')
                .replace('\u00A0', ' ');
        text = SPACES.matcher(text.trim()).replaceAll(" ");
        text = EDGE_PUNCTUATION.matcher(text).replaceAll("");
        return text.toLowerCase(Locale.ROOT);
    }
}
