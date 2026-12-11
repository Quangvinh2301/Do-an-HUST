package com.hust.ielts.service.notification;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hust.ielts.dto.request.SendNotificationRequest;
import com.hust.ielts.dto.response.SendNotificationResultResponse;
import com.hust.ielts.entity.Course;
import com.hust.ielts.entity.Enrollment;
import com.hust.ielts.entity.Notification;
import com.hust.ielts.entity.User;
import com.hust.ielts.entity.UserNotificationPreference;
import com.hust.ielts.enums.EmailStatus;
import com.hust.ielts.enums.NotificationTargetScope;
import com.hust.ielts.enums.NotificationType;
import com.hust.ielts.enums.Role;
import com.hust.ielts.exception.ForbiddenException;
import com.hust.ielts.repository.CourseRepository;
import com.hust.ielts.repository.EnrollmentRepository;
import com.hust.ielts.repository.NotificationRepository;
import com.hust.ielts.repository.UserNotificationPreferenceRepository;
import com.hust.ielts.repository.UserRepository;
import com.hust.ielts.service.CourseAccessService;
import com.hust.ielts.service.impl.NotificationServiceImpl;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.transaction.support.TransactionTemplate;

class NotificationFlowTest {

    private NotificationRepository notificationRepository;
    private UserNotificationPreferenceRepository preferenceRepository;
    private CourseRepository courseRepository;
    private EnrollmentRepository enrollmentRepository;
    private UserRepository userRepository;
    private CourseAccessService courseAccessService;
    private ApplicationEventPublisher eventPublisher;
    private MailProperties mailProperties;
    private NotificationTriggerService triggerService;
    private NotificationServiceImpl notificationService;

    private User teacher;
    private User student;
    private Course course;

    @BeforeEach
    void setUp() {
        notificationRepository = mock(NotificationRepository.class);
        preferenceRepository = mock(UserNotificationPreferenceRepository.class);
        courseRepository = mock(CourseRepository.class);
        enrollmentRepository = mock(EnrollmentRepository.class);
        userRepository = mock(UserRepository.class);
        courseAccessService = mock(CourseAccessService.class);
        eventPublisher = mock(ApplicationEventPublisher.class);
        mailProperties = new MailProperties();
        mailProperties.setEnabled(true);

        when(notificationRepository.save(any(Notification.class))).thenAnswer(inv -> {
            Notification n = inv.getArgument(0);
            if (n.getId() == null) {
                n.setId(UUID.randomUUID());
            }
            return n;
        });

        triggerService = new NotificationTriggerService(
                notificationRepository,
                preferenceRepository,
                mailProperties,
                eventPublisher
        );

        NotificationEmailListener emailListener = mock(NotificationEmailListener.class);
        notificationService = new NotificationServiceImpl(
                notificationRepository,
                preferenceRepository,
                courseRepository,
                enrollmentRepository,
                userRepository,
                courseAccessService,
                triggerService,
                emailListener,
                mailProperties
        );

        teacher = new User();
        teacher.setId(UUID.randomUUID());
        teacher.setEmail("teacher@ielts.local");
        teacher.setFullName("Teacher One");
        teacher.setRole(Role.TEACHER);

        student = new User();
        student.setId(UUID.randomUUID());
        student.setEmail("student@gmail.com");
        student.setFullName("Student Real");
        student.setRole(Role.STUDENT);

        course = new Course();
        course.setId(UUID.randomUUID());
        course.setTeacher(teacher);
        course.setTitle("IELTS Intensive");
    }

    @Test
    void skipsEmailWhenUserDisabledPreferenceForGraded() {
        UserNotificationPreference pref = new UserNotificationPreference();
        pref.setUser(student);
        pref.setEmailEnabled(true);
        pref.setEmailOnGraded(false);
        when(preferenceRepository.findByUserId(student.getId())).thenReturn(Optional.of(pref));

        Notification saved = triggerService.createAndDispatch(
                student,
                null,
                course,
                NotificationType.SUBMISSION_GRADED,
                "Graded",
                "Score 7.5",
                "/submissions/1",
                "sub:1",
                true
        );

        assertEquals(EmailStatus.SKIPPED, saved.getEmailStatus());
        verify(eventPublisher, never()).publishEvent(any());
    }

    @Test
    void deduplicatesFinalExamUnlockNotification() {
        when(notificationRepository.existsByRecipientIdAndTypeAndReferenceId(
                eq(student.getId()),
                eq(NotificationType.FINAL_EXAM_UNLOCKED),
                eq("final-exam-unlock:" + course.getId())
        )).thenReturn(true);

        triggerService.notifyFinalExamUnlocked(student, course, UUID.randomUUID());

        verify(notificationRepository, never()).save(any());
    }

    @Test
    void redirectsLocalEmailInDevAndSendsMimeMessage() throws Exception {
        User localStudent = new User();
        localStudent.setId(UUID.randomUUID());
        localStudent.setEmail("student@ielts.local");
        localStudent.setFullName("Seed Student");

        Notification n = new Notification();
        n.setId(UUID.randomUUID());
        n.setRecipient(localStudent);
        n.setCourse(course);
        n.setType(NotificationType.COURSE_ENROLLED);
        n.setTitle("Welcome");
        n.setMessage("Hello!");
        n.setEmailRequested(true);
        n.setEmailStatus(EmailStatus.PENDING);

        mailProperties.setEnabled(true);
        mailProperties.setDevRedirectTo("demo.target@gmail.com");

        when(notificationRepository.findById(n.getId())).thenReturn(Optional.of(n));

        JavaMailSender mailSender = mock(JavaMailSender.class);
        MimeMessage mimeMessage = new MimeMessage((Session) null);
        when(mailSender.createMimeMessage()).thenReturn(mimeMessage);

        @SuppressWarnings("unchecked")
        ObjectProvider<JavaMailSender> provider = mock(ObjectProvider.class);
        when(provider.getIfAvailable()).thenReturn(mailSender);

        TransactionTemplate noOpTx = new TransactionTemplate() {
            @Override
            public <T> T execute(org.springframework.transaction.support.TransactionCallback<T> action) {
                return action.doInTransaction(null);
            }
        };

        EmailTemplateBuilder templateBuilder = new EmailTemplateBuilder(mailProperties);
        NotificationEmailListener listener = new NotificationEmailListener(
                notificationRepository, mailProperties, templateBuilder, provider, noOpTx);
        ReflectionTestUtils.setField(listener, "mailUsername", "sender@gmail.com");

        listener.dispatchEmailNow(n.getId());

        verify(mailSender).send(mimeMessage);
        assertEquals(EmailStatus.SENT, n.getEmailStatus());
        assertNotNull(n.getEmailSentAt());
        assertTrue(mimeMessage.getSubject().startsWith("[DEV -> student@ielts.local]"));
    }

    @Test
    void teacherCannotBroadcastAllStudentsButCanNotifyCourseStudents() {
        when(courseAccessService.requireUserByEmail("teacher@ielts.local")).thenReturn(teacher);
        when(courseRepository.findById(course.getId())).thenReturn(Optional.of(course));

        Enrollment enr = new Enrollment();
        enr.setCourse(course);
        enr.setUser(student);
        when(enrollmentRepository.findByCourseIdOrderByEnrollmentDateDesc(course.getId()))
                .thenReturn(List.of(enr));

        SendNotificationRequest forbiddenReq = new SendNotificationRequest();
        forbiddenReq.setTargetScope(NotificationTargetScope.ALL_STUDENTS);
        forbiddenReq.setTitle("Hi all");
        forbiddenReq.setMessage("Body");
        assertThrows(ForbiddenException.class,
                () -> notificationService.sendManual("teacher@ielts.local", forbiddenReq));

        SendNotificationRequest validReq = new SendNotificationRequest();
        validReq.setTargetScope(NotificationTargetScope.COURSE_STUDENTS);
        validReq.setCourseId(course.getId());
        validReq.setTitle("Class Update");
        validReq.setMessage("New lesson uploaded");
        validReq.setSendEmail(true);

        SendNotificationResultResponse res = notificationService.sendManual("teacher@ielts.local", validReq);
        assertEquals(1, res.recipientCount());
        assertEquals(1, res.emailsQueued());

        ArgumentCaptor<NotificationEmailEvent> eventCaptor = ArgumentCaptor.forClass(NotificationEmailEvent.class);
        verify(eventPublisher).publishEvent(eventCaptor.capture());
        assertNotNull(eventCaptor.getValue().notificationId());
    }
}
