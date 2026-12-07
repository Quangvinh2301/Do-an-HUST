-- Vocabulary & Idiom lookups per student and study session
CREATE TABLE vocab_lookups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users (id),
    study_session_id UUID REFERENCES study_sessions (id),
    lesson_id UUID REFERENCES lessons (id),
    exercise_id UUID REFERENCES exercises (id),
    query_term VARCHAR(255) NOT NULL,
    normalized_term VARCHAR(255) NOT NULL,
    entry_type VARCHAR(32) NOT NULL DEFAULT 'WORD',
    phonetic VARCHAR(150),
    part_of_speech VARCHAR(60),
    meaning_vi TEXT NOT NULL,
    usage_note TEXT,
    example_en TEXT,
    context_sentence TEXT,
    lookup_count INT NOT NULL DEFAULT 1,
    last_looked_up_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_vocab_lookups_user_time ON vocab_lookups (user_id, last_looked_up_at DESC);
CREATE INDEX idx_vocab_lookups_user_norm ON vocab_lookups (user_id, normalized_term);
CREATE INDEX idx_vocab_lookups_session ON vocab_lookups (study_session_id);
