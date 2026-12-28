package com.hust.ielts.repository;

import com.hust.ielts.entity.PasswordResetToken;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, UUID> {
    Optional<PasswordResetToken> findFirstByUserIdAndOtpCodeAndUsedAtIsNullOrderByCreatedAtDesc(
            UUID userId, String otpCode);

    Optional<PasswordResetToken> findFirstByUserIdAndOtpCodeAndPurposeAndUsedAtIsNullOrderByCreatedAtDesc(
            UUID userId, String otpCode, String purpose);
}
