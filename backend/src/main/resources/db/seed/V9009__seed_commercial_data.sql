-- V9009: Commercial pricing, vouchers, sample orders, reviews, discussions, notifications & certificate

-- 1. Set realistic commercial pricing for seeded courses (keep Foundation & Starter courses free for open trial)
UPDATE courses SET price_vnd = 0, original_price_vnd = 490000, is_featured = true
WHERE id = 'c0000001-0000-0000-0000-000000000001';

UPDATE courses SET price_vnd = 690000, original_price_vnd = 990000, is_featured = true
WHERE id = 'c0000002-0000-0000-0000-000000000002';

UPDATE courses SET price_vnd = 0, original_price_vnd = 390000, is_featured = false
WHERE id = 'c0000003-0000-0000-0000-000000000003';

UPDATE courses SET price_vnd = 790000, original_price_vnd = 1190000, is_featured = true
WHERE id = 'c0000004-0000-0000-0000-000000000004';

UPDATE courses SET price_vnd = 890000, original_price_vnd = 1290000, is_featured = true
WHERE id = 'c0000005-0000-0000-0000-000000000005';

UPDATE courses SET price_vnd = 590000, original_price_vnd = 850000, is_featured = false
WHERE id = 'c0000006-0000-0000-0000-000000000006';

UPDATE courses SET price_vnd = 990000, original_price_vnd = 1490000, is_featured = true
WHERE id = 'c0000007-0000-0000-0000-000000000007';

UPDATE courses SET price_vnd = 1290000, original_price_vnd = 1890000, is_featured = true
WHERE id = 'c0000008-0000-0000-0000-000000000008';

-- 2. Seed commercial vouchers
INSERT INTO vouchers (id, code, description, discount_percent, max_discount_vnd, min_order_vnd, max_uses, used_count, is_active, expires_at)
VALUES
    ('d1000001-0000-0000-0000-000000000001', 'HUST2026', 'Ưu đãi sinh viên Đại học Bách khoa Hà Nội giảm 20%', 20, 300000, 200000, 500, 14, true, CURRENT_TIMESTAMP + INTERVAL '365 days'),
    ('d1000001-0000-0000-0000-000000000002', 'IELTS50', 'Voucher khai giảng giảm 50% (tối đa 500.000đ)', 50, 500000, 250000, 200, 6, true, CURRENT_TIMESTAMP + INTERVAL '180 days'),
    ('d1000001-0000-0000-0000-000000000003', 'WELCOME10', 'Chào mừng học viên mới giảm 10%', 10, 150000, 0, 1000, 29, true, CURRENT_TIMESTAMP + INTERVAL '365 days')
ON CONFLICT (id) DO NOTHING;

-- 3. Seed sample commercial orders for Admin Revenue dashboard
INSERT INTO orders (id, order_code, user_id, order_type, course_id, amount_vnd, discount_vnd, final_amount_vnd, voucher_code, payment_method, status, transfer_content, paid_at, created_at)
VALUES
    ('d2000001-0000-0000-0000-000000000001', 'ORD20260001', '22222222-2222-2222-2222-222222222222', 'COURSE', 'c0000002-0000-0000-0000-000000000002', 690000, 138000, 552000, 'HUST2026', 'VIETQR', 'PAID', 'IELTS ORD20260001', CURRENT_TIMESTAMP - INTERVAL '12 days', CURRENT_TIMESTAMP - INTERVAL '12 days'),
    ('d2000001-0000-0000-0000-000000000002', 'ORD20260002', '22222222-2222-2222-2222-222222222223', 'PRO_PLAN', NULL, 299000, 29900, 269100, 'WELCOME10', 'VIETQR', 'PAID', 'IELTS ORD20260002', CURRENT_TIMESTAMP - INTERVAL '6 days', CURRENT_TIMESTAMP - INTERVAL '6 days'),
    ('d2000001-0000-0000-0000-000000000003', 'ORD20260003', '22222222-2222-2222-2222-222222222223', 'COURSE', 'c0000005-0000-0000-0000-000000000005', 890000, 178000, 712000, 'HUST2026', 'VIETQR', 'PAID', 'IELTS ORD20260003', CURRENT_TIMESTAMP - INTERVAL '2 days', CURRENT_TIMESTAMP - INTERVAL '2 days')
ON CONFLICT (id) DO NOTHING;

-- Upgrade student2 to PRO to reflect paid plan
UPDATE users SET plan_tier = 'PRO', plan_expires_at = CURRENT_TIMESTAMP + INTERVAL '30 days', ai_quota_limit = 50
WHERE id = '22222222-2222-2222-2222-222222222223';

-- 4. Seed authentic student reviews
INSERT INTO course_reviews (id, course_id, user_id, rating, comment, created_at)
VALUES
    ('d3000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', 5, 'Lộ trình 4 kỹ năng rõ ràng, chấm Writing Task 2 bằng AI chỉ ra lỗi ngữ pháp và bài nâng cấp Band 7.5+ rất dễ học theo.', CURRENT_TIMESTAMP - INTERVAL '5 days'),
    ('d3000001-0000-0000-0000-000000000002', 'c0000001-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222223', 5, 'Flashcard SRS và tính năng theo dõi tập trung qua webcam giúp mình duy trì thói quen luyện đề mỗi tối.', CURRENT_TIMESTAMP - INTERVAL '3 days'),
    ('d3000001-0000-0000-0000-000000000003', 'c0000002-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222222', 5, 'Bộ đề Listening & Reading sát đề thi máy tính thật, có highlight trực tiếp và giải thích chi tiết từng câu.', CURRENT_TIMESTAMP - INTERVAL '4 days'),
    ('d3000001-0000-0000-0000-000000000004', 'c0000005-0000-0000-0000-000000000005', '22222222-2222-2222-2222-222222222223', 5, 'Phòng luyện Speaking có Whisper nhận diện giọng nói rất chuẩn, kèm nhận xét phát âm và từ vựng học thuật.', CURRENT_TIMESTAMP - INTERVAL '1 day')
ON CONFLICT (id) DO NOTHING;

-- 5. Seed sample Q&A discussions under first lesson
INSERT INTO lesson_discussions (id, lesson_id, user_id, parent_id, content, created_at)
VALUES
    ('d4000001-0000-0000-0000-000000000001', '1e500001-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', NULL, 'Thầy ơi trong IELTS Listening Section 1 khi người nói tự sửa số điện thoại hoặc tên riêng thì mình nên ghi chú thế nào để không bị sót ạ?', CURRENT_TIMESTAMP - INTERVAL '2 days'),
    ('d4000001-0000-0000-0000-000000000002', '1e500001-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'd4000001-0000-0000-0000-000000000001', 'Rất hay em nhé! Em chú ý các từ báo hiệu bẫy sửa đáp án (distractors) như "actually", "sorry, I meant", "wait, that changed to". Luôn nghe hết trọn câu trước khi chốt đáp án cuối cùng.', CURRENT_TIMESTAMP - INTERVAL '1 day')
ON CONFLICT (id) DO NOTHING;

-- 6. Seed welcome notifications
INSERT INTO notifications (id, user_id, title, message, type, link_url, is_read, created_at)
VALUES
    ('d5000001-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', 'Chào mừng đến với IELTS HUST AI', 'Tài khoản của bạn có 10 lượt chấm Writing/Speaking AI miễn phí trong tháng này. Dùng mã HUST2026 để giảm 20% khi nâng cấp gói Pro!', 'SYSTEM', '/pricing', false, CURRENT_TIMESTAMP - INTERVAL '2 hours'),
    ('d5000001-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222222', 'Đơn hàng ORD20260001 đã kích hoạt', 'Bạn đã mở khóa thành công khóa học IELTS Listening & Reading Intensive.', 'ORDER', '/orders', true, CURRENT_TIMESTAMP - INTERVAL '12 days')
ON CONFLICT (id) DO NOTHING;

-- 7. Seed a verifiable demo certificate
INSERT INTO certificates (id, certificate_code, user_id, course_id, overall_band, cefr_level, issued_at)
VALUES
    ('d6000001-0000-0000-0000-000000000001', 'HUST-IELTS-2026-0001', '22222222-2222-2222-2222-222222222222', 'c0000001-0000-0000-0000-000000000001', 6.5, 'B2 Upper-Intermediate', CURRENT_TIMESTAMP - INTERVAL '1 day')
ON CONFLICT (id) DO NOTHING;
