package com.hust.ielts.service;

import com.hust.ielts.entity.User;
import com.hust.ielts.enums.PlanTier;
import com.hust.ielts.enums.Role;
import com.hust.ielts.exception.ForbiddenException;
import com.hust.ielts.repository.UserRepository;
import java.time.LocalDateTime;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AiQuotaService {

    public static final int FREE_MONTHLY_LIMIT = 10;
    public static final int PRO_MONTHLY_LIMIT = 50;
    public static final int VIP_UNLIMITED = -1;

    private final UserRepository userRepository;

    @Transactional
    public void consumeAiGradingQuota(User user) {
        if (user == null || user.getRole() != Role.STUDENT) {
            return;
        }
        refreshCycleIfNeeded(user);

        int limit = resolveEffectiveLimit(user);
        int used = user.getAiQuotaUsed() != null ? user.getAiQuotaUsed() : 0;
        if (limit >= 0 && used >= limit) {
            throw new ForbiddenException(
                    "Bạn đã dùng hết " + limit + " lượt chấm AI trong chu kỳ này (gói "
                            + effectiveTier(user) + "). Vui lòng nâng cấp lên gói Pro hoặc VIP tại /pricing để tiếp tục.");
        }
        user.setAiQuotaUsed(used + 1);
        userRepository.save(user);
    }

    @Transactional
    public void refundAiGradingQuota(User user) {
        if (user == null || user.getRole() != Role.STUDENT) {
            return;
        }
        int used = user.getAiQuotaUsed() != null ? user.getAiQuotaUsed() : 0;
        if (used > 0) {
            user.setAiQuotaUsed(used - 1);
            userRepository.save(user);
        }
    }

    public PlanTier effectiveTier(User user) {
        if (user.getPlanTier() == null || user.getPlanTier() == PlanTier.FREE) {
            return PlanTier.FREE;
        }
        if (user.getPlanExpiresAt() != null && user.getPlanExpiresAt().isBefore(LocalDateTime.now())) {
            return PlanTier.FREE;
        }
        return user.getPlanTier();
    }

    public int resolveEffectiveLimit(User user) {
        PlanTier tier = effectiveTier(user);
        if (tier == PlanTier.VIP) {
            return VIP_UNLIMITED;
        }
        if (tier == PlanTier.PRO) {
            return Math.max(PRO_MONTHLY_LIMIT, user.getAiQuotaLimit() != null ? user.getAiQuotaLimit() : PRO_MONTHLY_LIMIT);
        }
        return user.getAiQuotaLimit() != null ? user.getAiQuotaLimit() : FREE_MONTHLY_LIMIT;
    }

    private void refreshCycleIfNeeded(User user) {
        LocalDateTime now = LocalDateTime.now();
        if (user.getPlanTier() != null && user.getPlanTier() != PlanTier.FREE
                && user.getPlanExpiresAt() != null && user.getPlanExpiresAt().isBefore(now)) {
            user.setPlanTier(PlanTier.FREE);
            user.setAiQuotaLimit(FREE_MONTHLY_LIMIT);
            user.setAiQuotaUsed(0);
            user.setAiQuotaResetAt(now);
        } else if (user.getAiQuotaResetAt() == null || user.getAiQuotaResetAt().plusDays(30).isBefore(now)) {
            user.setAiQuotaUsed(0);
            user.setAiQuotaResetAt(now);
        }
    }
}
