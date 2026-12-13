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
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class FlashcardQuizGenerator {

    public static final int MAX_QUIZ_QUESTIONS = 12;
    private static final long TOKEN_TTL_SECONDS = 4 * 3600L;
    private static final String DEFAULT_SIGNING_SECRET = "ielts-hust-flashcard-quiz-default-signing-secret-2026";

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

    private final byte[] signingKey;

    public FlashcardQuizGenerator() {
        this(DEFAULT_SIGNING_SECRET);
    }

    @Autowired
    public FlashcardQuizGenerator(
            @Value("${app.jwt.secret:" + DEFAULT_SIGNING_SECRET + "}") String signingSecret) {
        String effective = (signingSecret == null || signingSecret.isBlank())
                ? DEFAULT_SIGNING_SECRET
                : signingSecret;
        this.signingKey = effective.getBytes(StandardCharsets.UTF_8);
    }

    public FlashcardQuizResponse generate(FlashcardDeck deck, List<Flashcard> deckCards) {
        if (deckCards == null || deckCards.isEmpty()) {
            throw new BadRequestException("EMPTY_DECK", "Bộ thẻ chưa có từ vựng nào để tạo bài kiểm tra");
        }

        List<Flashcard> pool = new ArrayList<>(deckCards);
        Collections.shuffle(pool);
        int limit = Math.min(pool.size(), MAX_QUIZ_QUESTIONS);
        List<Flashcard> selected = pool.subList(0, limit);

        List<QuizQuestionItem> questions = new ArrayList<>(limit);
        Map<UUID, ExpectedQuestion> expectedMap = new LinkedHashMap<>();

        for (int i = 0; i < selected.size(); i++) {
            Flashcard card = selected.get(i);
            FlashcardQuizType type = pickQuestionType(i, card, selected.size());
            if (type == FlashcardQuizType.FILL_BLANK) {
                questions.add(buildFillBlankQuestion(card));
                expectedMap.put(card.getId(), new ExpectedQuestion(FlashcardQuizType.FILL_BLANK, "", Map.of()));
            } else {
                BuiltMcQuestion built = buildPronunciationMcQuestion(card, deckCards);
                questions.add(built.item());
                expectedMap.put(card.getId(), new ExpectedQuestion(
                        FlashcardQuizType.PRONUNCIATION_MC, built.correctOptionKey(), built.optionDisplays()));
            }
        }

        String quizToken = signQuizToken(deck.getId(), expectedMap);

        return new FlashcardQuizResponse(
                deck.getId(),
                deck.getTitle(),
                deck.getPassThreshold() != null ? deck.getPassThreshold() : 80,
                quizToken,
                questions
        );
    }

    public GradeSummary grade(
            FlashcardDeck deck,
            List<Flashcard> deckCards,
            List<QuizAnswerInput> submittedItems,
            String quizToken) {
        if (deckCards == null || deckCards.isEmpty()) {
            throw new BadRequestException("EMPTY_DECK", "Bộ thẻ chưa có từ vựng nào");
        }
        Map<UUID, ExpectedQuestion> expectedByCard = verifyQuizToken(deck.getId(), quizToken);
        if (submittedItems == null || submittedItems.size() != expectedByCard.size()) {
            throw new BadRequestException(
                    "INVALID_QUIZ_SUBMISSION",
                    "Cần trả lời đủ " + expectedByCard.size() + " câu hỏi của bộ thẻ");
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
            ExpectedQuestion expected = expectedByCard.get(card.getId());
            if (expected == null) {
                throw new BadRequestException("INVALID_CARD", "Thẻ không thuộc đề kiểm tra đã phát: " + card.getId());
            }
            if (!seen.add(card.getId())) {
                throw new BadRequestException("DUPLICATE_CARD", "Câu hỏi bị trùng lặp trong bài nộp");
            }

            // Always grade using the server-issued question type from the signed quizToken, never client input.
            FlashcardQuizType authoritativeType = expected.questionType();
            String rawAnswer = item.getAnswer() != null ? item.getAnswer().trim() : "";
            boolean isCorrect;
            String userDisplay;
            String correctDisplay;

            if (authoritativeType == FlashcardQuizType.PRONUNCIATION_MC) {
                isCorrect = !expected.correctOptionKey().isEmpty()
                        && expected.correctOptionKey().equals(rawAnswer);
                correctDisplay = formatPronunciationLabel(card) + " — " + card.getFrontText();
                userDisplay = expected.optionDisplays().getOrDefault(rawAnswer,
                        resolveMcAnswerDisplay(rawAnswer, cardById));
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
                    authoritativeType,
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

    private String signQuizToken(UUID deckId, Map<UUID, ExpectedQuestion> expectedMap) {
        long exp = Instant.now().getEpochSecond() + TOKEN_TTL_SECONDS;
        StringBuilder sb = new StringBuilder();
        sb.append(deckId).append(';').append(exp);
        for (Map.Entry<UUID, ExpectedQuestion> entry : expectedMap.entrySet()) {
            sb.append(';')
                    .append(entry.getKey())
                    .append('|')
                    .append(entry.getValue().questionType().name())
                    .append('|')
                    .append(entry.getValue().correctOptionKey());
        }
        String payloadB64 = Base64.getUrlEncoder().withoutPadding()
                .encodeToString(sb.toString().getBytes(StandardCharsets.UTF_8));
        String sigB64 = Base64.getUrlEncoder().withoutPadding()
                .encodeToString(hmacSha256(payloadB64));
        return payloadB64 + "." + sigB64;
    }

    private Map<UUID, ExpectedQuestion> verifyQuizToken(UUID deckId, String quizToken) {
        if (quizToken == null || quizToken.isBlank() || !quizToken.contains(".")) {
            throw new BadRequestException("INVALID_QUIZ_TOKEN", "Thiếu hoặc sai mã phiên kiểm tra (quizToken)");
        }
        String[] parts = quizToken.split("\\.", 2);
        byte[] expectedSig = hmacSha256(parts[0]);
        byte[] providedSig;
        try {
            providedSig = Base64.getUrlDecoder().decode(parts[1]);
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("INVALID_QUIZ_TOKEN", "Mã phiên kiểm tra không hợp lệ");
        }
        if (!MessageDigest.isEqual(expectedSig, providedSig)) {
            throw new BadRequestException("INVALID_QUIZ_TOKEN", "Chữ ký mã phiên kiểm tra không hợp lệ");
        }

        String decoded;
        try {
            decoded = new String(Base64.getUrlDecoder().decode(parts[0]), StandardCharsets.UTF_8);
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("INVALID_QUIZ_TOKEN", "Không thể giải mã phiên kiểm tra");
        }

        String[] tokens = decoded.split(";");
        if (tokens.length < 3) {
            throw new BadRequestException("INVALID_QUIZ_TOKEN", "Dữ liệu phiên kiểm tra không hợp lệ");
        }
        if (!deckId.toString().equals(tokens[0])) {
            throw new BadRequestException("INVALID_QUIZ_TOKEN", "Mã phiên kiểm tra không khớp với bộ thẻ");
        }
        long exp;
        try {
            exp = Long.parseLong(tokens[1]);
        } catch (NumberFormatException ex) {
            throw new BadRequestException("INVALID_QUIZ_TOKEN", "Thời hạn phiên kiểm tra không hợp lệ");
        }
        if (Instant.now().getEpochSecond() > exp) {
            throw new BadRequestException("QUIZ_TOKEN_EXPIRED", "Phiên kiểm tra đã hết hạn, vui lòng tạo đề mới");
        }

        Map<UUID, ExpectedQuestion> map = new LinkedHashMap<>();
        for (int i = 2; i < tokens.length; i++) {
            String[] fields = tokens[i].split("\\|", -1);
            if (fields.length != 3) {
                throw new BadRequestException("INVALID_QUIZ_TOKEN", "Cấu trúc câu hỏi trong phiên kiểm tra bị lỗi");
            }
            UUID cardId = UUID.fromString(fields[0]);
            FlashcardQuizType qType = FlashcardQuizType.valueOf(fields[1]);
            map.put(cardId, new ExpectedQuestion(qType, fields[2], Map.of()));
        }
        return map;
    }

    private byte[] hmacSha256(String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(signingKey, "HmacSHA256"));
            return mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException("Unable to compute HMAC-SHA256", ex);
        }
    }

    private static String opaqueOptionKey() {
        return "opt-" + UUID.randomUUID().toString().replace("-", "").substring(0, 10);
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

    private static BuiltMcQuestion buildPronunciationMcQuestion(Flashcard target, List<Flashcard> deckCards) {
        String correctLabel = formatPronunciationLabel(target);
        String correctKey = opaqueOptionKey();
        List<QuizOptionItem> options = new ArrayList<>(4);
        Map<String, String> displays = new HashMap<>();

        options.add(new QuizOptionItem(correctKey, correctLabel, target.getFrontText()));
        displays.put(correctKey, correctLabel + " — " + target.getFrontText());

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
                String key = opaqueOptionKey();
                options.add(new QuizOptionItem(key, label, peer.getFrontText()));
                displays.put(key, label + " — " + peer.getFrontText());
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
                String key = opaqueOptionKey();
                options.add(new QuizOptionItem(key, label, d.frontText()));
                displays.put(key, label + " — " + d.frontText());
            }
        }

        Collections.shuffle(options);
        QuizQuestionItem item = new QuizQuestionItem(
                target.getId(),
                FlashcardQuizType.PRONUNCIATION_MC,
                "Chọn phiên âm và loại từ phù hợp với nghĩa tiếng Việt sau:",
                null,
                target.getBackMeaning(),
                null,
                null,
                options
        );
        return new BuiltMcQuestion(item, correctKey, displays);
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
        return rawAnswer;
    }

    private record ExpectedQuestion(
            FlashcardQuizType questionType,
            String correctOptionKey,
            Map<String, String> optionDisplays
    ) {
    }

    private record BuiltMcQuestion(
            QuizQuestionItem item,
            String correctOptionKey,
            Map<String, String> optionDisplays
    ) {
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
