-- Dev Seed Data for IELTS Flashcard Decks, Cards, and Completion Progress

-- 1. flashcard_decks (3 SYSTEM topic decks, 2 COURSE decks, 1 PERSONAL deck)
INSERT INTO flashcard_decks (id, title, description, topic, difficulty_level, scope, owner_id, course_id, section_id, pass_threshold, is_mandatory, is_published, ordering, created_by)
VALUES
    ('fc000001-0000-0000-0000-000000000001', 'Environment & Climate Action', 'Từ vựng học thuật chủ đề môi trường và phát triển bền vững cho IELTS Writing Task 2 & Speaking Part 3.', 'Environment', 'INTERMEDIATE', 'SYSTEM', '11111111-1111-1111-1111-111111111111', NULL, NULL, 80, FALSE, TRUE, 1, 'teacher@ielts.local'),
    ('fc000001-0000-0000-0000-000000000002', 'Higher Education & Research', 'Thuật ngữ học thuật về giáo dục đại học, phương pháp giảng dạy và nghiên cứu khoa học.', 'Education', 'INTERMEDIATE', 'SYSTEM', '11111111-1111-1111-1111-111111111111', NULL, NULL, 80, FALSE, TRUE, 2, 'teacher@ielts.local'),
    ('fc000001-0000-0000-0000-000000000003', 'Technology & Innovation', 'Từ vựng Band 7.0+ chủ đề công nghệ, tự động hóa và chuyển đổi số.', 'Technology', 'ADVANCED', 'SYSTEM', '33333333-3333-3333-3333-333333333333', NULL, NULL, 80, FALSE, TRUE, 3, 'admin@ielts.local'),
    ('fc000001-0000-0000-0000-000000000004', 'Foundation Vocab 1: Campus & Library', 'Từ vựng nền tảng đi kèm Section 1 giúp nghe hiểu bối cảnh trường đại học và thư viện.', 'Education', 'BEGINNER', 'COURSE', '11111111-1111-1111-1111-111111111111', 'c0000001-0000-0000-0000-000000000001', '5ec00001-0000-0000-0000-000000000001', 75, TRUE, TRUE, 1, 'teacher@ielts.local'),
    ('fc000001-0000-0000-0000-000000000005', 'Foundation Vocab 2: Urban Farming & Ecology', 'Từ vựng trọng tâm cho bài đọc Reading Quiz 1 về nông nghiệp đô thị theo tầng.', 'Environment', 'INTERMEDIATE', 'COURSE', '11111111-1111-1111-1111-111111111111', 'c0000001-0000-0000-0000-000000000001', '5ec00001-0000-0000-0000-000000000002', 75, TRUE, TRUE, 2, 'teacher@ielts.local'),
    ('fc000001-0000-0000-0000-000000000006', 'Từ vựng Reading mình hay nhầm', 'Bộ thẻ cá nhân tổng hợp từ hay gặp trong bài đọc IELTS Academic.', 'Personal', 'INTERMEDIATE', 'PERSONAL', '22222222-2222-2222-2222-222222222222', NULL, NULL, 80, FALSE, TRUE, 1, 'student@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- 2. flashcards
INSERT INTO flashcards (id, deck_id, front_text, phonetic, part_of_speech, back_meaning, example_sentence, ordering, created_by)
VALUES
    -- Deck 1: Environment
    ('ca000001-0000-0000-0000-000000000001', 'fc000001-0000-0000-0000-000000000001', 'sustainable', '/səˈsteɪ.nə.bəl/', 'adj', 'bền vững, có thể duy trì lâu dài', 'Governments should invest in sustainable urban transport to reduce air pollution.', 1, 'teacher@ielts.local'),
    ('ca000001-0000-0000-0000-000000000002', 'fc000001-0000-0000-0000-000000000001', 'biodiversity', '/ˌbaɪ.əʊ.daɪˈvɜː.sə.ti/', 'noun', 'đa dạng sinh học', 'Deforestation poses a severe threat to tropical biodiversity.', 2, 'teacher@ielts.local'),
    ('ca000001-0000-0000-0000-000000000003', 'fc000001-0000-0000-0000-000000000001', 'mitigate', '/ˈmɪt.ɪ.ɡeɪt/', 'verb', 'giảm nhẹ, làm dịu bớt tác động xấu', 'Planting trees along coastlines can help mitigate the impact of severe storms.', 3, 'teacher@ielts.local'),
    ('ca000001-0000-0000-0000-000000000004', 'fc000001-0000-0000-0000-000000000001', 'renewable', '/rɪˈnjuː.ə.bəl/', 'adj', 'có thể tái tạo (năng lượng)', 'Solar and wind power are leading sources of renewable energy.', 4, 'teacher@ielts.local'),
    ('ca000001-0000-0000-0000-000000000005', 'fc000001-0000-0000-0000-000000000001', 'emission', '/ɪˈmɪʃ.ən/', 'noun', 'sự phát thải, khí thải', 'Strict regulations are needed to cut industrial carbon emission levels.', 5, 'teacher@ielts.local'),

    -- Deck 2: Education
    ('ca000001-0000-0000-0000-000000000006', 'fc000001-0000-0000-0000-000000000002', 'curriculum', '/kəˈrɪk.jə.ləm/', 'noun', 'chương trình giảng dạy', 'Coding and data literacy should be integrated into the national curriculum.', 1, 'teacher@ielts.local'),
    ('ca000001-0000-0000-0000-000000000007', 'fc000001-0000-0000-0000-000000000002', 'literacy', '/ˈlɪt.ər.ə.si/', 'noun', 'khả năng đọc viết, trình độ hiểu biết', 'Improving digital literacy among elderly citizens bridges the generation gap.', 2, 'teacher@ielts.local'),
    ('ca000001-0000-0000-0000-000000000008', 'fc000001-0000-0000-0000-000000000002', 'pedagogy', '/ˈped.ə.ɡɒdʒ.i/', 'noun', 'phương pháp sư phạm, khoa học giảng dạy', 'Modern pedagogy emphasizes critical thinking over rote memorization.', 3, 'teacher@ielts.local'),
    ('ca000001-0000-0000-0000-000000000009', 'fc000001-0000-0000-0000-000000000002', 'plagiarism', '/ˈpleɪ.dʒər.ɪ.zəm/', 'noun', 'hành vi đạo văn', 'Universities impose strict penalties for academic plagiarism in research papers.', 4, 'teacher@ielts.local'),
    ('ca000001-0000-0000-0000-000000000010', 'fc000001-0000-0000-0000-000000000002', 'empirical', '/ɪmˈpɪr.ɪ.kəl/', 'adj', 'dựa trên thực nghiệm, quan sát thực tế', 'Their argument is strongly supported by empirical evidence from three clinical trials.', 5, 'teacher@ielts.local'),

    -- Deck 3: Technology
    ('ca000001-0000-0000-0000-000000000011', 'fc000001-0000-0000-0000-000000000003', 'ubiquitous', '/juːˈbɪk.wɪ.təs/', 'adj', 'có mặt ở khắp mọi nơi, phổ biến', 'Smartphones have become ubiquitous in both workplaces and classrooms.', 1, 'admin@ielts.local'),
    ('ca000001-0000-0000-0000-000000000012', 'fc000001-0000-0000-0000-000000000003', 'obsolete', '/ˌɒb.səlˈiːt/', 'adj', 'lỗi thời, không còn được sử dụng', 'Rapid software updates quickly render older hardware obsolete.', 2, 'admin@ielts.local'),
    ('ca000001-0000-0000-0000-000000000013', 'fc000001-0000-0000-0000-000000000003', 'automation', '/ˌɔː.təˈmeɪ.ʃən/', 'noun', 'sự tự động hóa', 'Factory automation can boost productivity while displacing routine manual jobs.', 3, 'admin@ielts.local'),
    ('ca000001-0000-0000-0000-000000000014', 'fc000001-0000-0000-0000-000000000003', 'breakthrough', '/ˈbreɪk.θruː/', 'noun', 'bước đột phá lớn', 'Researchers announced a major breakthrough in battery storage capacity.', 4, 'admin@ielts.local'),
    ('ca000001-0000-0000-0000-000000000015', 'fc000001-0000-0000-0000-000000000003', 'algorithm', '/ˈæl.ɡə.rɪ.ðəm/', 'noun', 'thuật toán', 'Streaming platforms rely on a recommendation algorithm to personalize lessons.', 5, 'admin@ielts.local'),

    -- Deck 4: Course Foundation Vocab 1
    ('ca000001-0000-0000-0000-000000000016', 'fc000001-0000-0000-0000-000000000004', 'catalogue', '/ˈkæt.əl.ɒɡ/', 'noun', 'danh mục sách, hệ thống tra cứu tài liệu', 'You can locate every journal inside the digital library catalogue.', 1, 'teacher@ielts.local'),
    ('ca000001-0000-0000-0000-000000000017', 'fc000001-0000-0000-0000-000000000004', 'overdue', '/ˌəʊ.vəˈdʒuː/', 'adj', 'quá hạn (trả sách, nộp bài)', 'Students must pay a small fine for returning overdue library books.', 2, 'teacher@ielts.local'),
    ('ca000001-0000-0000-0000-000000000018', 'fc000001-0000-0000-0000-000000000004', 'periodical', '/ˌpɪə.riˈɒd.ɪ.kəl/', 'noun', 'ấn phẩm định kỳ (tạp chí học thuật)', 'Each new periodical is displayed on the second-floor reading shelf.', 3, 'teacher@ielts.local'),
    ('ca000001-0000-0000-0000-000000000019', 'fc000001-0000-0000-0000-000000000004', 'orientation', '/ˌɔː.ri.enˈteɪ.ʃən/', 'noun', 'buổi định hướng cho tân sinh viên', 'Freshmen attend a library orientation tour during their first week on campus.', 4, 'teacher@ielts.local'),

    -- Deck 5: Course Foundation Vocab 2
    ('ca000001-0000-0000-0000-000000000020', 'fc000001-0000-0000-0000-000000000005', 'vertical', '/ˈvɜː.tɪ.kəl/', 'adj', 'theo chiều thẳng đứng, nhiều tầng', 'Growing crops in vertical towers maximizes limited urban space.', 1, 'teacher@ielts.local'),
    ('ca000001-0000-0000-0000-000000000021', 'fc000001-0000-0000-0000-000000000005', 'hydroponics', '/ˌhaɪ.drəˈpɒn.ɪks/', 'noun', 'kỹ thuật thủy canh (trồng cây không cần đất)', 'Modern indoor farms use hydroponics to recycle up to 90 percent of their water.', 2, 'teacher@ielts.local'),
    ('ca000001-0000-0000-0000-000000000022', 'fc000001-0000-0000-0000-000000000005', 'yield', '/jiːld/', 'noun', 'sản lượng, năng suất thu hoạch', 'Controlled LED lighting guarantees a consistent crop yield throughout winter.', 3, 'teacher@ielts.local'),
    ('ca000001-0000-0000-0000-000000000023', 'fc000001-0000-0000-0000-000000000005', 'cultivate', '/ˈkʌl.tɪ.veɪt/', 'verb', 'canh tác, trồng trọt', 'City warehouses have been converted to cultivate fresh leafy greens locally.', 4, 'teacher@ielts.local'),

    -- Deck 6: Personal deck for student@ielts.local
    ('ca000001-0000-0000-0000-000000000024', 'fc000001-0000-0000-0000-000000000006', 'resilience', '/rɪˈzɪl.jəns/', 'noun', 'khả năng phục hồi, sức chống chịu', 'Coastal ecosystems show remarkable resilience when protected from overfishing.', 1, 'student@ielts.local'),
    ('ca000001-0000-0000-0000-000000000025', 'fc000001-0000-0000-0000-000000000006', 'indigenous', '/ɪnˈdɪdʒ.ɪ.nəs/', 'adj', 'bản địa, có nguồn gốc địa phương', 'The report highlights indigenous knowledge in preserving forest habitats.', 2, 'student@ielts.local'),
    ('ca000001-0000-0000-0000-000000000026', 'fc000001-0000-0000-0000-000000000006', 'pragmatic', '/præɡˈmæt.ɪk/', 'adj', 'thực tế, thiết thực', 'City planners adopted a pragmatic approach to easing peak-hour congestion.', 3, 'student@ielts.local'),
    ('ca000001-0000-0000-0000-000000000027', 'fc000001-0000-0000-0000-000000000006', 'fluctuate', '/ˈflʌk.tʃu.eɪt/', 'verb', 'dao động, biến động lên xuống', 'Global wheat prices continue to fluctuate due to unpredictable rainfall.', 4, 'student@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- 3. user_deck_progress (student@ielts.local completed Course Deck 1, leaving Deck 2 ready to test live quiz completion)
INSERT INTO user_deck_progress (id, user_id, deck_id, attempts_count, last_score_pct, best_score_pct, is_completed, completed_at, created_by)
VALUES
    ('fd000001-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', 'fc000001-0000-0000-0000-000000000004', 1, 100.00, 100.00, TRUE, CURRENT_TIMESTAMP - INTERVAL '2 days', 'student@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- Update Course c0000001-...0001 progress to reflect 4 lessons + 2 mandatory decks:
-- student@ielts.local: (4 lessons + 1 deck) / 6 = 83.33%
-- student2@ielts.local: (4 lessons + 0 decks) / 6 = 66.67%
UPDATE enrollments
SET progress_percentage = 83.33,
    updated_at = CURRENT_TIMESTAMP,
    updated_by = 'SYSTEM'
WHERE id = 'e1000001-0000-0000-0000-000000000001';

UPDATE enrollments
SET progress_percentage = 66.67,
    updated_at = CURRENT_TIMESTAMP,
    updated_by = 'SYSTEM'
WHERE id = 'e1000001-0000-0000-0000-000000000003';
