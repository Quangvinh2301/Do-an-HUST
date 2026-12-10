INSERT INTO users (id, email, password_hash, full_name, role, is_active, created_by)
VALUES
    ('33333333-3333-3333-3333-333333333333', 'admin@ielts.local', '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'Dev Admin', 'ADMIN', TRUE, 'SYSTEM')
ON CONFLICT (id) DO NOTHING;
