-- V8: Commercial & Production-Ready Features
-- Adds monetization (pricing, vouchers, orders, AI quotas), password reset OTP,
-- notifications, course reviews, lesson Q&A discussions, certificates, and placement attempts.

-- 1. Extend users with subscription plan & monthly AI grading quota
ALTER TABLE users
    ADD COLUMN IF NOT EXISTS plan_tier VARCHAR(20) NOT NULL DEFAULT 'FREE',
    ADD COLUMN IF NOT EXISTS plan_expires_at TIMESTAMP,
    ADD COLUMN IF NOT EXISTS ai_quota_used INT NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS ai_quota_limit INT NOT NULL DEFAULT 10,
    ADD COLUMN IF NOT EXISTS ai_quota_reset_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- 2. Extend courses with commercial pricing & merchandising fields
ALTER TABLE courses
    ADD COLUMN IF NOT EXISTS price_vnd BIGINT NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS original_price_vnd BIGINT NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS thumbnail_url VARCHAR(500);

-- 3. vouchers
CREATE TABLE IF NOT EXISTS vouchers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(40) NOT NULL,
    description VARCHAR(255),
    discount_percent INT NOT NULL DEFAULT 10,
    max_discount_vnd BIGINT NOT NULL DEFAULT 500000,
    min_order_vnd BIGINT NOT NULL DEFAULT 0,
    max_uses INT NOT NULL DEFAULT 100,
    used_count INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    expires_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE UNIQUE INDEX IF NOT EXISTS uk_vouchers_code ON vouchers (code) WHERE is_deleted = false;

-- 4. orders (VietQR / VNPay / Course & Plan subscriptions)
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_code VARCHAR(40) NOT NULL,
    user_id UUID NOT NULL REFERENCES users (id),
    order_type VARCHAR(20) NOT NULL,
    course_id UUID REFERENCES courses (id),
    amount_vnd BIGINT NOT NULL DEFAULT 0,
    discount_vnd BIGINT NOT NULL DEFAULT 0,
    final_amount_vnd BIGINT NOT NULL DEFAULT 0,
    voucher_code VARCHAR(40),
    payment_method VARCHAR(30) NOT NULL DEFAULT 'VIETQR',
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    qr_url VARCHAR(1000),
    transfer_content VARCHAR(120),
    paid_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE UNIQUE INDEX IF NOT EXISTS uk_orders_order_code ON orders (order_code) WHERE is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders (user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);

-- 5. password_reset_tokens
CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users (id),
    otp_code VARCHAR(12) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_id ON password_reset_tokens (user_id);

-- 6. notifications
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users (id),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(30) NOT NULL DEFAULT 'SYSTEM',
    link_url VARCHAR(500),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications (user_id, is_read, created_at DESC);

-- 7. course_reviews
CREATE TABLE IF NOT EXISTS course_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL REFERENCES courses (id),
    user_id UUID NOT NULL REFERENCES users (id),
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE UNIQUE INDEX IF NOT EXISTS uk_course_reviews_course_user ON course_reviews (course_id, user_id) WHERE is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_course_reviews_course_id ON course_reviews (course_id);

-- 8. lesson_discussions (Q&A threads under lessons)
CREATE TABLE IF NOT EXISTS lesson_discussions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id UUID NOT NULL REFERENCES lessons (id),
    user_id UUID NOT NULL REFERENCES users (id),
    parent_id UUID REFERENCES lesson_discussions (id),
    content TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_lesson_discussions_lesson_id ON lesson_discussions (lesson_id, created_at ASC);

-- 9. certificates (verifiable completion certificates)
CREATE TABLE IF NOT EXISTS certificates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    certificate_code VARCHAR(40) NOT NULL,
    user_id UUID NOT NULL REFERENCES users (id),
    course_id UUID NOT NULL REFERENCES courses (id),
    overall_band NUMERIC(4,1),
    cefr_level VARCHAR(50),
    issued_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE UNIQUE INDEX IF NOT EXISTS uk_certificates_code ON certificates (certificate_code) WHERE is_deleted = false;
CREATE UNIQUE INDEX IF NOT EXISTS uk_certificates_user_course ON certificates (user_id, course_id) WHERE is_deleted = false;

-- 10. placement_attempts (persisted diagnostic test history)
CREATE TABLE IF NOT EXISTS placement_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users (id),
    grammar_score INT NOT NULL DEFAULT 0,
    vocab_score INT NOT NULL DEFAULT 0,
    reading_score INT NOT NULL DEFAULT 0,
    listening_score INT NOT NULL DEFAULT 0,
    total_correct INT NOT NULL DEFAULT 0,
    total_questions INT NOT NULL DEFAULT 12,
    estimated_band NUMERIC(3,1) NOT NULL,
    recommended_level VARCHAR(20) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_placement_attempts_user_id ON placement_attempts (user_id, created_at DESC);
