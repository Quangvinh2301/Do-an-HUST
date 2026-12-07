package com.hust.ielts.service.impl;

import com.hust.ielts.entity.Enrollment;
import com.hust.ielts.entity.FlashcardDeck;
import com.hust.ielts.enums.DeckScope;
import com.hust.ielts.enums.LessonProgressStatus;
import com.hust.ielts.repository.EnrollmentRepository;
import com.hust.ielts.repository.FlashcardDeckRepository;
import com.hust.ielts.repository.FlashcardRepository;
import com.hust.ielts.repository.LessonProgressRepository;
import com.hust.ielts.repository.LessonRepository;
import com.hust.ielts.repository.UserDeckProgressRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
public class CourseProgressCalculator {

    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);

    private final LessonRepository lessonRepository;
    private final LessonProgressRepository lessonProgressRepository;
    private final FlashcardDeckRepository flashcardDeckRepository;
    private final FlashcardRepository flashcardRepository;
    private final UserDeckProgressRepository userDeckProgressRepository;
    private final EnrollmentRepository enrollmentRepository;

    public DeckStats getCourseDeckStats(UUID userId, UUID courseId) {
        List<UUID> mandatoryDeckIds = flashcardDeckRepository
                .findByCourseIdAndPublishedTrueOrderByOrderingAsc(courseId)
                .stream()
                .filter(d -> d.getScope() == DeckScope.COURSE && Boolean.TRUE.equals(d.getMandatory()))
                .filter(d -> flashcardRepository.countByDeckId(d.getId()) > 0)
                .map(FlashcardDeck::getId)
                .toList();

        long completedDecks = (userId == null || mandatoryDeckIds.isEmpty())
                ? 0L
                : userDeckProgressRepository.countByUserIdAndDeckIdInAndCompletedTrue(userId, mandatoryDeckIds);

        return new DeckStats(completedDecks, mandatoryDeckIds.size(), mandatoryDeckIds);
    }

    @Transactional
    public BigDecimal recalculateAndSave(UUID userId, Enrollment enrollment) {
        UUID courseId = enrollment.getCourse().getId();
        long totalLessons = lessonRepository.countBySectionCourseId(courseId);
        long completedLessons = lessonProgressRepository.countByUserIdAndLessonSectionCourseIdAndStatus(
                userId, courseId, LessonProgressStatus.COMPLETED);

        DeckStats deckStats = getCourseDeckStats(userId, courseId);
        long totalItems = totalLessons + deckStats.totalMandatoryDecks();
        BigDecimal courseProgress = BigDecimal.ZERO;
        if (totalItems > 0) {
            courseProgress = BigDecimal.valueOf(completedLessons + deckStats.completedDecks())
                    .multiply(HUNDRED)
                    .divide(BigDecimal.valueOf(totalItems), 2, RoundingMode.HALF_UP);
        }

        enrollment.setProgressPercentage(courseProgress);
        enrollmentRepository.save(enrollment);
        return courseProgress;
    }

    public record DeckStats(long completedDecks, long totalMandatoryDecks, List<UUID> mandatoryDeckIds) {
    }
}
