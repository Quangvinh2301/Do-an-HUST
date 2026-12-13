package com.hust.ielts.service.flashcard;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.hust.ielts.dto.request.SubmitFlashcardQuizRequest.QuizAnswerInput;
import com.hust.ielts.dto.response.FlashcardQuizResponse;
import com.hust.ielts.dto.response.FlashcardQuizResponse.QuizQuestionItem;
import com.hust.ielts.entity.Course;
import com.hust.ielts.entity.Enrollment;
import com.hust.ielts.entity.Flashcard;
import com.hust.ielts.entity.FlashcardDeck;
import com.hust.ielts.enums.DeckScope;
import com.hust.ielts.enums.FlashcardQuizType;
import com.hust.ielts.enums.LessonProgressStatus;
import com.hust.ielts.repository.EnrollmentRepository;
import com.hust.ielts.repository.FlashcardDeckRepository;
import com.hust.ielts.repository.FlashcardRepository;
import com.hust.ielts.repository.LessonProgressRepository;
import com.hust.ielts.repository.LessonRepository;
import com.hust.ielts.repository.UserDeckProgressRepository;
import com.hust.ielts.service.flashcard.FlashcardQuizGenerator.GradeSummary;
import com.hust.ielts.service.impl.CourseProgressCalculator;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class FlashcardQuizAndProgressTest {

    private final FlashcardQuizGenerator generator = new FlashcardQuizGenerator();

    private static FlashcardDeck sampleDeck(int threshold) {
        FlashcardDeck deck = new FlashcardDeck();
        deck.setId(UUID.randomUUID());
        deck.setTitle("Environment Vocabulary");
        deck.setTopic("Environment");
        deck.setScope(DeckScope.COURSE);
        deck.setPassThreshold(threshold);
        deck.setMandatory(true);
        deck.setPublished(true);
        return deck;
    }

    private static Flashcard card(FlashcardDeck deck, String word, String phonetic, String pos, String meaning, String example) {
        Flashcard c = new Flashcard();
        c.setId(UUID.randomUUID());
        c.setDeck(deck);
        c.setFrontText(word);
        c.setPhonetic(phonetic);
        c.setPartOfSpeech(pos);
        c.setBackMeaning(meaning);
        c.setExampleSentence(example);
        return c;
    }

    @Test
    void generatesMixedQuizWithFourPronunciationOptionsEvenForTwoCardDeck() {
        FlashcardDeck deck = sampleDeck(80);
        Flashcard c1 = card(deck, "sustainable", "/səˈsteɪ.nə.bəl/", "adj", "bền vững",
                "Cities must build sustainable transport systems.");
        Flashcard c2 = card(deck, "mitigate", "/ˈmɪt.ɪ.ɡeɪt/", "verb", "giảm nhẹ",
                "Green roofs help mitigate urban heat waves.");

        FlashcardQuizResponse quiz = generator.generate(deck, List.of(c1, c2));

        assertEquals(2, quiz.questions().size());
        assertTrue(quiz.questions().stream().anyMatch(q -> q.questionType() == FlashcardQuizType.PRONUNCIATION_MC));
        assertTrue(quiz.questions().stream().anyMatch(q -> q.questionType() == FlashcardQuizType.FILL_BLANK));

        for (QuizQuestionItem q : quiz.questions()) {
            if (q.questionType() == FlashcardQuizType.PRONUNCIATION_MC) {
                assertEquals(4, q.options().size());
                long distinctKeys = q.options().stream().map(o -> o.optionKey()).distinct().count();
                assertEquals(4, distinctKeys);
            } else {
                assertTrue(q.maskedSentence().contains("_______"));
            }
        }
    }

    @Test
    void gradesMcAndFillBlankAndRespectsPassThreshold() {
        FlashcardDeck deck = sampleDeck(80);
        Flashcard c1 = card(deck, "sustainable", "/səˈsteɪ.nə.bəl/", "adj", "bền vững",
                "Cities must build sustainable transport.");
        Flashcard c2 = card(deck, "mitigate", "/ˈmɪt.ɪ.ɡeɪt/", "verb", "giảm nhẹ",
                "Trees mitigate storm impacts.");

        List<Flashcard> cards = List.of(c1, c2);
        FlashcardQuizResponse quiz = generator.generate(deck, cards);

        // Verify opaque optionKey never leaks cardId
        for (QuizQuestionItem q : quiz.questions()) {
            if (q.questionType() == FlashcardQuizType.PRONUNCIATION_MC) {
                assertTrue(q.options().stream().noneMatch(o -> o.optionKey().equals(q.cardId().toString())));
            }
        }

        List<QuizAnswerInput> allCorrect = quiz.questions().stream().map(q -> {
            Flashcard target = q.cardId().equals(c1.getId()) ? c1 : c2;
            if (q.questionType() == FlashcardQuizType.PRONUNCIATION_MC) {
                String correctKey = q.options().stream()
                        .filter(o -> o.speakWord().equalsIgnoreCase(target.getFrontText()))
                        .findFirst()
                        .orElseThrow()
                        .optionKey();
                return new QuizAnswerInput(q.cardId(), q.questionType(), correctKey);
            }
            return new QuizAnswerInput(q.cardId(), q.questionType(), target.getFrontText().toUpperCase());
        }).toList();

        GradeSummary pass = generator.grade(deck, cards, allCorrect, quiz.quizToken());
        assertTrue(pass.passed());
        assertEquals(new BigDecimal("100.00"), pass.scorePct());

        // Forging questionType or passing cardId as answer must fail
        List<QuizAnswerInput> cheated = quiz.questions().stream()
                .map(q -> new QuizAnswerInput(q.cardId(), FlashcardQuizType.PRONUNCIATION_MC, q.cardId().toString()))
                .toList();
        GradeSummary fail = generator.grade(deck, cards, cheated, quiz.quizToken());
        assertFalse(fail.passed());
        assertEquals(new BigDecimal("0.00"), fail.scorePct());
    }

    @Test
    void courseProgressCombinesLessonsAndNonEmptyMandatoryDecks() {
        LessonRepository lessonRepo = mock(LessonRepository.class);
        LessonProgressRepository lessonProgRepo = mock(LessonProgressRepository.class);
        FlashcardDeckRepository deckRepo = mock(FlashcardDeckRepository.class);
        FlashcardRepository cardRepo = mock(FlashcardRepository.class);
        UserDeckProgressRepository deckProgRepo = mock(UserDeckProgressRepository.class);
        EnrollmentRepository enrollmentRepo = mock(EnrollmentRepository.class);

        UUID userId = UUID.randomUUID();
        UUID courseId = UUID.randomUUID();
        Course course = new Course();
        course.setId(courseId);
        Enrollment enrollment = new Enrollment();
        enrollment.setCourse(course);

        FlashcardDeck d1 = sampleDeck(80);
        FlashcardDeck d2 = sampleDeck(80);
        FlashcardDeck emptyDeck = sampleDeck(80);

        when(lessonRepo.countBySectionCourseId(courseId)).thenReturn(4L);
        when(lessonProgRepo.countByUserIdAndLessonSectionCourseIdAndStatus(
                userId, courseId, LessonProgressStatus.COMPLETED)).thenReturn(4L);
        when(deckRepo.findByCourseIdAndPublishedTrueOrderByOrderingAsc(courseId))
                .thenReturn(List.of(d1, d2, emptyDeck));
        when(cardRepo.countByDeckId(d1.getId())).thenReturn(4L);
        when(cardRepo.countByDeckId(d2.getId())).thenReturn(4L);
        when(cardRepo.countByDeckId(emptyDeck.getId())).thenReturn(0L);
        when(deckProgRepo.countByUserIdAndDeckIdInAndCompletedTrue(userId, List.of(d1.getId(), d2.getId())))
                .thenReturn(1L);
        when(enrollmentRepo.save(any(Enrollment.class))).thenAnswer(inv -> inv.getArgument(0));

        CourseProgressCalculator calc = new CourseProgressCalculator(
                lessonRepo, lessonProgRepo, deckRepo, cardRepo, deckProgRepo, enrollmentRepo);

        BigDecimal pct = calc.recalculateAndSave(userId, enrollment);

        // (4 completed lessons + 1 completed deck) / (4 lessons + 2 non-empty mandatory decks) = 5/6 = 83.33%
        assertEquals(new BigDecimal("83.33"), pct);
        assertEquals(new BigDecimal("83.33"), enrollment.getProgressPercentage());
    }
}
