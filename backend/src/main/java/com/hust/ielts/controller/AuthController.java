package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.dto.request.ChangePasswordRequest;
import com.hust.ielts.dto.request.LoginRequest;
import com.hust.ielts.dto.request.RegisterRequest;
import com.hust.ielts.dto.request.UpdateProfileRequest;
import com.hust.ielts.dto.response.AuthResponse;
import com.hust.ielts.dto.response.UserProfileResponse;
import com.hust.ielts.entity.User;
import com.hust.ielts.enums.Role;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.exception.ConflictException;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.UserRepository;
import com.hust.ielts.security.JwtService;
import jakarta.validation.Valid;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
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

@Validated
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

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

        User saved;
        try {
            saved = userRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException ex) {
            throw new ConflictException("EMAIL_EXISTS", "Email đã được đăng ký");
        }
        String token = jwtService.generateToken(saved);
        AuthResponse body = new AuthResponse(
                token, "Bearer", jwtService.getExpirationMs(), UserProfileResponse.from(saved));
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(BaseResponse.ok(body, "Registered successfully"));
    }
}