package com.hust.ielts.service.notification;

import com.hust.ielts.entity.Notification;
import com.hust.ielts.enums.NotificationType;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.util.HtmlUtils;

@Component
@RequiredArgsConstructor
public class EmailTemplateBuilder {

    private final MailProperties mailProperties;

    public String buildSubject(Notification notification, String originalRecipientEmail, boolean redirected) {
        String base = "[IELTS HUST] " + notification.getTitle();
        if (redirected && originalRecipientEmail != null && !originalRecipientEmail.isBlank()) {
            return "[DEV -> " + originalRecipientEmail + "] " + base;
        }
        return base;
    }

    public String buildHtml(Notification notification) {
        String recipientName = notification.getRecipient() != null
                ? escape(notification.getRecipient().getFullName())
                : "Học viên";
        String badge = escape(labelForType(notification.getType()));
        String title = escape(notification.getTitle());
        String body = escape(notification.getMessage()).replace("\n", "<br/>");
        String courseLine = notification.getCourse() != null
                ? "<p style=\"margin:0 0 12px;color:#475569;font-size:13px;\">Khóa học: <strong>"
                        + escape(notification.getCourse().getTitle()) + "</strong></p>"
                : "";

        String ctaBlock = "";
        if (notification.getActionUrl() != null && !notification.getActionUrl().isBlank()) {
            String targetUrl = resolveFullUrl(notification.getActionUrl());
            ctaBlock = """
                    <div style="margin:24px 0 8px;">
                      <a href="%s" style="display:inline-block;background:#4E3FA8;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 22px;border-radius:10px;">
                        Mở trên IELTS HUST
                      </a>
                    </div>
                    """.formatted(escape(targetUrl));
        }

        return """
                <!DOCTYPE html>
                <html lang="vi">
                <head><meta charset="UTF-8" /></head>
                <body style="margin:0;padding:0;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
                  <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" style="padding:28px 16px;">
                    <tr>
                      <td align="center">
                        <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" style="max-width:580px;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
                          <tr>
                            <td style="background:linear-gradient(135deg,#4E3FA8,#7C5DFA);padding:20px 28px;color:#ffffff;">
                              <div style="font-size:18px;font-weight:800;letter-spacing:0.3px;">IELTS HUST LMS</div>
                              <div style="font-size:12px;opacity:0.9;margin-top:2px;">Hệ thống học &amp; luyện thi IELTS</div>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding:28px;">
                              <span style="display:inline-block;background:#ede9fe;color:#4E3FA8;font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;text-transform:uppercase;margin-bottom:12px;">
                                %s
                              </span>
                              <p style="margin:0 0 10px;font-size:14px;color:#334155;">Xin chào <strong>%s</strong>,</p>
                              %s
                              <h2 style="margin:0 0 12px;font-size:20px;line-height:1.35;color:#0f172a;">%s</h2>
                              <p style="margin:0;font-size:15px;line-height:1.65;color:#334155;">%s</p>
                              %s
                            </td>
                          </tr>
                          <tr>
                            <td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:16px 28px;font-size:12px;color:#64748b;">
                              Email này được gửi tự động từ IELTS HUST LMS. Bạn có thể bật/tắt thông báo qua email trong mục <strong>Thông báo → Cài đặt nhận Gmail</strong>.
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </body>
                </html>
                """.formatted(badge, recipientName, courseLine, title, body, ctaBlock);
    }

    private String resolveFullUrl(String actionUrl) {
        if (actionUrl.startsWith("http://") || actionUrl.startsWith("https://")) {
            return actionUrl;
        }
        String base = mailProperties.getFrontendUrl() != null ? mailProperties.getFrontendUrl().trim() : "";
        while (base.endsWith("/")) {
            base = base.substring(0, base.length() - 1);
        }
        String path = actionUrl.startsWith("/") ? actionUrl : "/" + actionUrl;
        return base + path;
    }

    private static String escape(String text) {
        return text == null ? "" : HtmlUtils.htmlEscape(text);
    }

    private static String labelForType(NotificationType type) {
        return switch (type) {
            case COURSE_ENROLLED -> "Đăng ký khóa học";
            case SUBMISSION_GRADED -> "Kết quả chấm bài";
            case FINAL_EXAM_UNLOCKED -> "Mở khóa Final Exam";
            case FINAL_EXAM_RESULT -> "Kết quả Final Exam";
            case DEADLINE_REMINDER -> "Nhắc hạn nộp bài";
            case TEACHER_ANNOUNCEMENT -> "Thông báo giảng viên";
            case SYSTEM_ANNOUNCEMENT -> "Thông báo hệ thống";
        };
    }
}
