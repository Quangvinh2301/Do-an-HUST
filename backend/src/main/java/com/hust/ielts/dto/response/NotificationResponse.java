package com.hust.ielts.dto.response;

import com.hust.ielts.entity.Notification;
import com.hust.ielts.enums.EmailStatus;
import com.hust.ielts.enums.NotificationType;
import java.time.LocalDateTime;
import java.util.UUID;

public record NotificationResponse(
        UUID id,
        NotificationType type,
        String title,
        String message,
        String actionUrl,
        UUID courseId,
        String courseTitle,
        String senderName,
        String recipientName,
        String recipientEmail,
        boolean read,
        LocalDateTime readAt,
        boolean emailRequested,
        EmailStatus emailStatus,
        LocalDateTime emailSentAt,
        String emailError,
        LocalDateTime createdAt
) {

    public static NotificationResponse from(Notification n) {
        return new NotificationResponse(
                n.getId(),
                n.getType(),
                n.getTitle(),
                n.getMessage(),
                n.getActionUrl(),
                n.getCourse() != null ? n.getCourse().getId() : null,
                n.getCourse() != null ? n.getCourse().getTitle() : null,
                n.getSender() != null ? n.getSender().getFullName() : "Hệ thống IELTS HUST",
                n.getRecipient() != null ? n.getRecipient().getFullName() : null,
                n.getRecipient() != null ? n.getRecipient().getEmail() : null,
                Boolean.TRUE.equals(n.getRead()),
                n.getReadAt(),
                Boolean.TRUE.equals(n.getEmailRequested()),
                n.getEmailStatus(),
                n.getEmailSentAt(),
                n.getEmailError(),
                n.getCreatedAt()
        );
    }
}
