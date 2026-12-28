package com.hust.ielts.service;

import java.util.List;
import java.util.Map;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

/**
 * Dịch vụ gửi email xác thực thật (OTP đăng ký & đặt lại mật khẩu) qua HTTPS API
 * (Resend hoặc Brevo — không bị chặn cổng SMTP 25 trên Render/Cloud).
 */
@Slf4j
@Service
public class EmailService {

    private final RestClient restClient;

    @Value("${app.mail.resend-api-key:}")
    private String resendApiKey;

    @Value("${app.mail.brevo-api-key:}")
    private String brevoApiKey;

    @Value("${app.mail.from:IELTS HUST AI <noreply@ieltshustlive.app>}")
    private String mailFrom;

    public EmailService() {
        this.restClient = RestClient.create();
    }

    public boolean isConfigured() {
        return hasText(resendApiKey) || hasText(brevoApiKey);
    }

    public void sendVerificationOtp(String toEmail, String fullName, String otpCode) {
        String subject = "[IELTS HUST AI] Mã xác thực tài khoản: " + otpCode;
        String html = buildOtpHtml(
                "Xác thực địa chỉ email của bạn",
                fullName,
                "Cảm ơn bạn đã đăng ký tài khoản tại <strong>IELTS HUST AI</strong>. "
                        + "Vui lòng nhập mã xác thực 6 chữ số dưới đây để kích hoạt tài khoản:",
                otpCode,
                "Mã xác thực có hiệu lực trong <strong>15 phút</strong>. Nếu bạn không thực hiện đăng ký này, hãy bỏ qua email này."
        );
        sendEmail(toEmail, subject, html);
    }

    public void sendPasswordResetOtp(String toEmail, String fullName, String otpCode) {
        String subject = "[IELTS HUST AI] Mã OTP đặt lại mật khẩu: " + otpCode;
        String html = buildOtpHtml(
                "Đặt lại mật khẩu tài khoản",
                fullName,
                "Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn. "
                        + "Vui lòng nhập mã OTP 6 chữ số dưới đây để tiếp tục:",
                otpCode,
                "Mã OTP có hiệu lực trong <strong>15 phút</strong>. Tuyệt đối không chia sẻ mã này cho bất kỳ ai."
        );
        sendEmail(toEmail, subject, html);
    }

    public void sendEduOffice365Otp(String toEmail, String fullName, String otpCode) {
        String subject = "[IELTS HUST AI] Mã đăng nhập Office 365 Sinh viên (.edu): " + otpCode;
        String html = buildOtpHtml(
                "Xác thực tài khoản Office 365 Sinh viên (.edu)",
                fullName,
                "Bạn vừa yêu cầu đăng nhập vào <strong>IELTS HUST AI</strong> bằng email trường học "
                        + "<strong>" + escapeHtml(toEmail) + "</strong>. "
                        + "Vui lòng nhập mã OTP 6 chữ số dưới đây để xác thực hộp thư sinh viên và nhận ưu đãi <strong>+15 lượt chấm AI/tháng</strong>:",
                otpCode,
                "Mã OTP có hiệu lực trong <strong>10 phút</strong> và chỉ dùng 1 lần. Tuyệt đối không chia sẻ mã này cho người khác."
        );
        sendEmail(toEmail, subject, html);
    }

    private void sendEmail(String toEmail, String subject, String html) {
        if (hasText(resendApiKey)) {
            Map<String, Object> body = Map.of(
                    "from", mailFrom.trim(),
                    "to", List.of(toEmail),
                    "subject", subject,
                    "html", html
            );
            restClient.post()
                    .uri("https://api.resend.com/emails")
                    .header("Authorization", "Bearer " + resendApiKey.trim())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .toBodilessEntity();
            log.info("Sent real email via Resend to {} ({})", toEmail, subject);
            return;
        }

        if (hasText(brevoApiKey)) {
            String senderEmail = extractEmail(mailFrom);
            String senderName = extractName(mailFrom);
            Map<String, Object> body = Map.of(
                    "sender", Map.of("name", senderName, "email", senderEmail),
                    "to", List.of(Map.of("email", toEmail)),
                    "subject", subject,
                    "htmlContent", html
            );
            restClient.post()
                    .uri("https://api.brevo.com/v3/smtp/email")
                    .header("api-key", brevoApiKey.trim())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .toBodilessEntity();
            log.info("Sent real email via Brevo to {} ({})", toEmail, subject);
            return;
        }

        throw new IllegalStateException("Chưa cấu hình dịch vụ gửi email (RESEND_API_KEY hoặc BREVO_API_KEY).");
    }

    private static String buildOtpHtml(String heading, String fullName, String intro, String otp, String footer) {
        String safeName = (fullName == null || fullName.isBlank()) ? "bạn" : escapeHtml(fullName.trim());
        return "<div style=\"font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;padding:24px;"
                + "border:1px solid #e2e8f0;border-radius:16px;background:#ffffff;color:#0f172a\">"
                + "<div style=\"font-size:13px;font-weight:700;color:#2563eb;letter-spacing:0.5px\">IELTS HUST AI</div>"
                + "<h2 style=\"margin:8px 0 12px;font-size:20px;color:#0f172a\">" + heading + "</h2>"
                + "<p style=\"font-size:14px;line-height:1.6;color:#334155\">Xin chào <strong>" + safeName + "</strong>,</p>"
                + "<p style=\"font-size:14px;line-height:1.6;color:#334155\">" + intro + "</p>"
                + "<div style=\"margin:22px 0;padding:18px;text-align:center;border-radius:12px;"
                + "background:#eff6ff;border:1px solid #bfdbfe\">"
                + "<span style=\"font-family:monospace;font-size:32px;font-weight:800;letter-spacing:8px;color:#1d4ed8\">"
                + otp + "</span></div>"
                + "<p style=\"font-size:12px;line-height:1.5;color:#64748b\">" + footer + "</p>"
                + "</div>";
    }

    private static String escapeHtml(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }

    private static boolean hasText(String s) {
        return s != null && !s.trim().isEmpty();
    }

    private static String extractEmail(String from) {
        int lt = from.indexOf('<');
        int gt = from.indexOf('>');
        if (lt >= 0 && gt > lt) {
            return from.substring(lt + 1, gt).trim();
        }
        return from.trim();
    }

    private static String extractName(String from) {
        int lt = from.indexOf('<');
        if (lt > 0) {
            return from.substring(0, lt).trim();
        }
        return "IELTS HUST AI";
    }
}
