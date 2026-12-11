package com.hust.ielts.service.notification;

import com.hust.ielts.entity.Notification;
import com.hust.ielts.enums.EmailStatus;
import com.hust.ielts.repository.NotificationRepository;
import jakarta.mail.internet.MimeMessage;
import java.io.UnsupportedEncodingException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.support.TransactionTemplate;

@Slf4j
@Component
@RequiredArgsConstructor
public class NotificationEmailListener {

    private static final int MAX_ERROR_LENGTH = 500;

    private final NotificationRepository notificationRepository;
    private final MailProperties mailProperties;
    private final EmailTemplateBuilder templateBuilder;
    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final TransactionTemplate transactionTemplate;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void onEmailEvent(NotificationEmailEvent event) {
        if (event == null || event.notificationId() == null) {
            return;
        }
        dispatchEmailNow(event.notificationId());
    }

    public void dispatchEmailNow(UUID notificationId) {
        PreparedEmail prepared = transactionTemplate.execute(status -> {
            Notification n = notificationRepository.findById(notificationId).orElse(null);
            if (n == null) {
                return null;
            }
            if (!Boolean.TRUE.equals(n.getEmailRequested())) {
                return null;
            }
            if (!mailProperties.isEnabled()) {
                markSkipped(n, "Tính năng gửi Gmail đang tắt (MAIL_ENABLED=false)");
                return null;
            }
            JavaMailSender sender = mailSenderProvider.getIfAvailable();
            if (sender == null || mailUsername == null || mailUsername.isBlank()) {
                markSkipped(n, "Chưa cấu hình MAIL_USERNAME / JavaMailSender");
                return null;
            }

            String originalEmail = n.getRecipient() != null ? n.getRecipient().getEmail() : null;
            String devRedirect = mailProperties.getDevRedirectTo() != null
                    ? mailProperties.getDevRedirectTo().trim()
                    : "";
            boolean redirected = false;
            String targetEmail = originalEmail;

            if (!devRedirect.isBlank()) {
                targetEmail = devRedirect;
                redirected = !devRedirect.equalsIgnoreCase(originalEmail);
            } else if (originalEmail == null
                    || originalEmail.isBlank()
                    || originalEmail.toLowerCase(Locale.ROOT).endsWith(".local")) {
                markSkipped(n, "Bỏ qua email nội bộ (.local); đặt MAIL_DEV_REDIRECT_TO để test Gmail");
                return null;
            }

            String subject = templateBuilder.buildSubject(n, originalEmail, redirected);
            String htmlBody = templateBuilder.buildHtml(n);
            return new PreparedEmail(n.getId(), targetEmail, subject, htmlBody, sender);
        });

        if (prepared == null) {
            return;
        }

        try {
            MimeMessage mime = prepared.sender().createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mime, true, StandardCharsets.UTF_8.name());
            try {
                helper.setFrom(mailUsername, mailProperties.getFromName());
            } catch (UnsupportedEncodingException ex) {
                helper.setFrom(mailUsername);
            }
            helper.setTo(prepared.to());
            helper.setSubject(prepared.subject());
            helper.setText(prepared.htmlBody(), true);

            prepared.sender().send(mime);

            transactionTemplate.executeWithoutResult(status ->
                    notificationRepository.findById(prepared.notificationId()).ifPresent(n -> {
                        n.setEmailStatus(EmailStatus.SENT);
                        n.setEmailSentAt(LocalDateTime.now());
                        n.setEmailError(null);
                        notificationRepository.save(n);
                    }));
        } catch (Exception ex) {
            log.warn("Failed sending notification email {}: {}", prepared.notificationId(), ex.getMessage());
            String truncated = truncateError(ex.getMessage());
            transactionTemplate.executeWithoutResult(status ->
                    notificationRepository.findById(prepared.notificationId()).ifPresent(n -> {
                        n.setEmailStatus(EmailStatus.FAILED);
                        n.setEmailError(truncated);
                        notificationRepository.save(n);
                    }));
        }
    }

    private void markSkipped(Notification n, String reason) {
        n.setEmailStatus(EmailStatus.SKIPPED);
        n.setEmailError(reason);
        notificationRepository.save(n);
    }

    private static String truncateError(String message) {
        if (message == null || message.isBlank()) {
            return "SMTP delivery failed";
        }
        return message.length() <= MAX_ERROR_LENGTH
                ? message
                : message.substring(0, MAX_ERROR_LENGTH);
    }

    private record PreparedEmail(
            UUID notificationId,
            String to,
            String subject,
            String htmlBody,
            JavaMailSender sender
    ) {
    }
}
