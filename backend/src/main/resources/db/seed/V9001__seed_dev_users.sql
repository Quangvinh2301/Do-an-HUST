INSERT INTO users (id, email, password_hash, full_name, role, is_active, created_by)
VALUES
    ('11111111-1111-1111-1111-111111111111', 'teacher@ielts.local', '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'Dev Teacher', 'TEACHER', TRUE, 'SYSTEM'),
    ('22222222-2222-2222-2222-222222222222', 'student@ielts.local', '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'Dev Student', 'STUDENT', TRUE, 'SYSTEM')
ON CONFLICT (id) DO NOTHING;
