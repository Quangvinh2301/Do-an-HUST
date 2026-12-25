package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.dto.request.AdminCreateUserRequest;
import com.hust.ielts.dto.response.AdminUserResponse;
import com.hust.ielts.entity.User;
import com.hust.ielts.enums.NotificationType;
import com.hust.ielts.enums.PlanTier;
import com.hust.ielts.enums.Role;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.exception.ConflictException;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.UserRepository;
import com.hust.ielts.service.AiQuotaService;
import com.hust.ielts.service.NotificationService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping("/api/v1/admin/users")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminUserController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final NotificationService notificationService;

    public record UpdateRoleRequest(@NotNull Role role) {}

    public record AdminResetPasswordRequest(@NotBlank @Size(min = 6, max = 100) String newPassword) {}

    public record UpdatePlanRequest(@NotNull PlanTier planTier) {}

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<BaseResponse<List<AdminUserResponse>>> list() {
        List<AdminUserResponse> users = userRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream()
                .map(AdminUserResponse::from)
                .toList();
        return ResponseEntity.ok(BaseResponse.ok(users));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<BaseResponse<AdminUserResponse>> create(@Valid @RequestBody AdminCreateUserRequest request) {
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmail(email)) {
            throw new ConflictException("EMAIL_EXISTS", "Email đã được đăng ký");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());
        user.setActive(true);
        user.setPlanTier(PlanTier.FREE);
        user.setAiQuotaUsed(0);
        user.setAiQuotaLimit(AiQuotaService.FREE_MONTHLY_LIMIT);

        User saved;
        try {
            saved = userRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException ex) {
            throw new ConflictException("EMAIL_EXISTS", "Email đã được đăng ký");
        }
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(BaseResponse.ok(AdminUserResponse.from(saved), "User created"));
    }

    @PatchMapping("/{id}/active")
    @Transactional
    public ResponseEntity<BaseResponse<AdminUserResponse>> toggleActive(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal) {
        User target = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
        if (principal != null && target.getEmail().equalsIgnoreCase(principal.getUsername())
                && Boolean.TRUE.equals(target.getActive())) {
            throw new BadRequestException("CANNOT_DEACTIVATE_SELF", "Cannot deactivate your own admin account");
        }
        target.setActive(!Boolean.TRUE.equals(target.getActive()));
        User saved = userRepository.save(target);
        return ResponseEntity.ok(BaseResponse.ok(AdminUserResponse.from(saved), "User status updated"));
    }

    @PatchMapping("/{id}/role")
    @Transactional
    public ResponseEntity<BaseResponse<AdminUserResponse>> updateRole(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateRoleRequest request,
            @AuthenticationPrincipal UserDetails principal) {
        User target = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
        if (principal != null && target.getEmail().equalsIgnoreCase(principal.getUsername())
                && request.role() != Role.ADMIN) {
            throw new BadRequestException("CANNOT_DEMOTE_SELF", "Không thể tự hạ quyền tài khoản Admin của chính bạn");
        }
        target.setRole(request.role());
        User saved = userRepository.save(target);
        return ResponseEntity.ok(BaseResponse.ok(AdminUserResponse.from(saved), "Đã cập nhật vai trò người dùng"));
    }

    @PostMapping("/{id}/reset-password")
    @Transactional
    public ResponseEntity<BaseResponse<Void>> resetPassword(
            @PathVariable UUID id,
            @Valid @RequestBody AdminResetPasswordRequest request) {
        User target = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
        target.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(target);
        notificationService.notifyUser(
                target,
                "Quản trị viên đã đặt lại mật khẩu",
                "Mật khẩu tài khoản của bạn vừa được quản trị viên cập nhật. Vui lòng đổi lại mật khẩu trong trang Hồ sơ.",
                NotificationType.SYSTEM,
                "/profile"
        );
        return ResponseEntity.ok(BaseResponse.ok(null, "Đã đặt lại mật khẩu cho " + target.getEmail()));
    }

    @PatchMapping("/{id}/plan")
    @Transactional
    public ResponseEntity<BaseResponse<AdminUserResponse>> updatePlan(
            @PathVariable UUID id,
            @Valid @RequestBody UpdatePlanRequest request) {
        User target = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
        target.setPlanTier(request.planTier());
        if (request.planTier() == PlanTier.VIP) {
            target.setPlanExpiresAt(LocalDateTime.now().plusDays(90));
            target.setAiQuotaLimit(AiQuotaService.VIP_UNLIMITED);
            target.setAiQuotaUsed(0);
        } else if (request.planTier() == PlanTier.PRO) {
            target.setPlanExpiresAt(LocalDateTime.now().plusDays(30));
            target.setAiQuotaLimit(AiQuotaService.PRO_MONTHLY_LIMIT);
            target.setAiQuotaUsed(0);
        } else {
            target.setPlanExpiresAt(null);
            target.setAiQuotaLimit(AiQuotaService.FREE_MONTHLY_LIMIT);
        }
        User saved = userRepository.save(target);
        notificationService.notifyUser(
                saved,
                "Gói tài khoản của bạn đã được cập nhật",
                "Quản trị viên đã chuyển gói tài khoản của bạn sang " + request.planTier() + ".",
                NotificationType.ORDER,
                "/pricing"
        );
        return ResponseEntity.ok(BaseResponse.ok(AdminUserResponse.from(saved), "Đã cập nhật gói dịch vụ"));
    }
}
