-- ============================================================================
-- SCHEMA CƠ SỞ DỮ LIỆU CHO PHÂN HỆ AI TẬP TRUNG & HÀI LÒNG ĐA PHƯƠNG THỨC
-- Tương thích: PostgreSQL 14+ / MySQL 8+
-- ============================================================================

CREATE TABLE IF NOT EXISTS ai_learning_sessions (
    session_id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    lesson_id VARCHAR(64) NOT NULL,
    lesson_type VARCHAR(32) NOT NULL DEFAULT 'VIDEO_LECTURE',
    camera_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP NULL,
    avg_attention_score FLOAT NULL,
    distraction_alert_count INT NOT NULL DEFAULT 0,
    satisfaction_index FLOAT NULL
);

CREATE INDEX idx_ai_sessions_user ON ai_learning_sessions(user_id);
CREATE INDEX idx_ai_sessions_lesson ON ai_learning_sessions(lesson_id);

CREATE TABLE IF NOT EXISTS ai_attention_logs (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(64) NOT NULL,
    lesson_id VARCHAR(64) NOT NULL,
    window_index INT NOT NULL,
    video_timestamp_sec INT NOT NULL DEFAULT 0,
    attention_score FLOAT NOT NULL,
    attention_status VARCHAR(32) NOT NULL,
    pose_score FLOAT NOT NULL,
    eye_score FLOAT NOT NULL,
    behavior_score FLOAT NOT NULL,
    dominant_emotion VARCHAR(32) NOT NULL DEFAULT 'NEUTRAL',
    emotion_valence FLOAT NOT NULL DEFAULT 0.5,
    alert_triggered BOOLEAN NOT NULL DEFAULT FALSE,
    recorded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES ai_learning_sessions(session_id) ON DELETE CASCADE
);

CREATE INDEX idx_attention_lesson_ts ON ai_attention_logs(lesson_id, video_timestamp_sec);

CREATE TABLE IF NOT EXISTS ai_lesson_satisfactions (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(64) UNIQUE NOT NULL,
    user_id VARCHAR(64) NOT NULL,
    lesson_id VARCHAR(64) NOT NULL,
    star_rating INT NOT NULL CHECK (star_rating BETWEEN 1 AND 5),
    feedback_text TEXT NULL,
    sentiment_label VARCHAR(32) NOT NULL,
    sentiment_confidence FLOAT NOT NULL,
    e_text_score FLOAT NOT NULL,
    e_face_score FLOAT NULL,
    satisfaction_index FLOAT NOT NULL,
    detected_aspects JSON NULL,
    diagnostic_note TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES ai_learning_sessions(session_id) ON DELETE CASCADE
);

CREATE INDEX idx_satisfaction_lesson ON ai_lesson_satisfactions(lesson_id);
