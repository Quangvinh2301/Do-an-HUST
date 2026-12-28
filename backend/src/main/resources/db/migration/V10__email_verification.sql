-- V10: Bổ sung mục đích sử dụng mã OTP (EMAIL_VERIFY / PASSWORD_RESET) và đánh dấu đã xác thực cho các tài khoản hiện hữu
ALTER TABLE password_reset_tokens
    ADD COLUMN IF NOT EXISTS purpose VARCHAR(30) NOT NULL DEFAULT 'PASSWORD_RESET';

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_purpose
    ON password_reset_tokens(user_id, purpose, created_at DESC);

UPDATE users
SET email_verified = TRUE
WHERE is_active = TRUE AND email_verified = FALSE;
