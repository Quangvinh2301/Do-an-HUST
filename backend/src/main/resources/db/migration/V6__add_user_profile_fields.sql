-- Add learner/instructor profile preference columns to users table
ALTER TABLE users
    ADD COLUMN IF NOT EXISTS phone VARCHAR(30),
    ADD COLUMN IF NOT EXISTS target_band NUMERIC(3, 1),
    ADD COLUMN IF NOT EXISTS current_level VARCHAR(20),
    ADD COLUMN IF NOT EXISTS qualification VARCHAR(255),
    ADD COLUMN IF NOT EXISTS bio TEXT;
