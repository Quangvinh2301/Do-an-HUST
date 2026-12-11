package com.hust.ielts.service.impl;

import com.hust.ielts.dto.request.SendNotificationRequest;
import com.hust.ielts.dto.request.UpdateNotificationPreferenceRequest;
import com.hust.ielts.dto.response.CourseStudentOptionResponse;
import com.hust.ielts.dto.response.NotificationPreferenceResponse;
import com.hust.ielts.dto.response.NotificationResponse;
import com.hust.ielts.dto.response.SendNotificationResultResponse;
import com.hust.ielts.dto.response.UnreadCountResponse;
import com.hust.ielts.entity.Course;
import com.hust.ielts.entity.Enrollment;
import com.hust.ielts.entity.Notification;
import com.hust.ielts.entity.User;
import com.hust.ielts.entity.UserNotificationPreference;
import com.hust.ielts.enums.EmailStatus;
import com.hust.ielts.enums.NotificationTargetScope;
import com.hust.ielts.enums.NotificationType;
import com.hust.ielts.enums.Role;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.exception.ForbiddenException;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.CourseRepository;
import com.hust.ielts.repository.EnrollmentRepository;
import com.hust.ielts.repository.NotificationRepository;
import com.hust.ielts.repository.UserNotificationPreferenceRepository;
import com.hust.ielts.repository.UserRepository;
import com.hust.ielts.service.CourseAccessService;
import com.hust.ielts.service.NotificationService;
import com.hust.ielts.service.notification.MailProperties;
import com.hust.ielts.service.notification.NotificationEmailListener;
import com.hust.ielts.service.notification.NotificationTriggerService;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserNotificationPreferenceRepository preferenceRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;
    private final CourseAccessService courseAccessService;
    private final NotificationTriggerService triggerService;
    private final NotificationEmailListener emailListener;
    private final MailProperties mailProperties;

    @Override
    @Transactional(readOnly = true)
    public Page<NotificationResponse> listMine(String email, Boolean unreadOnly, Pageable pageable) {
        User user = courseAccessService.requireUserByEmail(email);
        Page<Notification> page = Boolean.TRUE.equals(unreadOnly)
                ? notificationRepository.findByRecipientIdAndReadFalseOrderByCreatedAtDesc(user.getId(), pageable)
                : notificationRepository.findByRecipientIdOrderByCreatedAtDesc(user.getId(), pageable);
        return page.map(NotificationResponse::from);
    }

    @Override
    @Transactional(readOnly = true)
    public UnreadCountResponse getUnreadCount(String email) {
        User user = courseAccessService.requireUserByEmail(email);
        return new UnreadCountResponse(notificationRepository.countByRecipientIdAndReadFalse(user.getId()));
    }

    @Override
    public NotificationResponse markRead(UUID id, String email) {
        User user = courseAccessService.requireUserByEmail(email);
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found: " + id));
        if (!n.getRecipient().getId().equals(user.getId())) {
            throw new ForbiddenException("Bạn không có quyền truy cập thông báo này");
        }
        if (!Boolean.TRUE.equals(n.getRead())) {
            n.setRead(true);
            n.setReadAt(LocalDateTime.now());
            n = notificationRepository.save(n);
        }
        return NotificationResponse.from(n);
    }

    @Override
    public UnreadCountResponse markAllRead(String email) {
        User user = courseAccessService.requireUserByEmail(email);
        List<Notification> unread = notificationRepository.findByRecipientIdAndReadFalse(user.getId());
        if (!unread.isEmpty()) {
            LocalDateTime now = LocalDateTime.now();
            for (Notification n : unread) {
                n.setRead(true);
                n.setReadAt(now);
            }
            notificationRepository.saveAll(unread);
        }
        return new UnreadCountResponse(0L);
    }

    @Override
    public void deleteMine(UUID id, String email) {
        User user = courseAccessService.requireUserByEmail(email);
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found: " + id));
        if (!n.getRecipient().getId().equals(user.getId())) {
            throw new ForbiddenException("Bạn không có quyền xóa thông báo này");
        }
        notificationRepository.delete(n);
    }

    @Override
    @Transactional(readOnly = true)
    public NotificationPreferenceResponse getPreferences(String email) {
        User user = courseAccessService.requireUserByEmail(email);
        UserNotificationPreference pref = preferenceRepository.findByUserId(user.getId())
                .orElseGet(() -> defaultPreference(user));
        return NotificationPreferenceResponse.from(pref, mailProperties.isEnabled());
    }

    @Override
    public NotificationPreferenceResponse updatePreferences(String email, UpdateNotificationPreferenceRequest req) {
        User user = courseAccessService.requireUserByEmail(email);
        UserNotificationPreference pref = preferenceRepository.findByUserId(user.getId())
                .orElseGet(() -> defaultPreference(user));
        if (req.getEmailEnabled() != null) pref.setEmailEnabled(req.getEmailEnabled());
        if (req.getEmailOnGraded() != null) pref.setEmailOnGraded(req.getEmailOnGraded());
        if (req.getEmailOnAnnouncement() != null) pref.setEmailOnAnnouncement(req.getEmailOnAnnouncement());
        if (req.getEmailOnDeadline() != null) pref.setEmailOnDeadline(req.getEmailOnDeadline());
        if (req.getEmailOnEnrollment() != null) pref.setEmailOnEnrollment(req.getEmailOnEnrollment());
        return NotificationPreferenceResponse.from(preferenceRepository.save(pref), mailProperties.isEnabled());
    }

    @Override
    public SendNotificationResultResponse sendManual(String senderEmail, SendNotificationRequest request) {
        User sender = requireTeacherOrAdmin(senderEmail);
        boolean isAdmin = sender.getRole() == Role.ADMIN;

        Course course = null;
        if (request.getCourseId() != null) {
            course = courseRepository.findById(request.getCourseId())
                    .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + request.getCourseId()));
            if (!isAdmin && !course.getTeacher().getId().equals(sender.getId())) {
                throw new ForbiddenException("Giảng viên chỉ có thể gửi thông báo cho khóa học mình phụ trách");
            }
        }

        List<User> recipients = resolveRecipients(sender, isAdmin, course, request);
        if (recipients.isEmpty()) {
            throw new BadRequestException("NO_RECIPIENTS", "Không tìm thấy học viên nào để gửi thông báo");
        }

        NotificationType type = isAdmin && request.getTargetScope() == NotificationTargetScope.ALL_STUDENTS
                ? NotificationType.SYSTEM_ANNOUNCEMENT
                : NotificationType.TEACHER_ANNOUNCEMENT;
        String actionUrl = resolveActionUrl(request.getActionUrl(), course);
        String batchRef = "manual:" + UUID.randomUUID();

        List<NotificationResponse> created = new ArrayList<>(recipients.size());
        int queued = 0;
        int skipped = 0;

        for (User recipient : recipients) {
            Notification saved = triggerService.createAndDispatch(
                    recipient,
                    sender,
                    course,
                    type,
                    request.getTitle().trim(),
                    request.getMessage().trim(),
                    actionUrl,
                    batchRef,
                    request.isSendEmail()
            );
            if (saved != null) {
                created.add(NotificationResponse.from(saved));
                if (saved.getEmailStatus() == EmailStatus.PENDING) {
                    queued++;
                } else if (request.isSendEmail()) {
                    skipped++;
                }
            }
        }

        return new SendNotificationResultResponse(created.size(), queued, skipped, created);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<NotificationResponse> listSent(String requesterEmail, Pageable pageable) {
        User requester = requireTeacherOrAdmin(requesterEmail);
        Page<Notification> page = requester.getRole() == Role.ADMIN
                ? notificationRepository.findBySenderIdIsNotNullOrderByCreatedAtDesc(pageable)
                : notificationRepository.findBySenderIdOrderByCreatedAtDesc(requester.getId(), pageable);
        return page.map(NotificationResponse::from);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CourseStudentOptionResponse> listCourseStudents(UUID courseId, String requesterEmail) {
        User requester = requireTeacherOrAdmin(requesterEmail);
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));
        if (requester.getRole() != Role.ADMIN && !course.getTeacher().getId().equals(requester.getId())) {
            throw new ForbiddenException("Bạn không có quyền xem danh sách học viên của khóa học này");
        }
        return enrollmentRepository.findByCourseIdOrderByEnrollmentDateDesc(courseId).stream()
                .map(e -> new CourseStudentOptionResponse(
                        e.getUser().getId(),
                        e.getUser().getFullName(),
                        e.getUser().getEmail(),
                        e.getProgressPercentage()
                ))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CourseStudentOptionResponse> listAllStudents(String requesterEmail) {
        User requester = requireTeacherOrAdmin(requesterEmail);
        if (requester.getRole() != Role.ADMIN) {
            throw new ForbiddenException("Chỉ Admin mới có quyền xem toàn bộ học viên hệ thống");
        }
        return userRepository.findByRoleAndActiveTrueOrderByFullNameAsc(Role.STUDENT).stream()
                .map(u -> new CourseStudentOptionResponse(u.getId(), u.getFullName(), u.getEmail(), null))
                .toList();
    }

    @Override
    public NotificationResponse retryEmail(UUID notificationId, String requesterEmail) {
        User requester = requireTeacherOrAdmin(requesterEmail);
        Notification n = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found: " + notificationId));
        boolean isAdmin = requester.getRole() == Role.ADMIN;
        boolean isSender = n.getSender() != null && n.getSender().getId().equals(requester.getId());
        boolean isCourseTeacher = n.getCourse() != null && n.getCourse().getTeacher().getId().equals(requester.getId());
        if (!isAdmin && !isSender && !isCourseTeacher) {
            throw new ForbiddenException("Bạn không có quyền gửi lại email cho thông báo này");
        }
        n.setEmailRequested(true);
        n.setEmailStatus(EmailStatus.PENDING);
        n.setEmailError(null);
        notificationRepository.saveAndFlush(n);

        emailListener.dispatchEmailNow(n.getId());
        Notification updated = notificationRepository.findById(n.getId()).orElse(n);
        return NotificationResponse.from(updated);
    }

    private User requireTeacherOrAdmin(String email) {
        User user = courseAccessService.requireUserByEmail(email);
        if (user.getRole() != Role.TEACHER && user.getRole() != Role.ADMIN) {
            throw new ForbiddenException("Chỉ Giảng viên hoặc Admin mới được thực hiện thao tác này");
        }
        return user;
    }

    private List<User> resolveRecipients(
            User sender,
            boolean isAdmin,
            Course course,
            SendNotificationRequest request) {
        NotificationTargetScope scope = request.getTargetScope();
        Map<UUID, User> uniqueUsers = new LinkedHashMap<>();

        if (scope == NotificationTargetScope.ALL_STUDENTS) {
            if (!isAdmin) {
                throw new ForbiddenException("Chỉ Admin mới có quyền gửi thông báo toàn hệ thống");
            }
            for (User u : userRepository.findByRoleAndActiveTrueOrderByFullNameAsc(Role.STUDENT)) {
                uniqueUsers.put(u.getId(), u);
            }
            return List.copyOf(uniqueUsers.values());
        }

        if (scope == NotificationTargetScope.COURSE_STUDENTS) {
            if (course == null) {
                throw new BadRequestException("COURSE_REQUIRED", "Vui lòng chọn khóa học để gửi thông báo");
            }
            for (Enrollment enr : enrollmentRepository.findByCourseIdOrderByEnrollmentDateDesc(course.getId())) {
                uniqueUsers.put(enr.getUser().getId(), enr.getUser());
            }
            return List.copyOf(uniqueUsers.values());
        }

        // SPECIFIC_USERS
        List<UUID> ids = request.getRecipientIds();
        if (ids == null || ids.isEmpty()) {
            throw new BadRequestException("RECIPIENTS_REQUIRED", "Vui lòng chọn ít nhất một học viên");
        }
        if (!isAdmin && course == null) {
            throw new BadRequestException("COURSE_REQUIRED", "Giảng viên cần chọn khóa học khi gửi cho học viên");
        }
        if (course != null) {
            Map<UUID, User> enrolledMap = new LinkedHashMap<>();
            for (Enrollment enr : enrollmentRepository.findByCourseIdOrderByEnrollmentDateDesc(course.getId())) {
                enrolledMap.put(enr.getUser().getId(), enr.getUser());
            }
            for (UUID uid : ids) {
                User enrolledUser = enrolledMap.get(uid);
                if (enrolledUser == null && !isAdmin) {
                    throw new ForbiddenException("Học viên " + uid + " chưa đăng ký khóa học của bạn");
                }
                if (enrolledUser != null) {
                    uniqueUsers.put(enrolledUser.getId(), enrolledUser);
                } else {
                    userRepository.findById(uid).ifPresent(u -> uniqueUsers.put(u.getId(), u));
                }
            }
        } else {
            for (User u : userRepository.findAllById(ids)) {
                uniqueUsers.put(u.getId(), u);
            }
        }
        return List.copyOf(uniqueUsers.values());
    }

    private static String resolveActionUrl(String rawUrl, Course course) {
        if (rawUrl != null && !rawUrl.isBlank()) {
            return rawUrl.trim();
        }
        if (course != null) {
            return "/courses/" + course.getId();
        }
        return "/notifications";
    }

    private static UserNotificationPreference defaultPreference(User user) {
        UserNotificationPreference p = new UserNotificationPreference();
        p.setUser(user);
        p.setEmailEnabled(true);
        p.setEmailOnGraded(true);
        p.setEmailOnAnnouncement(true);
        p.setEmailOnDeadline(true);
        p.setEmailOnEnrollment(true);
        return p;
    }
}
