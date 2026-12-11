-- In-App Notifications & Gmail Delivery Preferences Schema

-- 1. notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_id UUID NOT NULL REFERENCES users (id),
    sender_id UUID REFERENCES users (id),
    course_id UUID REFERENCES courses (id),
    type VARCHAR(40) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    action_url VARCHAR(500),
    reference_id VARCHAR(120),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    read_at TIMESTAMP,
    email_requested BOOLEAN NOT NULL DEFAULT FALSE,
    email_status VARCHAR(20) NOT NULL DEFAULT 'NONE',
    email_sent_at TIMESTAMP,
    email_error TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_notifications_recipient_created ON notifications (recipient_id, is_read, created_at DESC);
CREATE INDEX idx_notifications_sender_created ON notifications (sender_id, created_at DESC);
CREATE INDEX idx_notifications_dedup ON notifications (recipient_id, type, reference_id);

-- 2. user_notification_preferences
CREATE TABLE user_notification_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users (id),
    email_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    email_on_graded BOOLEAN NOT NULL DEFAULT TRUE,
    email_on_announcement BOOLEAN NOT NULL DEFAULT TRUE,
    email_on_deadline BOOLEAN NOT NULL DEFAULT TRUE,
    email_on_enrollment BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE UNIQUE INDEX uk_user_notification_preferences_user
    ON user_notification_preferences (user_id) WHERE is_deleted = false;
