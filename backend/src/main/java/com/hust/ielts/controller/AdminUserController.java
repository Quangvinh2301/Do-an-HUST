package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.dto.request.AdminCreateUserRequest;
import com.hust.ielts.dto.response.AdminUserResponse;
import com.hust.ielts.entity.User;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.exception.ConflictException;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.UserRepository;
import jakarta.validation.Valid;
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
}
