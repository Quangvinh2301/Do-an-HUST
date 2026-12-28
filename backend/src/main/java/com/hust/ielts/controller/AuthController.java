package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.dto.request.ChangePasswordRequest;
import com.hust.ielts.dto.request.LoginRequest;
import com.hust.ielts.dto.request.RegisterRequest;
import com.hust.ielts.dto.request.UpdateProfileRequest;
import com.hust.ielts.dto.response.AuthResponse;
import com.hust.ielts.dto.response.UserProfileResponse;
import com.hust.ielts.entity.PasswordResetToken;
import com.hust.ielts.entity.User;
import com.hust.ielts.enums.NotificationType;
import com.hust.ielts.enums.PlanTier;
import com.hust.ielts.enums.Role;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.exception.ConflictException;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.PasswordResetTokenRepository;
import com.hust.ielts.repository.UserRepository;
import com.hust.ielts.security.JwtService;
import com.hust.ielts.service.AiQuotaService;
import com.hust.ielts.service.EmailService;
import com.hust.ielts.service.NotificationService;
import com.hust.ielts.service.OAuthService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@Validated
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private static final String PURPOSE_PASSWORD_RESET = "PASSWORD_RESET";
    private static final String PURPOSE_EMAIL_VERIFY = "EMAIL_VERIFY";
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final NotificationService notificationService;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    @Value("${app.auth.demo-otp-enabled:true}")
    private boolean demoOtpEnabled;

    @Value("${app.auth.require-email-verification:false}")
    private boolean requireEmailVerification;

    public record ForgotPasswordRequest(@NotBlank @Email String email) {}

    public record ForgotPasswordResponse(String message, int expiresInMinutes, String demoOtp) {}

    public record VerifyEmailRequest(
            @NotBlank @Email String email,
            @NotBlank String otpCode
    ) {}

    public record ResendVerificationRequest(@NotBlank @Email String email) {}

    public record ResetPasswordRequest(
            @NotBlank @Email String email,
            @NotBlank String otpCode,
            @NotBlank @Size(min = 6, max = 100) String newPassword
    ) {}

    @PostMapping("/login")
    public ResponseEntity<BaseResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.getPassword()));

        User user = userRepository.findByEmailAndActiveTrue(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));

        if (requireEmailVerification && !Boolean.TRUE.equals(user.getEmailVerified())) {
            throw new BadRequestException(
                    "EMAIL_NOT_VERIFIED",
                    "Tài khoản chưa xác thực email. Vui lòng nhập mã OTP 6 chữ số đã gửi về hộp thư của bạn.");
        }

        String token = jwtService.generateToken(user);
        AuthResponse body = new AuthResponse(
                token, "Bearer", jwtService.getExpirationMs(), UserProfileResponse.from(user));
        return ResponseEntity.ok(BaseResponse.ok(body, "Login successful"));
    }

    @GetMapping("/me")
    public ResponseEntity<BaseResponse<UserProfileResponse>> me(@AuthenticationPrincipal UserDetails principal) {
        User user = userRepository.findByEmailAndActiveTrue(principal.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + principal.getUsername()));
        return ResponseEntity.ok(BaseResponse.ok(UserProfileResponse.from(user)));
    }

    @PutMapping("/me")
    @Transactional
    public ResponseEntity<BaseResponse<UserProfileResponse>> updateMe(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody UpdateProfileRequest request) {
        User user = userRepository.findByEmailAndActiveTrue(principal.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + principal.getUsername()));
        user.setFullName(request.getFullName().trim());
        user.setAvatarUrl(trimToNull(request.getAvatarUrl()));
        user.setPhone(trimToNull(request.getPhone()));
        if (request.getTargetBand() != null) {
            user.setTargetBand(request.getTargetBand());
        }
        if (request.getCurrentLevel() != null) {
            user.setCurrentLevel(request.getCurrentLevel());
        }
        user.setQualification(trimToNull(request.getQualification()));
        user.setBio(trimToNull(request.getBio()));
        User saved = userRepository.save(user);
        return ResponseEntity.ok(BaseResponse.ok(UserProfileResponse.from(saved), "Profile updated"));
    }

    @PostMapping("/change-password")
    @Transactional
    public ResponseEntity<BaseResponse<Void>> changePassword(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody ChangePasswordRequest request) {
        User user = userRepository.findByEmailAndActiveTrue(principal.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + principal.getUsername()));
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("INVALID_PASSWORD", "Mật khẩu hiện tại không chính xác");
        }
        if (request.getCurrentPassword().equals(request.getNewPassword())) {
            throw new BadRequestException("SAME_PASSWORD", "Mật khẩu mới phải khác mật khẩu hiện tại");
        }
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        return ResponseEntity.ok(BaseResponse.ok(null, "Đổi mật khẩu thành công"));
    }

    @PostMapping("/forgot-password")
    @Transactional
    public ResponseEntity<BaseResponse<ForgotPasswordResponse>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (!emailService.isConfigured() && !demoOtpEnabled) {
            throw new BadRequestException(
                    "EMAIL_SERVICE_NOT_CONFIGURED",
                    "Máy chủ chưa cấu hình dịch vụ gửi email OTP (RESEND_API_KEY hoặc BREVO_API_KEY).");
        }
        User user = userRepository.findByEmailAndActiveTrue(email).orElse(null);

        String otpToReturn = null;
        if (user != null) {
            String otp = generateSixDigitOtp();
            PasswordResetToken token = new PasswordResetToken();
            token.setUser(user);
            token.setOtpCode(otp);
            token.setPurpose(PURPOSE_PASSWORD_RESET);
            token.setExpiresAt(LocalDateTime.now().plusMinutes(15));
            passwordResetTokenRepository.save(token);
            if (emailService.isConfigured()) {
                try {
                    emailService.sendPasswordResetOtp(email, user.getFullName(), otp);
                } catch (Exception ex) {
                    log.error("Failed to send password reset email to {}: {}", email, ex.getMessage());
                    throw new BadRequestException("EMAIL_SEND_FAILED",
                            "Không thể gửi email OTP lúc này. Vui lòng thử lại sau ít phút.");
                }
            } else if (demoOtpEnabled) {
                log.info("Password reset OTP generated for {}: {}", email, otp);
                otpToReturn = otp;
            }
        }
        String msg = emailService.isConfigured()
                ? "Nếu email tồn tại trong hệ thống, mã OTP 6 chữ số đã được gửi tới hộp thư của bạn (hiệu lực 15 phút)."
                : "Mã OTP đặt lại mật khẩu đã được tạo (hiệu lực 15 phút).";
        return ResponseEntity.ok(BaseResponse.ok(new ForgotPasswordResponse(msg, 15, otpToReturn), msg));
    }

    @PostMapping("/reset-password")
    @Transactional
    public ResponseEntity<BaseResponse<Void>> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        User user = userRepository.findByEmailAndActiveTrue(email)
                .orElseThrow(() -> new BadRequestException("INVALID_OTP", "Mã OTP không hợp lệ hoặc đã hết hạn"));

        PasswordResetToken token = passwordResetTokenRepository
                .findFirstByUserIdAndOtpCodeAndPurposeAndUsedAtIsNullOrderByCreatedAtDesc(
                        user.getId(), request.otpCode().trim(), PURPOSE_PASSWORD_RESET)
                .orElseThrow(() -> new BadRequestException("INVALID_OTP", "Mã OTP không chính xác hoặc đã được sử dụng"));

        if (token.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("OTP_EXPIRED", "Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới.");
        }

        token.setUsedAt(LocalDateTime.now());
        passwordResetTokenRepository.save(token);

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        user.setEmailVerified(true);
        userRepository.save(user);

        notificationService.notifyUser(
                user,
                "Mật khẩu đã được đặt lại",
                "Mật khẩu tài khoản của bạn vừa được thay đổi qua mã OTP. Nếu không phải bạn thực hiện, vui lòng liên hệ quản trị viên.",
                NotificationType.SYSTEM,
                "/profile"
        );
        return ResponseEntity.ok(BaseResponse.ok(null, "Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới."));
    }

    @PostMapping("/verify-email")
    @Transactional
    public ResponseEntity<BaseResponse<AuthResponse>> verifyEmail(@Valid @RequestBody VerifyEmailRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        User user = userRepository.findByEmailAndActiveTrue(email)
                .orElseThrow(() -> new BadRequestException("INVALID_OTP", "Không tìm thấy tài khoản hoặc mã xác thực không hợp lệ."));

        PasswordResetToken token = passwordResetTokenRepository
                .findFirstByUserIdAndOtpCodeAndPurposeAndUsedAtIsNullOrderByCreatedAtDesc(
                        user.getId(), request.otpCode().trim(), PURPOSE_EMAIL_VERIFY)
                .orElseThrow(() -> new BadRequestException("INVALID_OTP", "Mã xác thực không chính xác hoặc đã được sử dụng."));

        if (token.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("OTP_EXPIRED", "Mã xác thực đã hết hạn. Vui lòng bấm Gửi lại mã mới.");
        }

        token.setUsedAt(LocalDateTime.now());
        passwordResetTokenRepository.save(token);

        user.setEmailVerified(true);
        user = userRepository.save(user);

        notificationService.notifyUser(
                user,
                "Xác thực email thành công!",
                "Chào mừng " + user.getFullName() + " đến với IELTS HUST AI! Tài khoản của bạn đã được kích hoạt với "
                        + user.getAiQuotaLimit() + " lượt chấm Writing/Speaking AI miễn phí.",
                NotificationType.SYSTEM,
                "/placement-test"
        );

        String jwt = jwtService.generateToken(user);
        AuthResponse body = new AuthResponse(
                jwt, "Bearer", jwtService.getExpirationMs(), UserProfileResponse.from(user));
        return ResponseEntity.ok(BaseResponse.ok(body, "Xác thực email thành công!"));
    }

    @PostMapping("/resend-verification")
    @Transactional
    public ResponseEntity<BaseResponse<Void>> resendVerification(@Valid @RequestBody ResendVerificationRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (!emailService.isConfigured()) {
            throw new BadRequestException(
                    "EMAIL_SERVICE_NOT_CONFIGURED",
                    "Máy chủ chưa cấu hình dịch vụ gửi email xác thực (RESEND_API_KEY hoặc BREVO_API_KEY).");
        }
        User user = userRepository.findByEmailAndActiveTrue(email).orElse(null);
        if (user != null && !Boolean.TRUE.equals(user.getEmailVerified())) {
            issueAndSendEmailVerificationOtp(user);
        }
        return ResponseEntity.ok(BaseResponse.ok(null,
                "Nếu tài khoản chưa xác thực, mã OTP 6 chữ số mới đã được gửi về hộp thư của bạn."));
    }

    private void issueAndSendEmailVerificationOtp(User user) {
        String otp = generateSixDigitOtp();
        PasswordResetToken token = new PasswordResetToken();
        token.setUser(user);
        token.setOtpCode(otp);
        token.setPurpose(PURPOSE_EMAIL_VERIFY);
        token.setExpiresAt(LocalDateTime.now().plusMinutes(15));
        passwordResetTokenRepository.save(token);
        try {
            emailService.sendVerificationOtp(user.getEmail(), user.getFullName(), otp);
        } catch (Exception ex) {
            log.error("Failed to send verification email to {}: {}", user.getEmail(), ex.getMessage());
            throw new BadRequestException("EMAIL_SEND_FAILED",
                    "Không thể gửi email xác thực lúc này. Vui lòng kiểm tra địa chỉ email hoặc thử lại sau.");
        }
    }

    private static String generateSixDigitOtp() {
        return String.format("%06d", 100000 + SECURE_RANDOM.nextInt(900000));
    }

    private static String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    @PostMapping("/register")
    @Transactional
    public ResponseEntity<BaseResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        User existing = userRepository.findByEmail(email).orElse(null);
        if (existing != null) {
            if (!requireEmailVerification || Boolean.TRUE.equals(existing.getEmailVerified())) {
                throw new ConflictException("EMAIL_EXISTS", "Email đã được đăng ký");
            }
            if (!emailService.isConfigured()) {
                throw new BadRequestException(
                        "EMAIL_SERVICE_NOT_CONFIGURED",
                        "Máy chủ chưa cấu hình dịch vụ gửi email xác thực (RESEND_API_KEY hoặc BREVO_API_KEY).");
            }
            existing.setFullName(request.getFullName().trim());
            existing.setPasswordHash(passwordEncoder.encode(request.getPassword()));
            existing = userRepository.saveAndFlush(existing);
            issueAndSendEmailVerificationOtp(existing);
            AuthResponse pendingBody = new AuthResponse(null, "Bearer", 0L, UserProfileResponse.from(existing));
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(BaseResponse.ok(pendingBody,
                            "Mã xác thực 6 chữ số đã được gửi lại tới email của bạn. Vui lòng kiểm tra hộp thư."));
        }

        if (requireEmailVerification && !emailService.isConfigured()) {
            throw new BadRequestException(
                    "EMAIL_SERVICE_NOT_CONFIGURED",
                    "Máy chủ chưa cấu hình dịch vụ gửi email xác thực (RESEND_API_KEY hoặc BREVO_API_KEY).");
        }

        boolean isEdu = OAuthService.isEduEmail(email);
        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.STUDENT);
        user.setActive(true);
        user.setEmailVerified(!requireEmailVerification);
        user.setPlanTier(PlanTier.FREE);
        user.setAiQuotaUsed(0);
        user.setAiQuotaLimit(isEdu ? OAuthService.HUST_EDU_MONTHLY_QUOTA : AiQuotaService.FREE_MONTHLY_LIMIT);
        user.setAiQuotaResetAt(LocalDateTime.now());
        if (isEdu) {
            user.setStudentOrg(OAuthService.resolveStudentOrg(email));
        }

        User saved;
        try {
            saved = userRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException ex) {
            throw new ConflictException("EMAIL_EXISTS", "Email đã được đăng ký");
        }

        if (requireEmailVerification) {
            issueAndSendEmailVerificationOtp(saved);
            AuthResponse pendingBody = new AuthResponse(null, "Bearer", 0L, UserProfileResponse.from(saved));
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(BaseResponse.ok(pendingBody,
                            "Mã xác thực 6 chữ số đã được gửi tới email của bạn. Vui lòng kiểm tra hộp thư để kích hoạt tài khoản."));
        }

        notificationService.notifyUser(
                saved,
                "Chào mừng bạn đến với IELTS HUST AI!",
                "Bạn được tặng " + saved.getAiQuotaLimit()
                        + " lượt chấm Writing/Speaking AI miễn phí. Hãy bắt đầu với bài kiểm tra đầu vào hoặc khóa học nền tảng!",
                NotificationType.SYSTEM,
                "/placement-test"
        );
        String token = jwtService.generateToken(saved);
        AuthResponse body = new AuthResponse(
                token, "Bearer", jwtService.getExpirationMs(), UserProfileResponse.from(saved));
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(BaseResponse.ok(body, "Registered successfully"));
    }
}
