-- Add AI score appeal & teacher re-grade review columns on user_submissions
ALTER TABLE user_submissions
    ADD COLUMN IF NOT EXISTS appeal_status VARCHAR(20) NOT NULL DEFAULT 'NONE',
    ADD COLUMN IF NOT EXISTS appeal_reason TEXT,
    ADD COLUMN IF NOT EXISTS appealed_at TIMESTAMP,
    ADD COLUMN IF NOT EXISTS teacher_override_score NUMERIC(6, 2),
    ADD COLUMN IF NOT EXISTS teacher_review_note TEXT,
    ADD COLUMN IF NOT EXISTS reviewed_by VARCHAR(255),
    ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_submissions_appeal_status ON user_submissions (appeal_status);
