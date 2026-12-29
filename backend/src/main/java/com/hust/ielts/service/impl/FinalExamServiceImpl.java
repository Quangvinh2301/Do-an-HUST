package com.hust.ielts.service.impl;

import com.hust.ielts.dto.response.ExercisePracticeResponse;
import com.hust.ielts.dto.response.ExerciseSummaryResponse;
import com.hust.ielts.dto.response.FinalExamSessionResponse;
import com.hust.ielts.dto.response.FinalExamStatusResponse;
import com.hust.ielts.entity.Course;
import com.hust.ielts.entity.Enrollment;
import com.hust.ielts.entity.Exercise;
import com.hust.ielts.entity.FinalExamSession;
import com.hust.ielts.entity.User;
import com.hust.ielts.entity.UserSubmission;
import com.hust.ielts.enums.ExerciseType;
import com.hust.ielts.enums.LessonProgressStatus;
import com.hust.ielts.enums.SubmissionStatus;
import com.hust.ielts.exception.ConflictException;
import com.hust.ielts.exception.ForbiddenException;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.CourseRepository;
import com.hust.ielts.repository.EnrollmentRepository;
import com.hust.ielts.repository.ExerciseRepository;
import com.hust.ielts.repository.FinalExamSessionRepository;
import com.hust.ielts.repository.LessonProgressRepository;
import com.hust.ielts.repository.LessonRepository;
import com.hust.ielts.repository.UserSubmissionRepository;
import com.hust.ielts.service.CourseAccessService;
import com.hust.ielts.service.ExerciseService;
import com.hust.ielts.service.FinalExamService;
import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class FinalExamServiceImpl implements FinalExamService {

    private static final int DEFAULT_FINAL_EXAM_MINUTES = 60;
    private static final BigDecimal MAX_BAND = BigDecimal.valueOf(9);

    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final ExerciseRepository exerciseRepository;
    private final LessonRepository lessonRepository;
    private final LessonProgressRepository lessonProgressRepository;
    private final UserSubmissionRepository userSubmissionRepository;
    private final FinalExamSessionRepository finalExamSessionRepository;
    private final CourseAccessService courseAccessService;
    private final ExerciseService exerciseService;
    private final ExerciseSummarySupport exerciseSummarySupport;
    private final CourseProgressCalculator courseProgressCalculator;

    public FinalExamServiceImpl(
            CourseRepository courseRepository,
            EnrollmentRepository enrollmentRepository,
            ExerciseRepository exerciseRepository,
            LessonRepository lessonRepository,
            LessonProgressRepository lessonProgressRepository,
            UserSubmissionRepository userSubmissionRepository,
            FinalExamSessionRepository finalExamSessionRepository,
            CourseAccessService courseAccessService,
            ExerciseService exerciseService,
            ExerciseSummarySupport exerciseSummarySupport) {
        this(courseRepository, enrollmentRepository, exerciseRepository, lessonRepository,
                lessonProgressRepository, userSubmissionRepository, finalExamSessionRepository,
                courseAccessService, exerciseService, exerciseSummarySupport, null);
    }

    @Autowired
    public FinalExamServiceImpl(
            CourseRepository courseRepository,
            EnrollmentRepository enrollmentRepository,
            ExerciseRepository exerciseRepository,
            LessonRepository lessonRepository,
            LessonProgressRepository lessonProgressRepository,
            UserSubmissionRepository userSubmissionRepository,
            FinalExamSessionRepository finalExamSessionRepository,
            CourseAccessService courseAccessService,
            ExerciseService exerciseService,
            ExerciseSummarySupport exerciseSummarySupport,
            CourseProgressCalculator courseProgressCalculator) {
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.exerciseRepository = exerciseRepository;
        this.lessonRepository = lessonRepository;
        this.lessonProgressRepository = lessonProgressRepository;
        this.userSubmissionRepository = userSubmissionRepository;
        this.finalExamSessionRepository = finalExamSessionRepository;
        this.courseAccessService = courseAccessService;
        this.exerciseService = exerciseService;
        this.exerciseSummarySupport = exerciseSummarySupport;
        this.courseProgressCalculator = courseProgressCalculator;
    }

    @Override
    @Transactional(readOnly = true)
    public FinalExamStatusResponse getStatus(UUID courseId, String email) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));
        User user = courseAccessService.requireUserByEmail(email);
        Optional<Enrollment> enrollmentOpt = enrollmentRepository.findByUserIdAndCourseId(user.getId(), courseId);

        List<Exercise> finalExams = exerciseRepository
                .findByCourseIdAndExerciseTypeOrderByOrderingAsc(courseId, ExerciseType.FINAL_EXAM);
        Exercise finalExam = finalExams.isEmpty() ? null : finalExams.get(0);

        long totalLessons = lessonRepository.countBySectionCourseId(courseId);
        long completedLessons = enrollmentOpt.isPresent()
                ? lessonProgressRepository.countByUserIdAndLessonSectionCourseIdAndStatus(
                        user.getId(), courseId, LessonProgressStatus.COMPLETED)
                : 0L;
        long remainingLessons = Math.max(0L, totalLessons - completedLessons);

        CourseProgressCalculator.DeckStats deckStats = (enrollmentOpt.isPresent() && courseProgressCalculator != null)
                ? courseProgressCalculator.getCourseDeckStats(user.getId(), courseId)
                : new CourseProgressCalculator.DeckStats(0L, 0L, List.of());
        boolean decksCompleted = deckStats.totalMandatoryDecks() == 0
                || deckStats.completedDecks() >= deckStats.totalMandatoryDecks();

        boolean enrolled = enrollmentOpt.isPresent();
        boolean eligible = enrolled
                && finalExam != null
                && (totalLessons == 0 || completedLessons >= totalLessons)
                && decksCompleted;

        ExerciseSummaryResponse summary = finalExam != null
                ? exerciseSummarySupport.toSummary(finalExam, user.getId())
                : null;
        BigDecimal threshold = resolvePassThreshold(finalExam, course);

        FinalExamSessionResponse activeSession = null;
        if (enrolled && finalExam != null) {
            activeSession = resolveActiveSession(user.getId(), finalExam.getId(), LocalDateTime.now(), null);
        }

        return new FinalExamStatusResponse(
                courseId,
                summary,
                enrolled,
                eligible,
                completedLessons,
                totalLessons,
                remainingLessons,
                summary != null ? summary.getAttemptsUsed() : 0L,
                finalExam != null ? finalExam.getMaxAttempts() : null,
                threshold,
                enrollmentOpt.map(Enrollment::getFinalExamScore).orElse(null),
                enrollmentOpt.map(e -> Boolean.TRUE.equals(e.getPassed())).orElse(false),
                activeSession
        );
    }

    @Override
    public FinalExamSessionResponse start(UUID courseId, String email) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));
        User student = courseAccessService.requireStudent(email);
        courseAccessService.requireEnrolled(courseId, student);

        List<Exercise> finalExams = exerciseRepository
                .findByCourseIdAndExerciseTypeOrderByOrderingAsc(courseId, ExerciseType.FINAL_EXAM);
        if (finalExams.isEmpty()) {
            throw new ResourceNotFoundException("Final exam not found for course: " + courseId);
        }
        Exercise finalExam = finalExams.get(0);

        long totalLessons = lessonRepository.countBySectionCourseId(courseId);
        long completedLessons = lessonProgressRepository.countByUserIdAndLessonSectionCourseIdAndStatus(
                student.getId(), courseId, LessonProgressStatus.COMPLETED);
        if (totalLessons > 0 && completedLessons < totalLessons) {
            throw new ForbiddenException("Complete all course lessons before starting the final exam");
        }
        if (courseProgressCalculator != null) {
            CourseProgressCalculator.DeckStats deckStats =
                    courseProgressCalculator.getCourseDeckStats(student.getId(), courseId);
            if (deckStats.totalMandatoryDecks() > 0 && deckStats.completedDecks() < deckStats.totalMandatoryDecks()) {
                throw new ForbiddenException("Complete all mandatory flashcard decks before starting the final exam");
            }
        }

        if (finalExam.getMaxAttempts() != null && finalExam.getMaxAttempts() > 0) {
            long attemptsUsed = userSubmissionRepository.countByUserIdAndExerciseIdAndStatusNot(
                    student.getId(), finalExam.getId(), SubmissionStatus.FAILED);
            if (attemptsUsed >= finalExam.getMaxAttempts()) {
                throw new ConflictException("MAX_ATTEMPTS_REACHED",
                        "Maximum attempts (" + finalExam.getMaxAttempts() + ") reached for final exam");
            }
        }

        LocalDateTime now = LocalDateTime.now();
        FinalExamSessionResponse existingActive = resolveActiveSession(student.getId(), finalExam.getId(), now, null);
        if (existingActive != null) {
            ExercisePracticeResponse practice = exerciseService.getForPractice(finalExam.getId(), email);
            return new FinalExamSessionResponse(
                    existingActive.getSessionId(),
                    existingActive.getCourseId(),
                    existingActive.getExerciseId(),
                    existingActive.getStartedAt(),
                    existingActive.getExpiresAt(),
                    existingActive.getRemainingSeconds(),
                    practice
            );
        }

        int rawTimeLimit = (finalExam.getTimeLimit() != null && finalExam.getTimeLimit() > 0)
                ? finalExam.getTimeLimit()
                : DEFAULT_FINAL_EXAM_MINUTES;
        // Defensive conversion if a legacy record stored seconds (> 300) instead of minutes
        int durationMinutes = rawTimeLimit > 300 ? Math.max(1, rawTimeLimit / 60) : rawTimeLimit;

        FinalExamSession session = new FinalExamSession();
        session.setUser(student);
        session.setCourse(course);
        session.setExercise(finalExam);
        session.setStartedAt(now);
        session.setExpiresAt(now.plusMinutes(durationMinutes));
        FinalExamSession saved = finalExamSessionRepository.save(session);

        ExercisePracticeResponse practice = exerciseService.getForPractice(finalExam.getId(), email);
        long remaining = Math.max(0L, Duration.between(now, saved.getExpiresAt()).getSeconds());
        return new FinalExamSessionResponse(
                saved.getId(),
                courseId,
                finalExam.getId(),
                saved.getStartedAt(),
                saved.getExpiresAt(),
                remaining,
                practice
        );
    }

    @Override
    @Transactional(readOnly = true)
    public FinalExamSession requireActiveSession(UUID userId, Exercise finalExam) {
        FinalExamSession session = finalExamSessionRepository
                .findFirstByUserIdAndExerciseIdAndSubmittedAtIsNullOrderByStartedAtDesc(userId, finalExam.getId())
                .orElseThrow(() -> new ForbiddenException("Start a final exam session before submitting"));

        if (!session.getExpiresAt().isAfter(LocalDateTime.now())) {
            throw new ForbiddenException("Final exam session has expired");
        }
        return session;
    }

    @Override
    public boolean completeSessionAndUpdateEnrollment(
            FinalExamSession session,
            UserSubmission submission,
            BigDecimal comparableScore,
            BigDecimal bandScore) {
        LocalDateTime now = LocalDateTime.now();
        session.setSubmittedAt(now);
        session.setSubmission(submission);
        finalExamSessionRepository.save(session);

        Course course = session.getCourse();
        Exercise finalExam = session.getExercise();
        Enrollment enrollment = enrollmentRepository
                .findByUserIdAndCourseId(session.getUser().getId(), course.getId())
                .orElseThrow(() -> new ForbiddenException("Enrollment required"));

        BigDecimal threshold = resolvePassThreshold(finalExam, course);
        BigDecimal achieved = (bandScore != null && threshold != null && threshold.compareTo(MAX_BAND) <= 0)
                ? bandScore
                : comparableScore;

        if (achieved != null && (enrollment.getFinalExamScore() == null
                || achieved.compareTo(enrollment.getFinalExamScore()) > 0)) {
            enrollment.setFinalExamScore(achieved);
        }

        boolean passed = threshold == null || (achieved != null && achieved.compareTo(threshold) >= 0);
        if (passed) {
            enrollment.setPassed(true);
            if (enrollment.getCompletionDate() == null) {
                enrollment.setCompletionDate(now);
            }
        }
        enrollmentRepository.save(enrollment);
        return passed;
    }

    private FinalExamSessionResponse resolveActiveSession(
            UUID userId, UUID exerciseId, LocalDateTime now, ExercisePracticeResponse practice) {
        Optional<FinalExamSession> sessionOpt = finalExamSessionRepository
                .findFirstByUserIdAndExerciseIdAndSubmittedAtIsNullOrderByStartedAtDesc(userId, exerciseId);
        if (sessionOpt.isEmpty()) {
            return null;
        }
        FinalExamSession session = sessionOpt.get();
        if (!session.getExpiresAt().isAfter(now)) {
            return null;
        }
        long remaining = Math.max(0L, Duration.between(now, session.getExpiresAt()).getSeconds());
        return new FinalExamSessionResponse(
                session.getId(),
                session.getCourse().getId(),
                exerciseId,
                session.getStartedAt(),
                session.getExpiresAt(),
                remaining,
                practice
        );
    }

    private BigDecimal resolvePassThreshold(Exercise finalExam, Course course) {
        if (finalExam != null && finalExam.getPassingScore() != null) {
            return finalExam.getPassingScore();
        }
        return course.getPassThreshold();
    }
}
