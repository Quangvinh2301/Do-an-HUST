-- Final exam timed sessions per student and course final exam
CREATE TABLE final_exam_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users (id),
    course_id UUID NOT NULL REFERENCES courses (id),
    exercise_id UUID NOT NULL REFERENCES exercises (id),
    started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    submitted_at TIMESTAMP,
    submission_id UUID REFERENCES user_submissions (id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_final_exam_sessions_user_course ON final_exam_sessions (user_id, course_id);
CREATE INDEX idx_final_exam_sessions_user_exercise ON final_exam_sessions (user_id, exercise_id);
CREATE INDEX idx_final_exam_sessions_submission_id ON final_exam_sessions (submission_id);
