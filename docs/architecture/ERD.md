# Sơ đồ Cơ sở Dữ liệu (ERD — Flyway `V1` → `V6`)

Toàn bộ lược đồ PostgreSQL gồm **19 bảng nghiệp vụ** quản lý bởi Flyway (`V1`–`V6`), hỗ trợ Soft Delete (`is_deleted`) và JPA Auditing (`created_at`, `created_by`, `updated_at`, `updated_by`).

```mermaid
erDiagram
    users ||--o{ courses : "teaches (teacher_id)"
    users ||--o{ enrollments : "enrolls"
    users ||--o{ lesson_progress : "tracks"
    users ||--o{ user_submissions : "submits"
    users ||--o{ final_exam_sessions : "takes"
    users ||--o{ study_sessions : "records AI"
    users ||--o{ vocab_lookups : "looks up"
    users ||--o{ flashcard_decks : "owns"
    users ||--o{ user_flashcard_progress : "reviews"
    users ||--o{ user_deck_progress : "completes"

    courses ||--o{ sections : "contains"
    courses ||--o{ enrollments : "has"
    courses ||--o{ exercises : "contains"
    courses ||--o{ final_exam_sessions : "gates"
    courses ||--o{ flashcard_decks : "links mandatory decks"

    sections ||--o{ lessons : "contains"
    sections ||--o{ flashcard_decks : "optional section deck"

    lessons ||--o{ lesson_progress : "tracked by"
    lessons ||--o{ exercises : "attaches"
    lessons ||--o{ study_sessions : "monitored in"

    exercises ||--o{ question_groups : "organizes"
    exercises ||--o{ questions : "contains"
    exercises ||--o{ user_submissions : "attempted via"
    exercises ||--o{ final_exam_sessions : "timed session"

    question_groups ||--o{ questions : "groups"
    questions ||--o{ question_options : "has choices/keys"
    questions ||--o{ question_answers : "answered in"

    user_submissions ||--o{ question_answers : "contains"
    user_submissions ||--o{ study_sessions : "linked session"

    study_sessions ||--o{ attention_events : "logs (>5s)"
    study_sessions ||--o{ vocab_lookups : "contextualizes"

    flashcard_decks ||--o{ flashcards : "contains"
    flashcard_decks ||--o{ user_deck_progress : "tracked by"
    flashcards ||--o{ user_flashcard_progress : "spaced repetition"

    users {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar full_name
        varchar role
        boolean is_active
        varchar phone
        numeric target_band
        varchar current_level
        varchar qualification
        text bio
    }

    courses {
        uuid id PK
        uuid teacher_id FK
        varchar title
        varchar difficulty_level
        int estimated_duration
        numeric pass_threshold
        boolean is_active
    }

    enrollments {
        uuid id PK
        uuid user_id FK
        uuid course_id FK
        numeric progress_percentage
        numeric final_exam_score
        boolean is_passed
    }

    study_sessions {
        uuid id PK
        uuid user_id FK
        uuid lesson_id FK
        uuid submission_id FK
        numeric focus_score
        int distraction_count
        jsonb focus_timeline
        numeric e_face_score
        varchar sentiment_label
        numeric satisfaction_index
        jsonb detected_aspects
    }

    user_submissions {
        uuid id PK
        uuid user_id FK
        uuid exercise_id FK
        int attempt_number
        numeric score
        numeric max_score
        numeric ai_score
        varchar grading_method
        varchar status
    }
```

## Danh sách các bản Migration Flyway

| Phiên bản | File | Nội dung chính |
| :--- | :--- | :--- |
| `V1` | `V1__init.sql` | Bật extension `pgcrypto` cho `gen_random_uuid()`. |
| `V2` | `V2__init_lms_schema.sql` | Tạo 14 bảng lõi LMS, bài thi, chấm điểm và giám sát tập trung (`users`, `courses`, `sections`, `lessons`, `enrollments`, `lesson_progress`, `exercises`, `question_groups`, `questions`, `question_options`, `user_submissions`, `question_answers`, `study_sessions`, `attention_events`). |
| `V3` | `V3__add_final_exam_sessions.sql` | Bảng `final_exam_sessions` quản lý đồng hồ thi cuối khóa phía server. |
| `V4` | `V4__add_flashcards.sql` | Bảng `flashcard_decks`, `flashcards`, `user_flashcard_progress`, `user_deck_progress`. |
| `V5` | `V5__add_vocab_lookups.sql` | Bảng `vocab_lookups` lưu lịch sử tra từ điển AI theo học viên và phiên học. |
| `V6` | `V6__add_user_profile_fields.sql` | Mở rộng bảng `users` với `phone`, `target_band`, `current_level`, `qualification`, `bio`. |
