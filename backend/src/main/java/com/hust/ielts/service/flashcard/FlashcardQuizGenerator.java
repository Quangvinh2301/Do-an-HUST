package com.hust.ielts.service.flashcard;

import com.hust.ielts.dto.request.SubmitFlashcardQuizRequest.QuizAnswerInput;
import com.hust.ielts.dto.response.FlashcardQuizResponse;
import com.hust.ielts.dto.response.FlashcardQuizResponse.QuizOptionItem;
import com.hust.ielts.dto.response.FlashcardQuizResponse.QuizQuestionItem;
import com.hust.ielts.dto.response.FlashcardQuizResultResponse.QuestionOutcome;
import com.hust.ielts.entity.Flashcard;
import com.hust.ielts.entity.FlashcardDeck;
import com.hust.ielts.enums.FlashcardQuizType;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.service.grading.AnswerNormalizer;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

@Component
public class FlashcardQuizGenerator {

    public static final int MAX_QUIZ_QUESTIONS = 12;

    private static final List<DistractorWord> FALLBACK_DISTRACTORS = List.of(
            new DistractorWord("dist-1", "ubiquitous", "/juːˈbɪk.wɪ.təs/", "adj"),
            new DistractorWord("dist-2", "curriculum", "/kəˈrɪk.jə.ləm/", "noun"),
            new DistractorWord("dist-3", "mitigate", "/ˈmɪt.ɪ.ɡeɪt/", "verb"),
            new DistractorWord("dist-4", "resilience", "/rɪˈzɪl.jəns/", "noun"),
            new DistractorWord("dist-5", "empirical", "/ɪmˈpɪr.ɪ.kəl/", "adj"),
            new DistractorWord("dist-6", "fluctuate", "/ˈflʌk.tʃu.eɪt/", "verb"),
            new DistractorWord("dist-7", "sustainable", "/səˈsteɪ.nə.bəl/", "adj"),
            new DistractorWord("dist-8", "breakthrough", "/ˈbreɪk.θruː/", "noun")
    );

    public FlashcardQuizResponse generate(FlashcardDeck deck, List<Flashcard> deckCards) {
        if (deckCards == null || deckCards.isEmpty()) {
            throw new BadRequestException("EMPTY_DECK", "Bộ thẻ chưa có từ vựng nào để tạo bài kiểm tra");
        }

        List<Flashcard> pool = new ArrayList<>(deckCards);
        Collections.shuffle(pool);
        int limit = Math.min(pool.size(), MAX_QUIZ_QUESTIONS);
        List<Flashcard> selected = pool.subList(0, limit);

        List<QuizQuestionItem> questions = new ArrayList<>(limit);
        for (int i = 0; i < selected.size(); i++) {
            Flashcard card = selected.get(i);
            FlashcardQuizType type = pickQuestionType(i, card, selected.size());
            if (type == FlashcardQuizType.FILL_BLANK) {
                questions.add(buildFillBlankQuestion(card));
            } else {
                questions.add(buildPronunciationMcQuestion(card, deckCards));
            }
        }

        return new FlashcardQuizResponse(
                deck.getId(),
                deck.getTitle(),
                deck.getPassThreshold() != null ? deck.getPassThreshold() : 80,
                questions
        );
    }

    public GradeSummary grade(
            FlashcardDeck deck,
            List<Flashcard> deckCards,
            List<QuizAnswerInput> submittedItems) {
        if (deckCards == null || deckCards.isEmpty()) {
            throw new BadRequestException("EMPTY_DECK", "Bộ thẻ chưa có từ vựng nào");
        }
        int expectedCount = Math.min(deckCards.size(), MAX_QUIZ_QUESTIONS);
        if (submittedItems == null || submittedItems.size() != expectedCount) {
            throw new BadRequestException(
                    "INVALID_QUIZ_SUBMISSION",
                    "Cần trả lời đủ " + expectedCount + " câu hỏi của bộ thẻ");
        }

        Map<UUID, Flashcard> cardById = deckCards.stream()
                .collect(Collectors.toMap(Flashcard::getId, Function.identity()));

        Set<UUID> seen = new HashSet<>();
        int correctCount = 0;
        List<QuestionOutcome> outcomes = new ArrayList<>(submittedItems.size());

        for (QuizAnswerInput item : submittedItems) {
            Flashcard card = cardById.get(item.getCardId());
            if (card == null) {
                throw new BadRequestException("INVALID_CARD", "Thẻ không thuộc bộ thẻ này: " + item.getCardId());
            }
            if (!seen.add(card.getId())) {
                throw new BadRequestException("DUPLICATE_CARD", "Câu hỏi bị trùng lặp trong bài nộp");
            }

            String rawAnswer = item.getAnswer() != null ? item.getAnswer().trim() : "";
            boolean isCorrect;
            String userDisplay;
            String correctDisplay;

            if (item.getQuestionType() == FlashcardQuizType.PRONUNCIATION_MC) {
                isCorrect = card.getId().toString().equals(rawAnswer);
                correctDisplay = formatPronunciationLabel(card) + " — " + card.getFrontText();
                userDisplay = resolveMcAnswerDisplay(rawAnswer, cardById);
            } else {
                isCorrect = !rawAnswer.isEmpty()
                        && AnswerNormalizer.normalize(card.getFrontText()).equals(AnswerNormalizer.normalize(rawAnswer));
                correctDisplay = card.getFrontText();
                userDisplay = rawAnswer;
            }

            if (isCorrect) {
                correctCount++;
            }
            outcomes.add(new QuestionOutcome(
                    card.getId(),
                    item.getQuestionType(),
                    card.getFrontText(),
                    card.getPhonetic(),
                    card.getBackMeaning(),
                    isCorrect,
                    userDisplay,
                    correctDisplay
            ));
        }

        int total = submittedItems.size();
        BigDecimal scorePct = BigDecimal.valueOf(correctCount)
                .multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(total), 2, RoundingMode.HALF_UP);
        int threshold = deck.getPassThreshold() != null ? deck.getPassThreshold() : 80;
        boolean passed = scorePct.compareTo(BigDecimal.valueOf(threshold)) >= 0;

        return new GradeSummary(correctCount, total, scorePct, threshold, passed, outcomes);
    }

    private static FlashcardQuizType pickQuestionType(int index, Flashcard card, int total) {
        if (total == 1) {
            return hasUsableExample(card) ? FlashcardQuizType.FILL_BLANK : FlashcardQuizType.PRONUNCIATION_MC;
        }
        return (index % 2 == 0) ? FlashcardQuizType.PRONUNCIATION_MC : FlashcardQuizType.FILL_BLANK;
    }

    private static QuizQuestionItem buildFillBlankQuestion(Flashcard card) {
        String masked = maskWordInSentence(card.getExampleSentence(), card.getFrontText());
        String prompt = masked != null
                ? "Điền từ tiếng Anh thích hợp vào chỗ trống trong câu ví dụ:"
                : "Nhập từ tiếng Anh tương ứng với nghĩa tiếng Việt và gợi ý sau:";
        return new QuizQuestionItem(
                card.getId(),
                FlashcardQuizType.FILL_BLANK,
                prompt,
                masked,
                card.getBackMeaning(),
                card.getPartOfSpeech(),
                card.getPhonetic(),
                List.of()
        );
    }

    private static QuizQuestionItem buildPronunciationMcQuestion(Flashcard target, List<Flashcard> deckCards) {
        String correctLabel = formatPronunciationLabel(target);
        List<QuizOptionItem> options = new ArrayList<>(4);
        options.add(new QuizOptionItem(target.getId().toString(), correctLabel, target.getFrontText()));

        Set<String> usedWords = new HashSet<>();
        usedWords.add(target.getFrontText().trim().toLowerCase(Locale.ROOT));
        Set<String> usedLabels = new HashSet<>();
        usedLabels.add(correctLabel);

        List<Flashcard> peers = new ArrayList<>(deckCards);
        Collections.shuffle(peers);
        for (Flashcard peer : peers) {
            if (options.size() >= 4) {
                break;
            }
            String peerWord = peer.getFrontText().trim().toLowerCase(Locale.ROOT);
            String label = formatPronunciationLabel(peer);
            if (!usedWords.contains(peerWord) && !usedLabels.contains(label)) {
                usedWords.add(peerWord);
                usedLabels.add(label);
                options.add(new QuizOptionItem(peer.getId().toString(), label, peer.getFrontText()));
            }
        }

        List<DistractorWord> fallback = new ArrayList<>(FALLBACK_DISTRACTORS);
        Collections.shuffle(fallback);
        for (DistractorWord d : fallback) {
            if (options.size() >= 4) {
                break;
            }
            String w = d.frontText().toLowerCase(Locale.ROOT);
            String label = d.phonetic() + " (" + d.partOfSpeech() + ")";
            if (!usedWords.contains(w) && !usedLabels.contains(label)) {
                usedWords.add(w);
                usedLabels.add(label);
                options.add(new QuizOptionItem(d.key(), label, d.frontText()));
            }
        }

        Collections.shuffle(options);
        return new QuizQuestionItem(
                target.getId(),
                FlashcardQuizType.PRONUNCIATION_MC,
                "Chọn phiên âm và loại từ phù hợp với nghĩa tiếng Việt sau:",
                null,
                target.getBackMeaning(),
                null,
                null,
                options
        );
    }

    static String maskWordInSentence(String sentence, String word) {
        if (sentence == null || sentence.isBlank() || word == null || word.isBlank()) {
            return null;
        }
        String trimmedWord = word.trim();
        Pattern wordBoundary = Pattern.compile("(?i)\\b" + Pattern.quote(trimmedWord) + "\\b");
        Matcher m = wordBoundary.matcher(sentence);
        if (m.find()) {
            return m.replaceAll("_______");
        }
        int idx = sentence.toLowerCase(Locale.ROOT).indexOf(trimmedWord.toLowerCase(Locale.ROOT));
        if (idx >= 0) {
            return sentence.substring(0, idx) + "_______" + sentence.substring(idx + trimmedWord.length());
        }
        return null;
    }

    private static boolean hasUsableExample(Flashcard card) {
        return maskWordInSentence(card.getExampleSentence(), card.getFrontText()) != null;
    }

    static String formatPronunciationLabel(Flashcard card) {
        String phonetic = card.getPhonetic() != null ? card.getPhonetic().trim() : "";
        String pos = card.getPartOfSpeech() != null ? card.getPartOfSpeech().trim() : "";
        if (!phonetic.isBlank() && !pos.isBlank()) {
            return phonetic + " (" + pos + ")";
        }
        if (!phonetic.isBlank()) {
            return phonetic;
        }
        if (!pos.isBlank()) {
            return card.getFrontText() + " (" + pos + ")";
        }
        return card.getFrontText();
    }

    private static String resolveMcAnswerDisplay(String rawAnswer, Map<UUID, Flashcard> cardById) {
        if (rawAnswer.isBlank()) {
            return "";
        }
        try {
            UUID id = UUID.fromString(rawAnswer);
            Flashcard chosen = cardById.get(id);
            if (chosen != null) {
                return formatPronunciationLabel(chosen) + " — " + chosen.getFrontText();
            }
        } catch (IllegalArgumentException ignored) {
            for (DistractorWord d : FALLBACK_DISTRACTORS) {
                if (d.key().equals(rawAnswer)) {
                    return d.phonetic() + " (" + d.partOfSpeech() + ") — " + d.frontText();
                }
            }
        }
        return rawAnswer;
    }

    private record DistractorWord(String key, String frontText, String phonetic, String partOfSpeech) {
    }

    public record GradeSummary(
            int correctCount,
            int totalQuestions,
            BigDecimal scorePct,
            int passThreshold,
            boolean passed,
            List<QuestionOutcome> outcomes
    ) {
    }
}
