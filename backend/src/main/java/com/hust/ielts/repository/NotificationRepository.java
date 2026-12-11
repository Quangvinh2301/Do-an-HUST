package com.hust.ielts.repository;

import com.hust.ielts.entity.Notification;
import com.hust.ielts.enums.NotificationType;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationRepository extends JpaRepository<Notification, UUID> {

    Page<Notification> findByRecipientIdOrderByCreatedAtDesc(UUID recipientId, Pageable pageable);

    Page<Notification> findByRecipientIdAndReadFalseOrderByCreatedAtDesc(UUID recipientId, Pageable pageable);

    long countByRecipientIdAndReadFalse(UUID recipientId);

    List<Notification> findByRecipientIdAndReadFalse(UUID recipientId);

    boolean existsByRecipientIdAndTypeAndReferenceId(UUID recipientId, NotificationType type, String referenceId);

    Page<Notification> findBySenderIdOrderByCreatedAtDesc(UUID senderId, Pageable pageable);

    Page<Notification> findBySenderIdIsNotNullOrderByCreatedAtDesc(Pageable pageable);
}
