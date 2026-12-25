package com.hust.ielts.service;

import com.hust.ielts.entity.Notification;
import com.hust.ielts.entity.User;
import com.hust.ielts.enums.NotificationType;
import com.hust.ielts.exception.ForbiddenException;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.NotificationRepository;
import com.hust.ielts.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public record NotificationItem(
            UUID id,
            String title,
            String message,
            NotificationType type,
            String linkUrl,
            boolean read,
            LocalDateTime createdAt
    ) {
        public static NotificationItem from(Notification n) {
            return new NotificationItem(
                    n.getId(),
                    n.getTitle(),
                    n.getMessage(),
                    n.getType(),
                    n.getLinkUrl(),
                    Boolean.TRUE.equals(n.getRead()),
                    n.getCreatedAt()
            );
        }
    }

    public record NotificationListResponse(
            long unreadCount,
            List<NotificationItem> items
    ) {}

    @Transactional
    public void notifyUser(User user, String title, String message, NotificationType type, String linkUrl) {
        if (user == null) return;
        Notification n = new Notification();
        n.setUser(user);
        n.setTitle(title);
        n.setMessage(message);
        n.setType(type != null ? type : NotificationType.SYSTEM);
        n.setLinkUrl(linkUrl);
        n.setRead(false);
        notificationRepository.save(n);
    }

    @Transactional(readOnly = true)
    public NotificationListResponse listForUser(String email) {
        User user = requireUser(email);
        List<NotificationItem> items = notificationRepository
                .findTop30ByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(NotificationItem::from)
                .toList();
        long unread = notificationRepository.countByUserIdAndReadFalse(user.getId());
        return new NotificationListResponse(unread, items);
    }

    @Transactional
    public NotificationItem markRead(UUID id, String email) {
        User user = requireUser(email);
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found: " + id));
        if (!n.getUser().getId().equals(user.getId())) {
            throw new ForbiddenException("Cannot access another user's notification");
        }
        n.setRead(true);
        return NotificationItem.from(notificationRepository.save(n));
    }

    @Transactional
    public void markAllRead(String email) {
        User user = requireUser(email);
        List<Notification> list = notificationRepository.findTop30ByUserIdOrderByCreatedAtDesc(user.getId());
        for (Notification n : list) {
            if (!Boolean.TRUE.equals(n.getRead())) {
                n.setRead(true);
            }
        }
        notificationRepository.saveAll(list);
    }

    private User requireUser(String email) {
        return userRepository.findByEmailAndActiveTrue(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }
}
