package com.hust.ielts.service.notification;

import com.hust.ielts.entity.Enrollment;
import com.hust.ielts.entity.Exercise;
import com.hust.ielts.entity.User;
import com.hust.ielts.repository.EnrollmentRepository;
import com.hust.ielts.repository.ExerciseRepository;
import com.hust.ielts.repository.UserSubmissionRepository;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Component
@RequiredArgsConstructor
public class DeadlineReminderScheduler {

    private final MailProperties mailProperties;
    private final ExerciseRepository exerciseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final UserSubmissionRepository userSubmissionRepository;
    private final NotificationTriggerService notificationTriggerService;

    @Scheduled(cron = "0 0 * * * *")
    @Transactional
    public void sendUpcomingDeadlineReminders() {
        if (!mailProperties.isDeadlineReminderEnabled()) {
            return;
        }
        LocalDateTime now = LocalDateTime.now();
        List<Exercise> upcoming = exerciseRepository.findByDueDateBetween(now, now.plusHours(24));
        if (upcoming.isEmpty()) {
            return;
        }

        int notified = 0;
        for (Exercise ex : upcoming) {
            List<Enrollment> enrollments = enrollmentRepository
                    .findByCourseIdOrderByEnrollmentDateDesc(ex.getCourse().getId());
            for (Enrollment enr : enrollments) {
                User student = enr.getUser();
                long attempts = userSubmissionRepository.countByUserIdAndExerciseId(student.getId(), ex.getId());
                if (attempts == 0) {
                    notificationTriggerService.notifyDeadlineReminder(student, ex);
                    notified++;
                }
            }
        }
        if (notified > 0) {
            log.info("Queued {} upcoming deadline reminder notifications", notified);
        }
    }
}
