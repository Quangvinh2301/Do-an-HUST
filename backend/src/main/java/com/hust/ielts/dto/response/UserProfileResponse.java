package com.hust.ielts.dto.response;

import com.hust.ielts.entity.User;
import com.hust.ielts.enums.AuthProvider;
import com.hust.ielts.enums.DifficultyLevel;
import com.hust.ielts.enums.PlanTier;
import com.hust.ielts.enums.Role;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileResponse {
    private UUID id;
    private String email;
    private String fullName;
    private Role role;
    private String avatarUrl;
    private Boolean active;
    private String phone;
    private BigDecimal targetBand;
    private DifficultyLevel currentLevel;
    private String qualification;
    private String bio;
    private PlanTier planTier;
    private LocalDateTime planExpiresAt;
    private Integer aiQuotaUsed;
    private Integer aiQuotaLimit;
    private AuthProvider authProvider;
    private Boolean emailVerified;
    private String studentOrg;

    public static UserProfileResponse from(User user) {
        return new UserProfileResponse(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getRole(),
                user.getAvatarUrl(),
                user.getActive(),
                user.getPhone(),
                user.getTargetBand(),
                user.getCurrentLevel(),
                user.getQualification(),
                user.getBio(),
                user.getPlanTier() != null ? user.getPlanTier() : PlanTier.FREE,
                user.getPlanExpiresAt(),
                user.getAiQuotaUsed() != null ? user.getAiQuotaUsed() : 0,
                user.getAiQuotaLimit() != null ? user.getAiQuotaLimit() : 10,
                user.getAuthProvider() != null ? user.getAuthProvider() : AuthProvider.LOCAL,
                Boolean.TRUE.equals(user.getEmailVerified()),
                user.getStudentOrg()
        );
    }
}
