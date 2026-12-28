-- V9011: Commercial display-name cleanup for seeded showcase accounts
-- Replaces technical "Dev Student / Dev Teacher / Dev Admin" names visible on public reviews & certificates.

UPDATE users
SET full_name = 'ThS. Hoàng Gia Bảo',
    updated_at = CURRENT_TIMESTAMP,
    updated_by = 'SYSTEM'
WHERE id = '11111111-1111-1111-1111-111111111111'
  AND full_name = 'Dev Teacher';

UPDATE users
SET full_name = 'Nguyễn Minh Anh',
    updated_at = CURRENT_TIMESTAMP,
    updated_by = 'SYSTEM'
WHERE id = '22222222-2222-2222-2222-222222222222'
  AND full_name = 'Dev Student';

UPDATE users
SET full_name = 'Quản trị viên IELTS HUST',
    updated_at = CURRENT_TIMESTAMP,
    updated_by = 'SYSTEM'
WHERE id = '33333333-3333-3333-3333-333333333333'
  AND full_name = 'Dev Admin';
