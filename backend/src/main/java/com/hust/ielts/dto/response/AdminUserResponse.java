package com.hust.ielts.dto.response;

import com.hust.ielts.entity.User;
import com.hust.ielts.enums.PlanTier;
import com.hust.ielts.enums.Role;
import java.time.LocalDateTime;
import java.util.UUID;

public record AdminUserResponse(
        UUID id,
        String email,
        String fullName,
        String avatarUrl,
        Role role,
        boolean active,
        PlanTier planTier,
        int aiQuotaUsed,
        int aiQuotaLimit,
        LocalDateTime createdAt
) {
    public static AdminUserResponse from(User user) {
        return new AdminUserResponse(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getAvatarUrl(),
                user.getRole(),
                Boolean.TRUE.equals(user.getActive()),
                user.getPlanTier() != null ? user.getPlanTier() : PlanTier.FREE,
                user.getAiQuotaUsed() != null ? user.getAiQuotaUsed() : 0,
                user.getAiQuotaLimit() != null ? user.getAiQuotaLimit() : 10,
                user.getCreatedAt()
        );
    }
}
