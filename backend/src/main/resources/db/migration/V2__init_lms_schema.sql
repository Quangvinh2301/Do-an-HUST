-- IELTS LMS Schema (PostgreSQL 16)
-- All tables include the 5 standard audit & soft-delete columns:
--   created_at, created_by, updated_at, updated_by, is_deleted

-- 1. users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    avatar_url VARCHAR(500),
    role VARCHAR(20) NOT NULL DEFAULT 'STUDENT',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE UNIQUE INDEX uk_users_email ON users (email) WHERE is_deleted = false;

-- 2. courses
CREATE TABLE courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id UUID NOT NULL REFERENCES users (id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    difficulty_level VARCHAR(20),
    estimated_duration INT,
    pass_threshold NUMERIC(5,2),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    published_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_courses_teacher_id ON courses (teacher_id);

-- 3. enrollments
CREATE TABLE enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users (id),
    course_id UUID NOT NULL REFERENCES courses (id),
    progress_percentage NUMERIC(5,2) NOT NULL DEFAULT 0,
    final_exam_score NUMERIC(5,2),
    is_passed BOOLEAN NOT NULL DEFAULT FALSE,
    enrollment_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completion_date TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE UNIQUE INDEX uk_enrollments_user_course ON enrollments (user_id, course_id) WHERE is_deleted = false;
CREATE INDEX idx_enrollments_user_id ON enrollments (user_id);
CREATE INDEX idx_enrollments_course_id ON enrollments (course_id);

-- 4. sections
CREATE TABLE sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL REFERENCES courses (id),
    skill_type VARCHAR(20),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    ordering INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_sections_course_id ON sections (course_id);

-- 5. lessons
CREATE TABLE lessons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id UUID NOT NULL REFERENCES sections (id),
    title VARCHAR(255) NOT NULL,
    lesson_type VARCHAR(20) NOT NULL,
    video_url VARCHAR(500),
    video_duration INT,
    document_url VARCHAR(500),
    ordering INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_lessons_section_id ON lessons (section_id);

-- 6. lesson_progress
CREATE TABLE lesson_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users (id),
    lesson_id UUID NOT NULL REFERENCES lessons (id),
    status VARCHAR(20) NOT NULL DEFAULT 'NOT_STARTED',
    watched_seconds INT NOT NULL DEFAULT 0,
    last_position_seconds INT NOT NULL DEFAULT 0,
    completed_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE UNIQUE INDEX uk_lesson_progress_user_lesson ON lesson_progress (user_id, lesson_id) WHERE is_deleted = false;
CREATE INDEX idx_lesson_progress_user_id ON lesson_progress (user_id);
CREATE INDEX idx_lesson_progress_lesson_id ON lesson_progress (lesson_id);

-- 7. exercises
CREATE TABLE exercises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL REFERENCES courses (id),
    lesson_id UUID REFERENCES lessons (id),
    title VARCHAR(255) NOT NULL,
    instruction TEXT,
    exercise_type VARCHAR(20) NOT NULL,
    skill_type VARCHAR(20),
    audio_url VARCHAR(500),
    time_limit INT,
    max_attempts INT,
    passing_score NUMERIC(6,2),
    due_date TIMESTAMP,
    is_mandatory BOOLEAN NOT NULL DEFAULT FALSE,
    ordering INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_exercises_course_id ON exercises (course_id);
CREATE INDEX idx_exercises_lesson_id ON exercises (lesson_id);

-- 8. question_groups
CREATE TABLE question_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exercise_id UUID NOT NULL REFERENCES exercises (id),
    group_title VARCHAR(255),
    group_instruction TEXT,
    passage_reference TEXT,
    image_url VARCHAR(500),
    question_type VARCHAR(30),
    ordering INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_question_groups_exercise_id ON question_groups (exercise_id);

-- 9. questions (concept_id removed)
CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exercise_id UUID NOT NULL REFERENCES exercises (id),
    question_group_id UUID REFERENCES question_groups (id),
    question_text TEXT NOT NULL,
    question_type VARCHAR(30) NOT NULL,
    image_url VARCHAR(500),
    audio_url VARCHAR(500),
    explanation TEXT,
    points NUMERIC(6,2) NOT NULL DEFAULT 1,
    ordering INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_questions_exercise_id ON questions (exercise_id);
CREATE INDEX idx_questions_question_group_id ON questions (question_group_id);

-- 10. question_options
CREATE TABLE question_options (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES questions (id),
    option_text TEXT NOT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,
    point NUMERIC(6,2) DEFAULT 0,
    explanation TEXT,
    ordering INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_question_options_question_id ON question_options (question_id);

-- 11. user_submissions (teacher_score, teacher_feedback, graded_by removed)
CREATE TABLE user_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users (id),
    exercise_id UUID NOT NULL REFERENCES exercises (id),
    attempt_number INT NOT NULL DEFAULT 1,
    score NUMERIC(6,2),
    max_score NUMERIC(6,2),
    ai_score NUMERIC(6,2),
    ai_feedback TEXT,
    grading_method VARCHAR(20) NOT NULL DEFAULT 'AUTO',
    status VARCHAR(20) NOT NULL DEFAULT 'IN_PROGRESS',
    submitted_at TIMESTAMP,
    graded_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE UNIQUE INDEX uk_user_submissions_attempt ON user_submissions (user_id, exercise_id, attempt_number) WHERE is_deleted = false;
CREATE INDEX idx_user_submissions_user_id ON user_submissions (user_id);
CREATE INDEX idx_user_submissions_exercise_id ON user_submissions (exercise_id);

-- 12. question_answers (teacher_points, teacher_feedback removed)
CREATE TABLE question_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID NOT NULL REFERENCES user_submissions (id),
    question_id UUID NOT NULL REFERENCES questions (id),
    answer_text TEXT,
    selected_options JSONB,
    media_url VARCHAR(500),
    is_correct BOOLEAN,
    points_earned NUMERIC(6,2),
    ai_points NUMERIC(6,2),
    ai_feedback TEXT,
    ai_evaluation_meta JSONB,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_question_answers_submission_id ON question_answers (submission_id);
CREATE INDEX idx_question_answers_question_id ON question_answers (question_id);

-- 13. study_sessions
CREATE TABLE study_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users (id),
    lesson_id UUID REFERENCES lessons (id),
    submission_id UUID REFERENCES user_submissions (id),
    started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP,
    total_duration_sec INT,
    focused_duration_sec INT,
    focus_score NUMERIC(5,2),
    distraction_count INT NOT NULL DEFAULT 0,
    focus_timeline JSONB,
    e_face_score NUMERIC(5,4),
    sentiment_label VARCHAR(50),
    satisfaction_index NUMERIC(5,4),
    detected_aspects JSONB,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_study_sessions_user_id ON study_sessions (user_id);
CREATE INDEX idx_study_sessions_lesson_id ON study_sessions (lesson_id);
CREATE INDEX idx_study_sessions_submission_id ON study_sessions (submission_id);

COMMENT ON COLUMN study_sessions.e_face_score IS 'Facial engagement/emotion score reported by YOLO AI service';
COMMENT ON COLUMN study_sessions.sentiment_label IS 'Overall sentiment label (e.g. POSITIVE, NEUTRAL, NEGATIVE) from AI analytics';
COMMENT ON COLUMN study_sessions.satisfaction_index IS 'Composite learner satisfaction index computed by AI analytics';
COMMENT ON COLUMN study_sessions.detected_aspects IS 'JSONB array of detailed aspect sentiment objects from AI analytics';

-- 14. attention_events
CREATE TABLE attention_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES study_sessions (id),
    event_type VARCHAR(50) NOT NULL,
    occurred_at TIMESTAMP NOT NULL,
    duration_seconds INT,
    confidence NUMERIC(5,4),
    snapshot_url VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_attention_events_session_id ON attention_events (session_id);

-- NOTE: Only insert attention_events when duration_seconds > 5 to prevent table bloat (enforced in service layer).
COMMENT ON TABLE attention_events IS 'Attention distraction/focus events; insert only when duration_seconds > 5 to avoid data bloat.';
