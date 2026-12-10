package com.hust.ielts.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.hust.ielts.dto.request.ObjectiveSubmissionRequest;
import com.hust.ielts.dto.request.UpdateLessonProgressRequest;
import com.hust.ielts.dto.response.EnrollmentResponse;
import com.hust.ielts.dto.response.FinalExamSessionResponse;
import com.hust.ielts.dto.response.FinalExamStatusResponse;
import com.hust.ielts.dto.response.LessonProgressResponse;
import com.hust.ielts.dto.response.ObjectiveSubmissionResultResponse;
import com.hust.ielts.entity.Course;
import com.hust.ielts.entity.Enrollment;
import com.hust.ielts.entity.Exercise;
import com.hust.ielts.entity.FinalExamSession;
import com.hust.ielts.entity.Lesson;
import com.hust.ielts.entity.Question;
import com.hust.ielts.entity.QuestionOption;
import com.hust.ielts.entity.Section;
import com.hust.ielts.entity.User;
import com.hust.ielts.entity.UserSubmission;
import com.hust.ielts.enums.ExerciseType;
import com.hust.ielts.enums.LessonProgressStatus;
import com.hust.ielts.enums.QuestionType;
import com.hust.ielts.enums.Role;
import com.hust.ielts.enums.SkillType;
import com.hust.ielts.exception.ConflictException;
import com.hust.ielts.exception.ForbiddenException;
import com.hust.ielts.repository.CourseRepository;
import com.hust.ielts.repository.EnrollmentRepository;
import com.hust.ielts.repository.ExerciseRepository;
import com.hust.ielts.repository.FinalExamSessionRepository;
import com.hust.ielts.repository.LessonProgressRepository;
import com.hust.ielts.repository.LessonRepository;
import com.hust.ielts.repository.QuestionAnswerRepository;
import com.hust.ielts.repository.QuestionOptionRepository;
import com.hust.ielts.repository.QuestionRepository;
import com.hust.ielts.repository.SectionRepository;
import com.hust.ielts.repository.UserRepository;
import com.hust.ielts.repository.UserSubmissionRepository;
import com.hust.ielts.service.grading.BandConverter;
import com.hust.ielts.service.grading.ObjectiveAnswerEvaluator;
import com.hust.ielts.service.impl.CourseAccessServiceImpl;
import com.hust.ielts.service.impl.CourseServiceImpl;
import com.hust.ielts.service.impl.ExerciseSummarySupport;
import com.hust.ielts.service.impl.FinalExamServiceImpl;
import com.hust.ielts.service.impl.LessonServiceImpl;
import com.hust.ielts.service.impl.ObjectiveSubmissionServiceImpl;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class CoreLmsFlowTest {

    private UserRepository userRepository;
    private CourseRepository courseRepository;
    private EnrollmentRepository enrollmentRepository;
    private SectionRepository sectionRepository;
    private LessonRepository lessonRepository;
    private LessonProgressRepository lessonProgressRepository;
    private ExerciseRepository exerciseRepository;
    private QuestionRepository questionRepository;
    private QuestionOptionRepository questionOptionRepository;
    private UserSubmissionRepository userSubmissionRepository;
    private QuestionAnswerRepository questionAnswerRepository;
    private FinalExamSessionRepository finalExamSessionRepository;

    private CourseAccessService courseAccessService;
    private ExerciseSummarySupport exerciseSummarySupport;
    private CourseServiceImpl courseService;
    private LessonServiceImpl lessonService;
    private FinalExamServiceImpl finalExamService;
    private ObjectiveSubmissionServiceImpl objectiveSubmissionService;

    private User student;
    private Course course;
    private Section section;
    private Lesson lesson;

    @BeforeEach
    void setUp() {
        userRepository = mock(UserRepository.class);
        courseRepository = mock(CourseRepository.class);
        enrollmentRepository = mock(EnrollmentRepository.class);
        sectionRepository = mock(SectionRepository.class);
        lessonRepository = mock(LessonRepository.class);
        lessonProgressRepository = mock(LessonProgressRepository.class);
        exerciseRepository = mock(ExerciseRepository.class);
        questionRepository = mock(QuestionRepository.class);
        questionOptionRepository = mock(QuestionOptionRepository.class);
        userSubmissionRepository = mock(UserSubmissionRepository.class);
        questionAnswerRepository = mock(QuestionAnswerRepository.class);
        finalExamSessionRepository = mock(FinalExamSessionRepository.class);

        courseAccessService = new CourseAccessServiceImpl(userRepository, enrollmentRepository);
        exerciseSummarySupport = new ExerciseSummarySupport(questionRepository, userSubmissionRepository);
        ExerciseService exerciseService = mock(ExerciseService.class);

        courseService = new CourseServiceImpl(
                courseRepository, userRepository, enrollmentRepository, sectionRepository,
                lessonRepository, lessonProgressRepository, courseAccessService);
        lessonService = new LessonServiceImpl(
                lessonRepository, sectionRepository, lessonProgressRepository, enrollmentRepository,
                exerciseRepository, courseAccessService, exerciseSummarySupport);
        finalExamService = new FinalExamServiceImpl(
                courseRepository, enrollmentRepository, exerciseRepository, lessonRepository,
                lessonProgressRepository, userSubmissionRepository, finalExamSessionRepository,
                courseAccessService, exerciseService, exerciseSummarySupport);
        objectiveSubmissionService = new ObjectiveSubmissionServiceImpl(
                exerciseRepository, questionRepository, questionOptionRepository,
                userSubmissionRepository, questionAnswerRepository, courseAccessService,
                finalExamService, new ObjectiveAnswerEvaluator(), new BandConverter());

        student = new User();
        student.setId(UUID.randomUUID());
        student.setEmail("student@ielts.local");
        student.setRole(Role.STUDENT);
        student.setActive(true);

        course = new Course();
        course.setId(UUID.randomUUID());
        course.setTitle("IELTS Core");
        course.setPassThreshold(new BigDecimal("60.00"));

        section = new Section();
        section.setId(UUID.randomUUID());
        section.setCourse(course);

        lesson = new Lesson();
        lesson.setId(UUID.randomUUID());
        lesson.setSection(section);

        when(userRepository.findByEmailAndActiveTrue("student@ielts.local")).thenReturn(Optional.of(student));
        when(courseRepository.findById(course.getId())).thenReturn(Optional.of(course));
        when(lessonRepository.findById(lesson.getId())).thenReturn(Optional.of(lesson));
    }

    @Test
    void enrollIsIdempotentForExistingEnrollment() {
        Enrollment existing = new Enrollment();
        existing.setId(UUID.randomUUID());
        existing.setUser(student);
        existing.setCourse(course);

        when(enrollmentRepository.findByUserIdAndCourseId(student.getId(), course.getId()))
                .thenReturn(Optional.empty())
                .thenReturn(Optional.of(existing));
        when(enrollmentRepository.saveAndFlush(any(Enrollment.class))).thenAnswer(inv -> {
            Enrollment e = inv.getArgument(0);
            e.setId(existing.getId());
            return e;
        });

        EnrollmentResponse first = courseService.enroll(course.getId(), student.getEmail());
        EnrollmentResponse second = courseService.enroll(course.getId(), student.getEmail());

        assertTrue(first.isCreated());
        assertFalse(second.isCreated());
    }

    @Test
    void updateLessonProgressRecalculatesCoursePercentage() {
        Enrollment enrollment = new Enrollment();
        enrollment.setId(UUID.randomUUID());
        enrollment.setUser(student);
        enrollment.setCourse(course);

        when(enrollmentRepository.findByUserIdAndCourseId(student.getId(), course.getId()))
                .thenReturn(Optional.of(enrollment));
        when(lessonProgressRepository.findByUserIdAndLessonId(student.getId(), lesson.getId()))
                .thenReturn(Optional.empty());
        when(lessonProgressRepository.saveAndFlush(any())).thenAnswer(inv -> inv.getArgument(0));
        when(lessonRepository.countBySectionCourseId(course.getId())).thenReturn(4L);
        when(lessonProgressRepository.countByUserIdAndLessonSectionCourseIdAndStatus(
                student.getId(), course.getId(), LessonProgressStatus.COMPLETED)).thenReturn(2L);

        UpdateLessonProgressRequest req = new UpdateLessonProgressRequest();
        req.setStatus(LessonProgressStatus.COMPLETED);
        req.setWatchedSeconds(120);
        req.setLastPositionSeconds(120);

        LessonProgressResponse response = lessonService.updateProgress(lesson.getId(), student.getEmail(), req);

        assertEquals(new BigDecimal("50.00"), response.getCourseProgressPercentage());
        assertEquals(new BigDecimal("50.00"), enrollment.getProgressPercentage());
        assertNotNull(response.getCompletedAt());
    }

    @Test
    void finalExamRequiresAllLessonsCompletedAndCompletesEnrollmentOnPass() {
        Exercise finalExam = new Exercise();
        finalExam.setId(UUID.randomUUID());
        finalExam.setCourse(course);
        finalExam.setTitle("Course Final Exam");
        finalExam.setExerciseType(ExerciseType.FINAL_EXAM);
        finalExam.setSkillType(SkillType.READING);
        finalExam.setTimeLimit(45);
        finalExam.setMaxAttempts(2);
        finalExam.setPassingScore(new BigDecimal("50.00"));

        Enrollment enrollment = new Enrollment();
        enrollment.setId(UUID.randomUUID());
        enrollment.setUser(student);
        enrollment.setCourse(course);
        enrollment.setPassed(false);

        when(enrollmentRepository.findByUserIdAndCourseId(student.getId(), course.getId()))
                .thenReturn(Optional.of(enrollment));
        when(exerciseRepository.findByCourseIdAndExerciseTypeOrderByOrderingAsc(course.getId(), ExerciseType.FINAL_EXAM))
                .thenReturn(List.of(finalExam));

        // 1 of 2 lessons completed -> locked
        when(lessonRepository.countBySectionCourseId(course.getId())).thenReturn(2L);
        when(lessonProgressRepository.countByUserIdAndLessonSectionCourseIdAndStatus(
                student.getId(), course.getId(), LessonProgressStatus.COMPLETED)).thenReturn(1L);

        FinalExamStatusResponse lockedStatus = finalExamService.getStatus(course.getId(), student.getEmail());
        assertFalse(lockedStatus.isEligible());
        assertThrows(ForbiddenException.class, () -> finalExamService.start(course.getId(), student.getEmail()));

        // All lessons completed -> can start session
        when(lessonProgressRepository.countByUserIdAndLessonSectionCourseIdAndStatus(
                student.getId(), course.getId(), LessonProgressStatus.COMPLETED)).thenReturn(2L);
        when(finalExamSessionRepository.findFirstByUserIdAndExerciseIdAndSubmittedAtIsNullOrderByStartedAtDesc(
                student.getId(), finalExam.getId())).thenReturn(Optional.empty());
        when(finalExamSessionRepository.save(any(FinalExamSession.class))).thenAnswer(inv -> {
            FinalExamSession s = inv.getArgument(0);
            if (s.getId() == null) {
                s.setId(UUID.randomUUID());
            }
            return s;
        });

        FinalExamSessionResponse started = finalExamService.start(course.getId(), student.getEmail());
        assertNotNull(started.getSessionId());
        assertTrue(started.getRemainingSeconds() > 0);

        // Submit passing objective answer for the final exam
        FinalExamSession activeSession = new FinalExamSession();
        activeSession.setId(started.getSessionId());
        activeSession.setUser(student);
        activeSession.setCourse(course);
        activeSession.setExercise(finalExam);
        activeSession.setStartedAt(LocalDateTime.now().minusMinutes(5));
        activeSession.setExpiresAt(LocalDateTime.now().plusMinutes(40));

        Question q = new Question();
        q.setId(UUID.randomUUID());
        q.setExercise(finalExam);
        q.setQuestionText("Main idea?");
        q.setQuestionType(QuestionType.MULTIPLE_CHOICE);
        q.setPoints(BigDecimal.ONE);

        QuestionOption correctOpt = new QuestionOption();
        correctOpt.setId(UUID.randomUUID());
        correctOpt.setQuestion(q);
        correctOpt.setOptionText("Option A");
        correctOpt.setCorrect(true);

        when(exerciseRepository.findById(finalExam.getId())).thenReturn(Optional.of(finalExam));
        when(finalExamSessionRepository.findFirstByUserIdAndExerciseIdAndSubmittedAtIsNullOrderByStartedAtDesc(
                student.getId(), finalExam.getId())).thenReturn(Optional.of(activeSession));
        when(questionRepository.findByExerciseIdOrderByOrderingAsc(finalExam.getId())).thenReturn(List.of(q));
        when(questionOptionRepository.findByQuestionIdInOrderByOrderingAsc(List.of(q.getId())))
                .thenReturn(List.of(correctOpt));
        when(userSubmissionRepository.findByUserIdAndExerciseIdOrderByAttemptNumberDesc(
                student.getId(), finalExam.getId())).thenReturn(Collections.emptyList());
        when(userSubmissionRepository.saveAndFlush(any(UserSubmission.class))).thenAnswer(inv -> {
            UserSubmission sub = inv.getArgument(0);
            sub.setId(UUID.randomUUID());
            return sub;
        });

        ObjectiveSubmissionRequest submitReq = new ObjectiveSubmissionRequest();
        submitReq.setAnswers(Map.of(q.getId().toString(), correctOpt.getId().toString()));

        ObjectiveSubmissionResultResponse result = objectiveSubmissionService.submit(
                finalExam.getId(), student.getEmail(), submitReq);

        assertEquals(new BigDecimal("100.00"), result.getPercentage());
        assertTrue(Boolean.TRUE.equals(result.getPassed()));
        assertTrue(Boolean.TRUE.equals(enrollment.getPassed()));
        assertNotNull(enrollment.getCompletionDate());
        assertNotNull(activeSession.getSubmittedAt());
    }

    @Test
    void objectiveSubmissionRejectsWhenMaxAttemptsReached() {
        Exercise practice = new Exercise();
        practice.setId(UUID.randomUUID());
        practice.setCourse(course);
        practice.setExerciseType(ExerciseType.PRACTICE);
        practice.setSkillType(SkillType.LISTENING);
        practice.setMaxAttempts(1);

        Enrollment enrollment = new Enrollment();
        enrollment.setUser(student);
        enrollment.setCourse(course);

        Question q = new Question();
        q.setId(UUID.randomUUID());
        q.setQuestionType(QuestionType.MULTIPLE_CHOICE);

        UserSubmission prior = new UserSubmission();
        prior.setAttemptNumber(1);

        when(exerciseRepository.findById(practice.getId())).thenReturn(Optional.of(practice));
        when(enrollmentRepository.findByUserIdAndCourseId(student.getId(), course.getId()))
                .thenReturn(Optional.of(enrollment));
        when(questionRepository.findByExerciseIdOrderByOrderingAsc(practice.getId())).thenReturn(List.of(q));
        when(userSubmissionRepository.findByUserIdAndExerciseIdOrderByAttemptNumberDesc(
                student.getId(), practice.getId())).thenReturn(List.of(prior));

        ObjectiveSubmissionRequest req = new ObjectiveSubmissionRequest();
        req.setAnswers(Collections.emptyMap());

        assertThrows(ConflictException.class,
                () -> objectiveSubmissionService.submit(practice.getId(), student.getEmail(), req));
    }
}
