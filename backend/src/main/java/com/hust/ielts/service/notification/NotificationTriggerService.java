package com.hust.ielts.service.notification;

import com.hust.ielts.entity.Course;
import com.hust.ielts.entity.Exercise;
import com.hust.ielts.entity.Notification;
import com.hust.ielts.entity.User;
import com.hust.ielts.entity.UserNotificationPreference;
import com.hust.ielts.entity.UserSubmission;
import com.hust.ielts.enums.EmailStatus;
import com.hust.ielts.enums.NotificationType;
import com.hust.ielts.repository.NotificationRepository;
import com.hust.ielts.repository.UserNotificationPreferenceRepository;
import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class NotificationTriggerService {

    private static final DateTimeFormatter DEADLINE_FMT = DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy");

    private final NotificationRepository notificationRepository;
    private final UserNotificationPreferenceRepository preferenceRepository;
    private final MailProperties mailProperties;
    private final ApplicationEventPublisher eventPublisher;

    @Transactional
    public Notification createAndDispatch(
            User recipient,
            User sender,
            Course course,
            NotificationType type,
            String title,
            String message,
            String actionUrl,
            String referenceId,
            boolean requestEmail) {
        if (recipient == null) {
            return null;
        }

        Notification n = new Notification();
        n.setRecipient(recipient);
        n.setSender(sender);
        n.setCourse(course);
        n.setType(type);
        n.setTitle(title);
        n.setMessage(message);
        n.setActionUrl(actionUrl);
        n.setReferenceId(referenceId);
        n.setRead(false);
        n.setEmailRequested(requestEmail);

        boolean shouldDispatch = false;
        if (!requestEmail) {
            n.setEmailStatus(EmailStatus.NONE);
        } else if (!isEmailAllowedByPreference(recipient.getId(), type)) {
            n.setEmailStatus(EmailStatus.SKIPPED);
            n.setEmailError("Học viên đã tắt nhận Gmail cho loại thông báo này");
        } else if (!mailProperties.isEnabled()) {
            n.setEmailStatus(EmailStatus.SKIPPED);
            n.setEmailError("Tính năng gửi Gmail đang tắt (MAIL_ENABLED=false)");
        } else if (isLocalWithoutRedirect(recipient.getEmail())) {
            n.setEmailStatus(EmailStatus.SKIPPED);
            n.setEmailError("Bỏ qua email nội bộ (.local); đặt MAIL_DEV_REDIRECT_TO để test Gmail");
        } else {
            n.setEmailStatus(EmailStatus.PENDING);
            shouldDispatch = true;
        }

        Notification saved = notificationRepository.save(n);
        if (shouldDispatch) {
            eventPublisher.publishEvent(new NotificationEmailEvent(saved.getId()));
        }
        return saved;
    }

    @Transactional
    public void notifyCourseEnrolled(User student, Course course) {
        if (student == null || course == null) {
            return;
        }
        String title = "Đăng ký thành công khóa " + course.getTitle();
        String message = "Chào mừng bạn tham gia khóa học \"" + course.getTitle()
                + "\". Hãy bắt đầu các bài học đầu tiên và hoàn thành bài luyện tập để nâng cao Band IELTS nhé!";
        String actionUrl = "/courses/" + course.getId();
        createAndDispatch(
                student,
                null,
                course,
                NotificationType.COURSE_ENROLLED,
                title,
                message,
                actionUrl,
                "enroll:" + course.getId(),
                true
        );
    }

    @Transactional
    public void notifySubmissionGraded(
            User student,
            UserSubmission submission,
            BigDecimal bandScore,
            String summaryHint) {
        if (student == null || submission == null || submission.getExercise() == null) {
            return;
        }
        Exercise exercise = submission.getExercise();
        String scoreText = bandScore != null
                ? "Band " + bandScore.stripTrailingZeros().toPlainString()
                : (submission.getScore() != null
                        ? submission.getScore().stripTrailingZeros().toPlainString() + " điểm"
                        : "Đã hoàn tất chấm");
        String title = "Đã có kết quả: " + exercise.getTitle();
        StringBuilder body = new StringBuilder();
        body.append("Bài làm lần ").append(submission.getAttemptNumber())
                .append(" của bạn cho bài \"").append(exercise.getTitle())
                .append("\" đã được chấm: ").append(scoreText).append(".");
        if (summaryHint != null && !summaryHint.isBlank()) {
            body.append("\nNhận xét tóm tắt: ").append(summaryHint.trim());
        }
        createAndDispatch(
                student,
                null,
                exercise.getCourse(),
                NotificationType.SUBMISSION_GRADED,
                title,
                body.toString(),
                "/submissions/" + submission.getId(),
                "submission:" + submission.getId(),
                true
        );
    }

    @Transactional
    public void notifyFinalExamUnlocked(User student, Course course, UUID sectionId) {
        if (student == null || course == null) {
            return;
        }
        String refId = "final-exam-unlock:" + course.getId();
        if (notificationRepository.existsByRecipientIdAndTypeAndReferenceId(
                student.getId(), NotificationType.FINAL_EXAM_UNLOCKED, refId)) {
            return;
        }
        String title = "Bạn đã mở khóa Final Exam — " + course.getTitle();
        String message = "Chúc mừng! Bạn đã hoàn thành toàn bộ bài học bắt buộc trong khóa \""
                + course.getTitle() + "\". Bạn đã đủ điều kiện tham dự bài thi cuối khóa (Final Exam).";
        String actionUrl = sectionId != null
                ? "/learn/" + course.getId() + "/" + sectionId + "/final-test"
                : "/courses/" + course.getId();
        createAndDispatch(
                student,
                null,
                course,
                NotificationType.FINAL_EXAM_UNLOCKED,
                title,
                message,
                actionUrl,
                refId,
                true
        );
    }

    @Transactional
    public void notifyFinalExamResult(
            User student,
            UserSubmission submission,
            BigDecimal bandScore,
            boolean passed) {
        if (student == null || submission == null || submission.getExercise() == null) {
            return;
        }
        Exercise exercise = submission.getExercise();
        Course course = exercise.getCourse();
        String scoreText = bandScore != null
                ? "Band " + bandScore.stripTrailingZeros().toPlainString()
                : (submission.getScore() != null
                        ? submission.getScore().stripTrailingZeros().toPlainString()
                        : "");
        String title = passed
                ? "Chúc mừng bạn ĐẠT Final Exam: " + course.getTitle()
                : "Kết quả Final Exam: " + course.getTitle();
        String message = passed
                ? "Bạn đã hoàn thành Final Exam với kết quả " + scoreText + " và đạt chuẩn hoàn thành khóa học \""
                        + course.getTitle() + "\"!"
                : "Bạn đạt " + scoreText + " trong kỳ thi Final Exam vừa qua (chưa đạt ngưỡng chuẩn). Hãy ôn tập và thử lại nếu còn lượt thi.";
        createAndDispatch(
                student,
                null,
                course,
                NotificationType.FINAL_EXAM_RESULT,
                title,
                message,
                "/submissions/" + submission.getId(),
                "final-exam-result:" + submission.getId(),
                true
        );
    }

    @Transactional
    public void notifyDeadlineReminder(User student, Exercise exercise) {
        if (student == null || exercise == null || exercise.getDueDate() == null) {
            return;
        }
        String refId = "deadline-24h:" + exercise.getId();
        if (notificationRepository.existsByRecipientIdAndTypeAndReferenceId(
                student.getId(), NotificationType.DEADLINE_REMINDER, refId)) {
            return;
        }
        String title = "Nhắc hạn nộp bài: " + exercise.getTitle();
        String message = "Bài tập \"" + exercise.getTitle() + "\" thuộc khóa "
                + exercise.getCourse().getTitle()
                + " sắp hết hạn lúc " + DEADLINE_FMT.format(exercise.getDueDate())
                + ". Hãy hoàn thành và nộp bài đúng hạn nhé!";
        createAndDispatch(
                student,
                null,
                exercise.getCourse(),
                NotificationType.DEADLINE_REMINDER,
                title,
                message,
                "/run/" + exercise.getId(),
                refId,
                true
        );
    }

    public boolean isEmailAllowedByPreference(UUID userId, NotificationType type) {
        UserNotificationPreference pref = preferenceRepository.findByUserId(userId).orElse(null);
        if (pref == null) {
            return true;
        }
        if (!Boolean.TRUE.equals(pref.getEmailEnabled())) {
            return false;
        }
        return switch (type) {
            case SUBMISSION_GRADED, FINAL_EXAM_RESULT -> Boolean.TRUE.equals(pref.getEmailOnGraded());
            case TEACHER_ANNOUNCEMENT, SYSTEM_ANNOUNCEMENT -> Boolean.TRUE.equals(pref.getEmailOnAnnouncement());
            case DEADLINE_REMINDER, FINAL_EXAM_UNLOCKED -> Boolean.TRUE.equals(pref.getEmailOnDeadline());
            case COURSE_ENROLLED -> Boolean.TRUE.equals(pref.getEmailOnEnrollment());
        };
    }

    private boolean isLocalWithoutRedirect(String email) {
        String devRedirect = mailProperties.getDevRedirectTo() != null
                ? mailProperties.getDevRedirectTo().trim()
                : "";
        if (!devRedirect.isBlank()) {
            return false;
        }
        return email == null || email.isBlank() || email.toLowerCase(Locale.ROOT).endsWith(".local");
    }
}
