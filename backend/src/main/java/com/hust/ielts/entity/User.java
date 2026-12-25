package com.hust.ielts.entity;

import com.hust.ielts.common.BaseEntity;
import com.hust.ielts.enums.AuthProvider;
import com.hust.ielts.enums.DifficultyLevel;
import com.hust.ielts.enums.PlanTier;
import com.hust.ielts.enums.Role;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "users")
@SQLDelete(sql = "UPDATE users SET is_deleted = true, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
@SQLRestriction("is_deleted = false")
public class User extends BaseEntity {

    @NotBlank
    @Email
    @Size(max = 255)
    @Column(name = "email", nullable = false, length = 255)
    private String email;

    @NotBlank
    @Size(max = 255)
    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    @NotBlank
    @Size(max = 255)
    @Column(name = "full_name", nullable = false, length = 255)
    private String fullName;

    @Size(max = 500)
    @Pattern(regexp = "^(https?://\\S+|/api/v1/media/\\S+)$", message = "Avatar URL must be a valid URL")
    @Column(name = "avatar_url", length = 500)
    private String avatarUrl;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false, length = 20)
    private Role role = Role.STUDENT;

    @NotNull
    @Column(name = "is_active", nullable = false)
    private Boolean active = true;

    @Size(max = 30)
    @Column(name = "phone", length = 30)
    private String phone;

    @DecimalMin("0.0")
    @DecimalMax("9.0")
    @Column(name = "target_band", precision = 3, scale = 1)
    private BigDecimal targetBand;

    @Enumerated(EnumType.STRING)
    @Column(name = "current_level", length = 20)
    private DifficultyLevel currentLevel;

    @Size(max = 255)
    @Column(name = "qualification", length = 255)
    private String qualification;

    @Size(max = 2000)
    @Column(name = "bio", columnDefinition = "TEXT")
    private String bio;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "plan_tier", nullable = false, length = 20)
    private PlanTier planTier = PlanTier.FREE;

    @Column(name = "plan_expires_at")
    private LocalDateTime planExpiresAt;

    @NotNull
    @Column(name = "ai_quota_used", nullable = false)
    private Integer aiQuotaUsed = 0;

    @NotNull
    @Column(name = "ai_quota_limit", nullable = false)
    private Integer aiQuotaLimit = 10;

    @NotNull
    @Column(name = "ai_quota_reset_at", nullable = false)
    private LocalDateTime aiQuotaResetAt = LocalDateTime.now();

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "auth_provider", nullable = false, length = 30)
    private AuthProvider authProvider = AuthProvider.LOCAL;

    @Size(max = 255)
    @Column(name = "provider_subject", length = 255)
    private String providerSubject;

    @NotNull
    @Column(name = "email_verified", nullable = false)
    private Boolean emailVerified = false;

    @Size(max = 160)
    @Column(name = "student_org", length = 160)
    private String studentOrg;
}
