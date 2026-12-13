package com.hust.ielts.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.hust.ielts.dto.request.AppealSubmissionRequest;
import com.hust.ielts.dto.request.TeacherReviewSubmissionRequest;
import com.hust.ielts.dto.response.MyLearningAnalyticsResponse;
import com.hust.ielts.dto.response.SubmissionDetailResponse;
import com.hust.ielts.entity.Course;
import com.hust.ielts.entity.Exercise;
import com.hust.ielts.entity.Question;
import com.hust.ielts.entity.QuestionAnswer;
import com.hust.ielts.entity.User;
import com.hust.ielts.entity.UserSubmission;
import com.hust.ielts.enums.AppealStatus;
import com.hust.ielts.enums.ExerciseType;
import com.hust.ielts.enums.GradingMethod;
import com.hust.ielts.enums.QuestionType;
import com.hust.ielts.enums.Role;
import com.hust.ielts.enums.SkillType;
import com.hust.ielts.enums.SubmissionStatus;
import com.hust.ielts.exception.ForbiddenException;
import com.hust.ielts.repository.ExerciseRepository;
import com.hust.ielts.repository.LessonProgressRepository;
import com.hust.ielts.repository.QuestionAnswerRepository;
import com.hust.ielts.repository.QuestionOptionRepository;
import com.hust.ielts.repository.StudySessionRepository;
import com.hust.ielts.repository.UserSubmissionRepository;
import com.hust.ielts.service.impl.SubmissionServiceImpl;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class SubmissionAppealAndAnalyticsTest {

    private UserSubmissionRepository submissionRepo;
    private ExerciseRepository exerciseRepo;
    private QuestionAnswerRepository answerRepo;
    private QuestionOptionRepository optionRepo;
    private CourseAccessService accessService;
    private StudySessionRepository sessionRepo;
    private LessonProgressRepository lessonProgressRepo;
    private SubmissionServiceImpl service;

    private User student;
    private User otherStudent;
    private User teacher;
    private Course course;
    private Exercise writingExercise;
    private UserSubmission submission;

    @BeforeEach
    void setUp() {
        submissionRepo = mock(UserSubmissionRepository.class);
        exerciseRepo = mock(ExerciseRepository.class);
        answerRepo = mock(QuestionAnswerRepository.class);
        optionRepo = mock(QuestionOptionRepository.class);
        accessService = mock(CourseAccessService.class);
        sessionRepo = mock(StudySessionRepository.class);
        lessonProgressRepo = mock(LessonProgressRepository.class);

        service = new SubmissionServiceImpl(
                submissionRepo,
                exerciseRepo,
                answerRepo,
                optionRepo,
                accessService,
                sessionRepo,
                lessonProgressRepo);

        student = new User();
        student.setId(UUID.randomUUID());
        student.setEmail("student@hust.edu.vn");
        student.setFullName("Nguyen Van A");
        student.setRole(Role.STUDENT);

        otherStudent = new User();
        otherStudent.setId(UUID.randomUUID());
        otherStudent.setEmail("other@hust.edu.vn");
        otherStudent.setFullName("Tran Van B");
        otherStudent.setRole(Role.STUDENT);

        teacher = new User();
        teacher.setId(UUID.randomUUID());
        teacher.setEmail("teacher@hust.edu.vn");
        teacher.setFullName("IELTS Teacher");
        teacher.setRole(Role.TEACHER);

        course = new Course();
        course.setId(UUID.randomUUID());
        course.setTitle("IELTS Intensive");
        course.setTeacher(teacher);

        writingExercise = new Exercise();
        writingExercise.setId(UUID.randomUUID());
        writingExercise.setTitle("Writing Task 2");
        writingExercise.setCourse(course);
        writingExercise.setExerciseType(ExerciseType.PRACTICE);
        writingExercise.setSkillType(SkillType.WRITING);

        submission = new UserSubmission();
        submission.setId(UUID.randomUUID());
        submission.setUser(student);
        submission.setExercise(writingExercise);
        submission.setAttemptNumber(1);
        submission.setAiScore(new BigDecimal("6.0"));
        submission.setScore(new BigDecimal("6.0"));
        submission.setGradingMethod(GradingMethod.AI);
        submission.setStatus(SubmissionStatus.GRADED);
        submission.setAppealStatus(AppealStatus.NONE);
        submission.setSubmittedAt(LocalDateTime.now());

        when(answerRepo.findBySubmissionId(any())).thenReturn(List.of());
        when(sessionRepo.findFirstBySubmissionIdOrderByCreatedAtDesc(any())).thenReturn(Optional.empty());
    }

    @Test
    void studentCanAppealOwnGradedSubmission_andOtherStudentIsForbidden() {
        when(accessService.requireUserByEmail("student@hust.edu.vn")).thenReturn(student);
        when(accessService.requireUserByEmail("other@hust.edu.vn")).thenReturn(otherStudent);
        when(submissionRepo.findById(submission.getId())).thenReturn(Optional.of(submission));
        when(submissionRepo.save(any(UserSubmission.class))).thenAnswer(inv -> inv.getArgument(0));

        AppealSubmissionRequest req = new AppealSubmissionRequest();
        req.setReason("Em da viet du 280 tu va co vi du cu the nhung AI cham Task Response hoi thap.");

        assertThrows(
                ForbiddenException.class,
                () -> service.appealSubmission(submission.getId(), "other@hust.edu.vn", req));

        SubmissionDetailResponse res = service.appealSubmission(submission.getId(), "student@hust.edu.vn", req);
        assertEquals(AppealStatus.PENDING, res.getAppealStatus());
        assertEquals(req.getReason(), res.getAppealReason());
        assertNotNull(res.getAppealedAt());
    }

    @Test
    void teacherCanResolveAppealAndOverrideBandScore() {
        submission.setAppealStatus(AppealStatus.PENDING);
        submission.setAppealReason("Xin giang vien xem lai tieu chi LR.");

        when(submissionRepo.findById(submission.getId())).thenReturn(Optional.of(submission));
        when(accessService.requireCourseManager(course, "teacher@hust.edu.vn")).thenReturn(teacher);
        when(submissionRepo.save(any(UserSubmission.class))).thenAnswer(inv -> inv.getArgument(0));

        TeacherReviewSubmissionRequest review = new TeacherReviewSubmissionRequest();
        review.setOverrideScore(new BigDecimal("7.0"));
        review.setReviewNote("Bai viet co lap luan ro rang va dung collocation tot, nang len Band 7.0.");

        SubmissionDetailResponse res = service.reviewSubmission(
                submission.getId(), "teacher@hust.edu.vn", review);

        assertEquals(AppealStatus.RESOLVED, res.getAppealStatus());
        assertEquals(new BigDecimal("7.0"), res.getTeacherOverrideScore());
        assertEquals(new BigDecimal("7.0"), res.getAiScore());
        assertEquals("IELTS Teacher", res.getReviewedBy());
        assertNotNull(res.getReviewedAt());
    }

    @Test
    void learningAnalyticsComputesStreakAndWeakestQuestionTypesFirst() {
        when(accessService.requireUserByEmail("student@hust.edu.vn")).thenReturn(student);

        UserSubmission todaySub = new UserSubmission();
        todaySub.setId(UUID.randomUUID());
        todaySub.setStatus(SubmissionStatus.GRADED);
        todaySub.setSubmittedAt(LocalDateTime.now());

        UserSubmission yesterdaySub = new UserSubmission();
        yesterdaySub.setId(UUID.randomUUID());
        yesterdaySub.setStatus(SubmissionStatus.GRADED);
        yesterdaySub.setSubmittedAt(LocalDateTime.now().minusDays(1));

        when(submissionRepo.findByUserIdOrderByCreatedAtDesc(student.getId()))
                .thenReturn(List.of(todaySub, yesterdaySub));
        when(lessonProgressRepo.findByUserId(student.getId())).thenReturn(List.of());
        when(sessionRepo.findByUserIdOrderByStartedAtDesc(student.getId())).thenReturn(List.of());

        Question tfngQ = new Question();
        tfngQ.setQuestionType(QuestionType.TRUE_FALSE_NOT_GIVEN);
        Question mcqQ = new Question();
        mcqQ.setQuestionType(QuestionType.MULTIPLE_CHOICE);

        QuestionAnswer a1 = new QuestionAnswer();
        a1.setQuestion(tfngQ);
        a1.setCorrect(false);
        QuestionAnswer a2 = new QuestionAnswer();
        a2.setQuestion(tfngQ);
        a2.setCorrect(false);
        QuestionAnswer a3 = new QuestionAnswer();
        a3.setQuestion(mcqQ);
        a3.setCorrect(true);

        when(answerRepo.findBySubmissionIdInWithQuestion(any())).thenReturn(List.of(a1, a2, a3));

        MyLearningAnalyticsResponse res = service.getMyLearningAnalytics("student@hust.edu.vn");

        assertEquals(2, res.currentStreakDays());
        assertEquals(2, res.longestStreakDays());
        assertEquals(7, res.last7Days().size());
        assertTrue(res.last7Days().get(6).active());
        assertEquals(2, res.questionTypeStats().size());
        // Weakest question type (0% TFNG) must appear before strongest (100% MCQ)
        assertEquals(QuestionType.TRUE_FALSE_NOT_GIVEN, res.questionTypeStats().get(0).questionType());
        assertEquals(new BigDecimal("0.0"), res.questionTypeStats().get(0).accuracyPct());
        assertEquals(QuestionType.MULTIPLE_CHOICE, res.questionTypeStats().get(1).questionType());
        assertEquals(new BigDecimal("100.0"), res.questionTypeStats().get(1).accuracyPct());
    }
}
