package com.hust.ielts.service;

import com.hust.ielts.dto.request.SendNotificationRequest;
import com.hust.ielts.dto.request.UpdateNotificationPreferenceRequest;
import com.hust.ielts.dto.response.CourseStudentOptionResponse;
import com.hust.ielts.dto.response.NotificationPreferenceResponse;
import com.hust.ielts.dto.response.NotificationResponse;
import com.hust.ielts.dto.response.SendNotificationResultResponse;
import com.hust.ielts.dto.response.UnreadCountResponse;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface NotificationService {

    Page<NotificationResponse> listMine(String email, Boolean unreadOnly, Pageable pageable);

    UnreadCountResponse getUnreadCount(String email);

    NotificationResponse markRead(UUID id, String email);

    UnreadCountResponse markAllRead(String email);

    void deleteMine(UUID id, String email);

    NotificationPreferenceResponse getPreferences(String email);

    NotificationPreferenceResponse updatePreferences(String email, UpdateNotificationPreferenceRequest request);

    SendNotificationResultResponse sendManual(String senderEmail, SendNotificationRequest request);

    Page<NotificationResponse> listSent(String requesterEmail, Pageable pageable);

    List<CourseStudentOptionResponse> listCourseStudents(UUID courseId, String requesterEmail);

    List<CourseStudentOptionResponse> listAllStudents(String requesterEmail);

    NotificationResponse retryEmail(UUID notificationId, String requesterEmail);
}
