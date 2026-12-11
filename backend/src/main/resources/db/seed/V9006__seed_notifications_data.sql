-- Dev Seed Data for Notifications & Email Preferences

INSERT INTO user_notification_preferences (id, user_id, email_enabled, email_on_graded, email_on_announcement, email_on_deadline, email_on_enrollment, created_by)
VALUES
    ('9b000001-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', TRUE, TRUE, TRUE, TRUE, TRUE, 'SYSTEM'),
    ('9b000001-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222223', TRUE, TRUE, TRUE, TRUE, TRUE, 'SYSTEM')
ON CONFLICT (id) DO NOTHING;

INSERT INTO notifications (
    id, recipient_id, sender_id, course_id, type, title, message, action_url,
    reference_id, is_read, read_at, email_requested, email_status, created_at, created_by
)
VALUES
    (
        '9a000001-0000-0000-0000-000000000001',
        '22222222-2222-2222-2222-222222222222',
        '11111111-1111-1111-1111-111111111111',
        'c0000001-0000-0000-0000-000000000001',
        'TEACHER_ANNOUNCEMENT',
        'Nhắc lịch ôn tập Writing & Speaking tuần này',
        'Thầy/Cô đã bổ sung bộ Flashcard chủ đề Urban Farming và mở bài luyện Writing Task 2 mới. Các em hoàn thành sớm để giữ nhịp độ học nhé!',
        '/learn/c0000001-0000-0000-0000-000000000001/5ec00001-0000-0000-0000-000000000001/overview',
        'seed-announcement-1',
        FALSE,
        NULL,
        TRUE,
        'SKIPPED',
        CURRENT_TIMESTAMP - INTERVAL '2 hours',
        'teacher@ielts.local'
    ),
    (
        '9a000001-0000-0000-0000-000000000002',
        '22222222-2222-2222-2222-222222222222',
        NULL,
        'c0000001-0000-0000-0000-000000000001',
        'FINAL_EXAM_UNLOCKED',
        'Bạn đã mở khóa Final Exam!',
        'Chúc mừng bạn đã hoàn thành toàn bộ bài học trong khóa Foundation IELTS 5.5. Bạn đã đủ điều kiện tham dự kỳ thi cuối khóa.',
        '/learn/c0000001-0000-0000-0000-000000000001/5ec00001-0000-0000-0000-000000000001/final-test',
        'final-exam-unlock:c0000001-0000-0000-0000-000000000001',
        FALSE,
        NULL,
        TRUE,
        'SKIPPED',
        CURRENT_TIMESTAMP - INTERVAL '1 day',
        'SYSTEM'
    ),
    (
        '9a000001-0000-0000-0000-000000000003',
        '22222222-2222-2222-2222-222222222222',
        NULL,
        'c0000001-0000-0000-0000-000000000001',
        'COURSE_ENROLLED',
        'Đăng ký thành công khóa Foundation IELTS 5.5',
        'Chào mừng bạn tham gia khóa Foundation IELTS 5.5! Hãy bắt đầu từ Giai đoạn 1 và đặt mục tiêu học mỗi ngày.',
        '/learn/c0000001-0000-0000-0000-000000000001/5ec00001-0000-0000-0000-000000000001/overview',
        'enroll:c0000001-0000-0000-0000-000000000001',
        TRUE,
        CURRENT_TIMESTAMP - INTERVAL '5 days',
        FALSE,
        'NONE',
        CURRENT_TIMESTAMP - INTERVAL '9 days',
        'SYSTEM'
    )
ON CONFLICT (id) DO NOTHING;
