-- IELTS Flashcard & Spaced-Repetition / Completion Quiz Schema
-- All tables include the 5 standard audit & soft-delete columns:
--   created_at, created_by, updated_at, updated_by, is_deleted

-- 1. flashcard_decks
CREATE TABLE flashcard_decks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    topic VARCHAR(100) NOT NULL,
    difficulty_level VARCHAR(20),
    scope VARCHAR(20) NOT NULL,
    owner_id UUID NOT NULL REFERENCES users (id),
    course_id UUID REFERENCES courses (id),
    section_id UUID REFERENCES sections (id),
    pass_threshold INT NOT NULL DEFAULT 80,
    is_mandatory BOOLEAN NOT NULL DEFAULT TRUE,
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    ordering INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_flashcard_decks_topic ON flashcard_decks (topic);
CREATE INDEX idx_flashcard_decks_scope ON flashcard_decks (scope);
CREATE INDEX idx_flashcard_decks_owner_id ON flashcard_decks (owner_id);
CREATE INDEX idx_flashcard_decks_course_id ON flashcard_decks (course_id);
CREATE INDEX idx_flashcard_decks_section_id ON flashcard_decks (section_id);

-- 2. flashcards
CREATE TABLE flashcards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deck_id UUID NOT NULL REFERENCES flashcard_decks (id),
    front_text VARCHAR(255) NOT NULL,
    phonetic VARCHAR(100),
    part_of_speech VARCHAR(50),
    back_meaning TEXT NOT NULL,
    example_sentence TEXT,
    ordering INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_flashcards_deck_id ON flashcards (deck_id);

-- 3. user_flashcard_progress (SRS per card)
CREATE TABLE user_flashcard_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users (id),
    flashcard_id UUID NOT NULL REFERENCES flashcards (id),
    mastery_status VARCHAR(20) NOT NULL DEFAULT 'NEW',
    box_level INT NOT NULL DEFAULT 0,
    review_count INT NOT NULL DEFAULT 0,
    next_review_at TIMESTAMP,
    last_reviewed_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE UNIQUE INDEX uk_user_flashcard_progress
    ON user_flashcard_progress (user_id, flashcard_id) WHERE is_deleted = false;
CREATE INDEX idx_user_flashcard_progress_user_id ON user_flashcard_progress (user_id);

-- 4. user_deck_progress (Completion Quiz per deck)
CREATE TABLE user_deck_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users (id),
    deck_id UUID NOT NULL REFERENCES flashcard_decks (id),
    attempts_count INT NOT NULL DEFAULT 0,
    last_score_pct NUMERIC(5,2),
    best_score_pct NUMERIC(5,2),
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255) DEFAULT 'SYSTEM',
    updated_at TIMESTAMP,
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE UNIQUE INDEX uk_user_deck_progress
    ON user_deck_progress (user_id, deck_id) WHERE is_deleted = false;
CREATE INDEX idx_user_deck_progress_user_id ON user_deck_progress (user_id);
