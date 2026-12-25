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
import com.hust.ielts.service.NotificationService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.concurrent.ThreadLocalRandom;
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

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final NotificationService notificationService;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    @Value("${app.auth.demo-otp-enabled:true}")
    private boolean demoOtpEnabled;

    public record ForgotPasswordRequest(@NotBlank @Email String email) {}

    public record ForgotPasswordResponse(String message, int expiresInMinutes, String demoOtp) {}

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
        User user = userRepository.findByEmailAndActiveTrue(email).orElse(null);

        String otpToReturn = null;
        if (user != null) {
            String otp = String.format("%06d", ThreadLocalRandom.current().nextInt(100000, 999999));
            PasswordResetToken token = new PasswordResetToken();
            token.setUser(user);
            token.setOtpCode(otp);
            token.setExpiresAt(LocalDateTime.now().plusMinutes(15));
            passwordResetTokenRepository.save(token);
            log.info("Password reset OTP generated for {}: {}", email, otp);
            if (demoOtpEnabled) {
                otpToReturn = otp;
            }
        }
        String msg = demoOtpEnabled
                ? "Mã OTP đặt lại mật khẩu đã được tạo (hiệu lực 15 phút)."
                : "Nếu email tồn tại trong hệ thống, mã OTP đặt lại mật khẩu đã được gửi tới hộp thư của bạn.";
        return ResponseEntity.ok(BaseResponse.ok(new ForgotPasswordResponse(msg, 15, otpToReturn), msg));
    }

    @PostMapping("/reset-password")
    @Transactional
    public ResponseEntity<BaseResponse<Void>> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        User user = userRepository.findByEmailAndActiveTrue(email)
                .orElseThrow(() -> new BadRequestException("INVALID_OTP", "Mã OTP không hợp lệ hoặc đã hết hạn"));

        PasswordResetToken token = passwordResetTokenRepository
                .findFirstByUserIdAndOtpCodeAndUsedAtIsNullOrderByCreatedAtDesc(
                        user.getId(), request.otpCode().trim())
                .orElseThrow(() -> new BadRequestException("INVALID_OTP", "Mã OTP không chính xác hoặc đã được sử dụng"));

        if (token.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("OTP_EXPIRED", "Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới.");
        }

        token.setUsedAt(LocalDateTime.now());
        passwordResetTokenRepository.save(token);

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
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
        if (userRepository.existsByEmail(email)) {
            throw new ConflictException("EMAIL_EXISTS", "Email đã được đăng ký");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.STUDENT);
        user.setActive(true);
        user.setPlanTier(PlanTier.FREE);
        user.setAiQuotaUsed(0);
        user.setAiQuotaLimit(AiQuotaService.FREE_MONTHLY_LIMIT);
        user.setAiQuotaResetAt(LocalDateTime.now());

        User saved;
        try {
            saved = userRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException ex) {
            throw new ConflictException("EMAIL_EXISTS", "Email đã được đăng ký");
        }
        notificationService.notifyUser(
                saved,
                "Chào mừng bạn đến với IELTS HUST AI!",
                "Bạn được tặng " + AiQuotaService.FREE_MONTHLY_LIMIT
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
