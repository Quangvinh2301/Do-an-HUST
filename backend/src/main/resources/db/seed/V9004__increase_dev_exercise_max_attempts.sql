UPDATE exercises
SET max_attempts = 50,
    updated_at = CURRENT_TIMESTAMP,
    updated_by = 'SYSTEM'
WHERE is_deleted = FALSE
  AND exercise_type IN ('PRACTICE', 'QUIZ')
  AND max_attempts IS NOT NULL
  AND max_attempts < 50;

UPDATE exercises
SET max_attempts = 20,
    updated_at = CURRENT_TIMESTAMP,
    updated_by = 'SYSTEM'
WHERE is_deleted = FALSE
  AND exercise_type = 'FINAL_EXAM'
  AND max_attempts IS NOT NULL
  AND max_attempts < 20;
