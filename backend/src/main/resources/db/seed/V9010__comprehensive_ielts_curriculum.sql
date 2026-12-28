-- V9010: Comprehensive Exam-Ready IELTS Curriculum Expansion across all 8 courses
-- Aligns roadmap, lessons, exam-style drills, final exams, and flashcard decks with official IELTS frameworks:
-- Cambridge IELTS 15-19, Official IELTS Practice Materials (1 & 2), IELTS Practice Tests Plus,
-- IDP Vietnam & British Council Computer-Delivered IELTS, BBC 6-Minute English,
-- Collins Reading/Speaking for IELTS, Improve Your Reading/Writing Skills,
-- Longman Essay Activators, IELTS Writing Step by Step, 31 High-Scoring Formulas, Mat Clark / Mark Allen.

-- ============================================================================
-- 1. Additional Sections (7 new modules completing full A-Z roadmaps)
-- ============================================================================
INSERT INTO sections (id, course_id, skill_type, title, description, ordering, created_by)
VALUES
    -- Course 2: Listening & Reading Intensive (Modules 3 & 4)
    ('5ec00002-0000-0000-0000-000000000003', 'c0000002-0000-0000-0000-000000000002', 'LISTENING', 'Module 3: Section 3 & 4 Academic Listening Drills', 'Luyện Flow-Chart, Diagram Completion và bẫy nối âm theo chuẩn thi máy tính IDP & British Council.', 3, 'teacher2@ielts.local'),
    ('5ec00002-0000-0000-0000-000000000004', 'c0000002-0000-0000-0000-000000000002', 'READING', 'Module 4: Computer-Delivered Reading Speed & Review', 'Chiến lược highlight trên màn hình, kiểm soát tốc độ 60 phút và đối chiếu đáp án Cambridge IELTS.', 4, 'teacher2@ielts.local'),
    -- Course 3: Pre-Foundation 0 - 4.5 (Complete 4th skill: Writing Starter)
    ('5ec00003-0000-0000-0000-000000000004', 'c0000003-0000-0000-0000-000000000003', 'WRITING', 'Chương 4: Viết câu chuẩn học thuật & Đoạn văn nền tảng', 'Xây dựng câu đúng ngữ pháp, tránh lỗi dịch word-by-word và viết đoạn văn hoàn chỉnh theo IELTS Writing Step by Step.', 4, 'teacher2@ielts.local'),
    -- Course 4: Writing Mastery 6.5+ (Module 3: Grammar Precision & Cambridge Review)
    ('5ec00004-0000-0000-0000-000000000003', 'c0000004-0000-0000-0000-000000000004', 'WRITING', 'Module 3: Kiểm soát tiêu chí Band 7.0+ & Luyện đề Cambridge', 'Rà soát 4 tiêu chí chấm thi chính thức (TA/TR, CC, LR, GRA) và chữa lỗi học thuật thường gặp.', 3, 'teacher@ielts.local'),
    -- Course 5: Speaking Fluency Lab (Module 3: Pronunciation & Virtual Speaking Room)
    ('5ec00005-0000-0000-0000-000000000003', 'c0000005-0000-0000-0000-000000000005', 'SPEAKING', 'Module 3: Ngữ điệu, Nối âm & Phòng thi Speaking ảo', 'Luyện Connected Speech, Sentence Stress, Chunking và mô phỏng phòng thi thật 3 phần.', 3, 'teacher@ielts.local'),
    -- Course 6: Academic Reading 7.0 - 8.0+ (Module 3: Passage 3 Inference & IELTS Plus)
    ('5ec00006-0000-0000-0000-000000000003', 'c0000006-0000-0000-0000-000000000006', 'READING', 'Module 3: Suy luận Passage 3 & Đề khó IELTS Practice Tests Plus', 'Xử lý câu phức đa mệnh đề, suy luận thái độ tác giả và phân bổ thời gian 15-20-25 phút.', 3, 'teacher2@ielts.local'),
    -- Course 7: Listening 7.5+ (Module 3: Multi-Accent Shadowing & Dictation)
    ('5ec00007-0000-0000-0000-000000000003', 'c0000007-0000-0000-0000-000000000007', 'LISTENING', 'Module 3: Giọng Anh-Úc-Mỹ, BBC 6-Minute & Chép chính tả', 'Nâng tốc độ phản xạ nghe qua BBC 6-Minute English, Shadowing và kiểm soát 2 phút rà soát trên máy tính.', 3, 'teacher2@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 2. Expanded Lessons (36 new lessons across all 8 courses -> total 58 lessons)
-- ============================================================================
INSERT INTO lessons (id, section_id, title, lesson_type, video_url, video_duration, document_url, ordering, created_by)
VALUES
    -- Course 1: IELTS Foundation 5.5 - 6.5 (+8 lessons -> total 12)
    ('1e500001-0000-0000-0000-000000000011', '5ec00001-0000-0000-0000-000000000001', 'Lesson 2: Map & Plan Labelling (Listening Strategies for IELTS)', 'VIDEO', 'https://cdn.ielts-lms.local/videos/c1-listening-map.mp4', 840, NULL, 2, 'teacher@ielts.local'),
    ('1e500001-0000-0000-0000-000000000012', '5ec00001-0000-0000-0000-000000000001', 'Lesson 3: BBC 6-Minute English — Giọng Anh-Anh & Ghi chú nhanh', 'MIXED', 'https://cdn.ielts-lms.local/videos/c1-listening-bbc6m.mp4', 780, 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english', 3, 'teacher@ielts.local'),
    ('1e500001-0000-0000-0000-000000000013', '5ec00001-0000-0000-0000-000000000002', 'Lesson 2: Sentence & Summary Completion (Collins Reading)', 'MIXED', 'https://cdn.ielts-lms.local/videos/c1-reading-summary.mp4', 900, 'https://www.idp.com/vietnam/ielts/prepare-for-ielts/material/', 2, 'teacher@ielts.local'),
    ('1e500001-0000-0000-0000-000000000014', '5ec00001-0000-0000-0000-000000000002', 'Lesson 3: Matching Information & Multiple Choice (Cambridge 18-19)', 'DOCUMENT', NULL, NULL, 'https://www.britishcouncil.vn/thi/ielts/chuan-bi/blog/tron-bo-tai-lieu-tiep-suc-ielts-thi-may-tinh', 3, 'teacher@ielts.local'),
    ('1e500001-0000-0000-0000-000000000015', '5ec00001-0000-0000-0000-000000000003', 'Lesson 2: Writing Task 1 — Line & Bar Charts (Step by Step)', 'MIXED', 'https://cdn.ielts-lms.local/videos/c1-writing-task1.mp4', 1020, 'https://www.idp.com/vietnam/ielts/prepare-for-ielts/material/', 2, 'teacher@ielts.local'),
    ('1e500001-0000-0000-0000-000000000016', '5ec00001-0000-0000-0000-000000000003', 'Lesson 3: Paraphrasing & Linking Devices (Longman Essay Activators)', 'DOCUMENT', NULL, NULL, 'https://www.britishcouncil.vn/thi/ielts/chuan-bi/blog/tron-bo-tai-lieu-tiep-suc-ielts-thi-may-tinh', 3, 'teacher@ielts.local'),
    ('1e500001-0000-0000-0000-000000000017', '5ec00001-0000-0000-0000-000000000004', 'Lesson 2: 31 High-Scoring Formulas cho Speaking Part 1 & 2', 'VIDEO', 'https://cdn.ielts-lms.local/videos/c1-speaking-31formulas.mp4', 880, NULL, 2, 'teacher@ielts.local'),
    ('1e500001-0000-0000-0000-000000000018', '5ec00001-0000-0000-0000-000000000004', 'Lesson 3: Collocations & Fluency Builders (Collins Speaking)', 'MIXED', 'https://cdn.ielts-lms.local/videos/c1-speaking-collins.mp4', 810, 'https://www.idp.com/vietnam/ielts/prepare-for-ielts/material/', 3, 'teacher@ielts.local'),

    -- Course 2: IELTS Listening & Reading Intensive (+4 lessons -> total 6)
    ('1e500002-0000-0000-0000-000000000011', '5ec00001-0000-0000-0000-000000000005', 'Lesson 2: Form, Table & Note Completion (Recent Actual Listening)', 'VIDEO', 'https://cdn.ielts-lms.local/videos/c2-listening-forms.mp4', 780, NULL, 2, 'teacher2@ielts.local'),
    ('1e500002-0000-0000-0000-000000000012', '5ec00001-0000-0000-0000-000000000006', 'Lesson 2: Yes/No/Not Given & Writer Views (Improve Your Reading)', 'MIXED', 'https://cdn.ielts-lms.local/videos/c2-reading-ynng.mp4', 900, 'https://www.idp.com/vietnam/ielts/prepare-for-ielts/material/', 2, 'teacher2@ielts.local'),
    ('1e500002-0000-0000-0000-000000000013', '5ec00002-0000-0000-0000-000000000003', 'Lesson 3: Flow-Chart & Diagram Completion (IDP & BC Computer Test)', 'VIDEO', 'https://cdn.ielts-lms.local/videos/c2-listening-flowchart.mp4', 870, NULL, 1, 'teacher2@ielts.local'),
    ('1e500002-0000-0000-0000-000000000014', '5ec00002-0000-0000-0000-000000000004', 'Lesson 4: Chiến lược thi máy tính British Council & Highlighting 60 phút', 'DOCUMENT', NULL, NULL, 'https://www.britishcouncil.vn/thi/ielts/chuan-bi/blog/tron-bo-tai-lieu-tiep-suc-ielts-thi-may-tinh', 1, 'teacher2@ielts.local'),

    -- Course 3: IELTS Pre-Foundation 0 - 4.5 (+4 lessons -> total 7)
    ('1e500003-0000-0000-0000-000000000011', '5ec00003-0000-0000-0000-000000000001', 'Bài 2: Nghe Số đếm, Ngày tháng, Đánh vần tên & BBC 6-Minute Starter', 'VIDEO', 'https://cdn.ielts-lms.local/videos/c3-listening-numbers.mp4', 780, NULL, 2, 'teacher2@ielts.local'),
    ('1e500003-0000-0000-0000-000000000012', '5ec00003-0000-0000-0000-000000000002', 'Bài 2: 600 Từ vựng chủ đề cốt lõi & Scanning cơ bản (Collins Reading)', 'DOCUMENT', NULL, NULL, 'https://www.idp.com/vietnam/ielts/prepare-for-ielts/material/', 2, 'teacher2@ielts.local'),
    ('1e500003-0000-0000-0000-000000000013', '5ec00003-0000-0000-0000-000000000003', 'Bài 2: Phát âm đuôi -s/-ed, Trọng âm câu & Collins Speaking Starter', 'VIDEO', 'https://cdn.ielts-lms.local/videos/c3-speaking-endings.mp4', 750, NULL, 2, 'teacher2@ielts.local'),
    ('1e500003-0000-0000-0000-000000000014', '5ec00003-0000-0000-0000-000000000004', 'Bài 4: Từ câu đơn đến đoạn văn IELTS hoàn chỉnh (Writing Step by Step)', 'MIXED', 'https://cdn.ielts-lms.local/videos/c3-writing-starter.mp4', 860, 'https://www.idp.com/vietnam/ielts/prepare-for-ielts/material/', 1, 'teacher2@ielts.local'),

    -- Course 4: IELTS Writing Mastery 6.5+ (+4 lessons -> total 7)
    ('1e500004-0000-0000-0000-000000000011', '5ec00004-0000-0000-0000-000000000001', 'Bài 3: Process Diagrams & Mixed Charts (IELTS Writing Step by Step)', 'MIXED', 'https://cdn.ielts-lms.local/videos/c4-task1-process.mp4', 960, 'https://www.idp.com/vietnam/ielts/prepare-for-ielts/material/', 3, 'teacher@ielts.local'),
    ('1e500004-0000-0000-0000-000000000012', '5ec00004-0000-0000-0000-000000000002', 'Bài 4: Cause-Solution & Two-Part Questions (Improve Your IELTS Writing)', 'VIDEO', 'https://cdn.ielts-lms.local/videos/c4-task2-causes.mp4', 1020, NULL, 2, 'teacher@ielts.local'),
    ('1e500004-0000-0000-0000-000000000013', '5ec00004-0000-0000-0000-000000000002', 'Bài 5: Paraphrase & Academic Collocations (Longman Essay Activators)', 'DOCUMENT', NULL, NULL, 'https://www.britishcouncil.vn/thi/ielts/chuan-bi/blog/tron-bo-tai-lieu-tiep-suc-ielts-thi-may-tinh', 3, 'teacher@ielts.local'),
    ('1e500004-0000-0000-0000-000000000014', '5ec00004-0000-0000-0000-000000000003', 'Bài 6: Checklist 4 tiêu chí chấm Writing IDP/BC & Sửa lỗi kinh điển', 'MIXED', 'https://cdn.ielts-lms.local/videos/c4-writing-rubric.mp4', 900, 'https://www.idp.com/vietnam/ielts/prepare-for-ielts/material/', 1, 'teacher@ielts.local'),

    -- Course 5: IELTS Speaking Fluency & Pronunciation Lab (+4 lessons -> total 6)
    ('1e500005-0000-0000-0000-000000000011', '5ec00005-0000-0000-0000-000000000001', 'Bài 2: 31 High-Scoring Formulas cho Part 1 (Preferences, Habits, Past)', 'VIDEO', 'https://cdn.ielts-lms.local/videos/c5-speaking-p1-formulas.mp4', 920, NULL, 2, 'teacher@ielts.local'),
    ('1e500005-0000-0000-0000-000000000012', '5ec00005-0000-0000-0000-000000000001', 'Bài 3: Cấu trúc kể chuyện Part 2 theo 4 nhóm chủ đề lớn (Collins Speaking)', 'MIXED', 'https://cdn.ielts-lms.local/videos/c5-speaking-p2-collins.mp4', 960, 'https://www.idp.com/vietnam/ielts/prepare-for-ielts/material/', 3, 'teacher@ielts.local'),
    ('1e500005-0000-0000-0000-000000000013', '5ec00005-0000-0000-0000-000000000002', 'Bài 4: Mat Clark & Mark Allen — Dẫn dắt & So sánh xã hội Part 3', 'DOCUMENT', NULL, NULL, 'https://www.britishcouncil.vn/thi/ielts/chuan-bi/blog/tron-bo-tai-lieu-tiep-suc-ielts-thi-may-tinh', 2, 'teacher@ielts.local'),
    ('1e500005-0000-0000-0000-000000000014', '5ec00005-0000-0000-0000-000000000003', 'Bài 5: Connected Speech, Chunking & Intonation chuẩn giám khảo IDP/BC', 'VIDEO', 'https://cdn.ielts-lms.local/videos/c5-speaking-intonation.mp4', 880, NULL, 1, 'teacher@ielts.local'),

    -- Course 6: IELTS Academic Reading 7.0 - 8.0+ (+4 lessons -> total 6)
    ('1e500006-0000-0000-0000-000000000011', '5ec00006-0000-0000-0000-000000000001', 'Bài 2: Yes/No/Not Given — Nhận diện thái độ và ẩn ý tác giả', 'MIXED', 'https://cdn.ielts-lms.local/videos/c6-reading-ynng.mp4', 960, 'https://www.idp.com/vietnam/ielts/prepare-for-ielts/material/', 2, 'teacher2@ielts.local'),
    ('1e500006-0000-0000-0000-000000000012', '5ec00006-0000-0000-0000-000000000002', 'Bài 3: Matching Features & Researchers (Cambridge IELTS 17-19)', 'VIDEO', 'https://cdn.ielts-lms.local/videos/c6-reading-features.mp4', 1020, NULL, 2, 'teacher2@ielts.local'),
    ('1e500006-0000-0000-0000-000000000013', '5ec00006-0000-0000-0000-000000000003', 'Bài 4: Academic Inference & Complex Sentence Breakdown (IELTS Plus)', 'DOCUMENT', NULL, NULL, 'https://www.britishcouncil.vn/thi/ielts/chuan-bi/blog/tron-bo-tai-lieu-tiep-suc-ielts-thi-may-tinh', 1, 'teacher2@ielts.local'),
    ('1e500006-0000-0000-0000-000000000014', '5ec00006-0000-0000-0000-000000000003', 'Bài 5: Quản trị 60 phút Reading thi máy tính (15-20-25 Strategy)', 'MIXED', 'https://cdn.ielts-lms.local/videos/c6-reading-pacing.mp4', 840, 'https://www.britishcouncil.vn/thi/ielts/chuan-bi/blog/tron-bo-tai-lieu-tiep-suc-ielts-thi-may-tinh', 2, 'teacher2@ielts.local'),

    -- Course 7: IELTS Listening 7.5+ (+4 lessons -> total 6)
    ('1e500007-0000-0000-0000-000000000011', '5ec00007-0000-0000-0000-000000000001', 'Bài 2: Attitude, Agreement & Multiple Choice dài trong Section 3', 'VIDEO', 'https://cdn.ielts-lms.local/videos/c7-listening-s3-mcq.mp4', 940, NULL, 2, 'teacher2@ielts.local'),
    ('1e500007-0000-0000-0000-000000000012', '5ec00007-0000-0000-0000-000000000002', 'Bài 3: Note Completion tốc độ cao & Paraphrase học thuật (Cambridge 18-19)', 'MIXED', 'https://cdn.ielts-lms.local/videos/c7-listening-s4-notes.mp4', 1000, 'https://www.idp.com/vietnam/ielts/prepare-for-ielts/material/', 2, 'teacher2@ielts.local'),
    ('1e500007-0000-0000-0000-000000000013', '5ec00007-0000-0000-0000-000000000003', 'Bài 4: BBC 6-Minute English Shadowing — Phá bẫy nối âm & nuốt âm', 'VIDEO', 'https://cdn.ielts-lms.local/videos/c7-listening-bbc-shadowing.mp4', 880, 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english', 1, 'teacher2@ielts.local'),
    ('1e500007-0000-0000-0000-000000000014', '5ec00007-0000-0000-0000-000000000003', 'Bài 5: Phương pháp Chép chính tả (Dictation) & 2 phút rà soát thi máy', 'DOCUMENT', NULL, NULL, 'https://www.britishcouncil.vn/thi/ielts/chuan-bi/blog/tron-bo-tai-lieu-tiep-suc-ielts-thi-may-tinh', 2, 'teacher2@ielts.local'),

    -- Course 8: IELTS Intensive Target 7.5 - 8.5+ (+4 lessons -> total 8)
    ('1e500008-0000-0000-0000-000000000011', '5ec00008-0000-0000-0000-000000000001', 'Bài 2: Tổng giải bẫy Listening Cambridge 19 & IELTS Practice Tests Plus', 'VIDEO', 'https://cdn.ielts-lms.local/videos/c8-listening-plus.mp4', 960, NULL, 2, 'teacher@ielts.local'),
    ('1e500008-0000-0000-0000-000000000012', '5ec00008-0000-0000-0000-000000000002', 'Bài 2: Chiến thuật đạt 37+/40 Reading & Đối chiếu Official Practice Materials', 'MIXED', 'https://cdn.ielts-lms.local/videos/c8-reading-official.mp4', 1020, 'https://www.idp.com/vietnam/ielts/prepare-for-ielts/material/', 2, 'teacher@ielts.local'),
    ('1e500008-0000-0000-0000-000000000013', '5ec00008-0000-0000-0000-000000000003', 'Bài 2: Writing Task 1 & 2 Band 8.0+ — Hedging, Cohesion & Precision', 'DOCUMENT', NULL, NULL, 'https://www.britishcouncil.vn/thi/ielts/chuan-bi/blog/tron-bo-tai-lieu-tiep-suc-ielts-thi-may-tinh', 2, 'teacher@ielts.local'),
    ('1e500008-0000-0000-0000-000000000014', '5ec00008-0000-0000-0000-000000000004', 'Bài 2: Phòng thi Speaking Mock Test & Chiến thuật gỡ bí Part 3 Band 8.0+', 'VIDEO', 'https://cdn.ielts-lms.local/videos/c8-speaking-mock.mp4', 940, NULL, 2, 'teacher@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 3. Expanded Exercises (24 new exercises -> total 40, Final Exams on all 8 courses!)
-- ============================================================================
INSERT INTO exercises (id, course_id, lesson_id, title, instruction, exercise_type, skill_type, audio_url, time_limit, max_attempts, passing_score, due_date, is_mandatory, ordering, created_by)
VALUES
    -- Course 1 (+3 exercises)
    ('e0000010-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', '1e500001-0000-0000-0000-000000000011', 'Listening Practice 2: City Museum Map & Visitor Guide', 'Nghe hướng dẫn viên bảo tàng giới thiệu sơ đồ các phòng trưng bày và trả lời 4 câu hỏi (chuẩn Section 2 Cambridge IELTS).', 'PRACTICE', 'LISTENING', 'https://cdn.ielts-lms.local/audio/city-museum-map.mp3', 8, 20, 3.00, NULL, TRUE, 2, 'teacher@ielts.local'),
    ('e0000010-0000-0000-0000-000000000002', 'c0000001-0000-0000-0000-000000000001', '1e500001-0000-0000-0000-000000000013', 'Reading Practice 2: Biophilic Architecture in Megacities', 'Đọc bài học thuật về kiến trúc xanh đô thị và hoàn thành 4 câu hỏi TFNG, Summary Completion và Multiple Choice.', 'PRACTICE', 'READING', NULL, 12, 20, 3.00, NULL, TRUE, 2, 'teacher@ielts.local'),
    ('e0000010-0000-0000-0000-000000000003', 'c0000001-0000-0000-0000-000000000001', '1e500001-0000-0000-0000-000000000015', 'Writing Task 1: University Library Digital vs Print Loans', 'Write at least 150 words summarising the changes in print and digital book loans between 2015 and 2025.', 'PRACTICE', 'WRITING', NULL, 20, 20, 6.00, NULL, TRUE, 2, 'teacher@ielts.local'),

    -- Course 2 (+3 exercises)
    ('e0000010-0000-0000-0000-000000000004', 'c0000002-0000-0000-0000-000000000002', '1e500002-0000-0000-0000-000000000011', 'Listening Drill: Marine Conservation Volunteer Form', 'Nghe hội thoại đăng ký tình nguyện bảo tồn biển (Section 1) và điền chính xác thông tin kèm bẫy đổi ý.', 'PRACTICE', 'LISTENING', 'https://cdn.ielts-lms.local/audio/marine-volunteer.mp3', 8, 20, 3.00, NULL, TRUE, 1, 'teacher2@ielts.local'),
    ('e0000010-0000-0000-0000-000000000005', 'c0000002-0000-0000-0000-000000000002', '1e500002-0000-0000-0000-000000000012', 'Reading Drill: The Economics of Urban Micro-Mobility', 'Đọc bài phân tích giao thông siêu nhỏ đô thị và trả lời 4 câu hỏi Yes/No/Not Given & Multiple Choice.', 'QUIZ', 'READING', NULL, 12, 20, 3.00, NULL, TRUE, 2, 'teacher2@ielts.local'),
    ('e0000010-0000-0000-0000-000000000006', 'c0000002-0000-0000-0000-000000000002', '1e500002-0000-0000-0000-000000000014', 'Computer-Delivered Reading Test: Solar Desalination Plants', 'Luyện kỹ năng thi Reading trên máy tính với đoạn văn công nghệ khử mặn năng lượng mặt trời.', 'PRACTICE', 'READING', NULL, 15, 20, 3.00, NULL, TRUE, 3, 'teacher2@ielts.local'),

    -- Course 3 (+3 exercises including Final Exam)
    ('e0000010-0000-0000-0000-000000000007', 'c0000003-0000-0000-0000-000000000003', '1e500003-0000-0000-0000-000000000011', 'Listening Starter: Sports Club Membership Form', 'Nghe hội thoại đăng ký thẻ câu lạc bộ thể thao và bắt chính xác con số, ngày và dịch vụ.', 'PRACTICE', 'LISTENING', 'https://cdn.ielts-lms.local/audio/sports-club.mp3', 6, 20, 2.00, NULL, TRUE, 3, 'teacher2@ielts.local'),
    ('e0000010-0000-0000-0000-000000000008', 'c0000003-0000-0000-0000-000000000003', '1e500003-0000-0000-0000-000000000014', 'Writing Starter: Daily Study Habits Paragraph', 'Write a well-structured paragraph (120-160 words) describing two effective habits that help students stay focused.', 'PRACTICE', 'WRITING', NULL, 20, 20, 4.50, NULL, TRUE, 4, 'teacher2@ielts.local'),
    ('e0000010-0000-0000-0000-000000000009', 'c0000003-0000-0000-0000-000000000003', NULL, 'Final Exam: Pre-Foundation 4.5 Reading & Core Vocab', 'Hoàn thành bài kiểm tra cuối khóa Pre-Foundation trong 15 phút để mở khóa chứng nhận hoàn thành.', 'FINAL_EXAM', 'READING', NULL, 15, 5, 3.00, CURRENT_TIMESTAMP + INTERVAL '45 days', TRUE, 5, 'teacher2@ielts.local'),

    -- Course 4 (+3 exercises including Final Exam)
    ('e0000010-0000-0000-0000-000000000010', 'c0000004-0000-0000-0000-000000000004', '1e500004-0000-0000-0000-000000000011', 'Writing Task 1 Process: Plastic Bottle Recycling Plant', 'Write at least 150 words describing the 8-stage process of recycling plastic bottles into new consumer products.', 'PRACTICE', 'WRITING', NULL, 20, 20, 6.50, NULL, TRUE, 3, 'teacher@ielts.local'),
    ('e0000010-0000-0000-0000-000000000011', 'c0000004-0000-0000-0000-000000000004', '1e500004-0000-0000-0000-000000000012', 'Writing Task 2 Causes & Solutions: Urban Housing Affordability', 'Write at least 250 words explaining why housing in major cities has become unaffordable for young adults and proposing practical solutions.', 'PRACTICE', 'WRITING', NULL, 40, 20, 6.50, NULL, TRUE, 4, 'teacher@ielts.local'),
    ('e0000010-0000-0000-0000-000000000012', 'c0000004-0000-0000-0000-000000000004', NULL, 'Final Exam: IELTS Writing Mastery Task 2 Assessment', 'Complete this timed 40-minute Writing Task 2 assessment to earn your Writing Mastery 6.5+ certification.', 'FINAL_EXAM', 'WRITING', NULL, 40, 5, 6.50, CURRENT_TIMESTAMP + INTERVAL '45 days', TRUE, 5, 'teacher@ielts.local'),

    -- Course 5 (+3 exercises including Final Exam)
    ('e0000010-0000-0000-0000-000000000013', 'c0000005-0000-0000-0000-000000000005', '1e500005-0000-0000-0000-000000000011', 'Speaking Part 1 Drill: Work, Study & Daily Technology', 'Áp dụng công thức 31 High-Scoring Formulas để trả lời tự nhiên trong 1-2 phút.', 'PRACTICE', 'SPEAKING', NULL, 5, 20, 6.50, NULL, TRUE, 3, 'teacher@ielts.local'),
    ('e0000010-0000-0000-0000-000000000014', 'c0000005-0000-0000-0000-000000000005', '1e500005-0000-0000-0000-000000000012', 'Speaking Part 2 Cue Card: Describe a Memorable Journey', 'Speak for 2 minutes describing a memorable journey you took using vivid storytelling collocations.', 'PRACTICE', 'SPEAKING', NULL, 5, 20, 6.50, NULL, TRUE, 4, 'teacher@ielts.local'),
    ('e0000010-0000-0000-0000-000000000015', 'c0000005-0000-0000-0000-000000000005', NULL, 'Final Exam: Full Speaking Part 2 & 3 Simulation', 'Mô phỏng phòng thi Speaking chuẩn IDP/British Council với chấm AI 4 tiêu chí.', 'FINAL_EXAM', 'SPEAKING', NULL, 8, 5, 6.50, CURRENT_TIMESTAMP + INTERVAL '45 days', TRUE, 5, 'teacher@ielts.local'),

    -- Course 6 (+3 exercises including Final Exam)
    ('e0000010-0000-0000-0000-000000000016', 'c0000006-0000-0000-0000-000000000006', '1e500006-0000-0000-0000-000000000011', 'Reading YNNG & Matching: The Psychology of Habit Loops', 'Đọc bài nghiên cứu tâm lý học hành vi và trả lời 4 câu hỏi YNNG, Matching & Short Answer.', 'PRACTICE', 'READING', NULL, 15, 20, 3.00, NULL, TRUE, 2, 'teacher2@ielts.local'),
    ('e0000010-0000-0000-0000-000000000017', 'c0000006-0000-0000-0000-000000000006', '1e500006-0000-0000-0000-000000000013', 'Reading Plus Drill: Ancient Polynesian Wayfinding', 'Luyện Passage 3 độ khó chuẩn IELTS Practice Tests Plus với câu hỏi suy luận C1-C2.', 'PRACTICE', 'READING', NULL, 18, 20, 3.00, NULL, TRUE, 3, 'teacher2@ielts.local'),
    ('e0000010-0000-0000-0000-000000000018', 'c0000006-0000-0000-0000-000000000006', NULL, 'Final Exam: Academic Reading 7.5+ Full Passage 3', 'Bài thi đánh giá cuối khóa Academic Reading 7.5+ gồm 5 câu hỏi tổng hợp chuẩn Cambridge.', 'FINAL_EXAM', 'READING', NULL, 20, 5, 4.00, CURRENT_TIMESTAMP + INTERVAL '45 days', TRUE, 4, 'teacher2@ielts.local'),

    -- Course 7 (+3 exercises including Final Exam)
    ('e0000010-0000-0000-0000-000000000019', 'c0000007-0000-0000-0000-000000000007', '1e500007-0000-0000-0000-000000000011', 'Listening Section 3: Marine Microplastics Lab Review', 'Nghe thảo luận nghiên cứu vi nhựa biển (Section 3) và chọn đáp án vượt bẫy đồng thuận giả.', 'PRACTICE', 'LISTENING', 'https://cdn.ielts-lms.local/audio/microplastics-s3.mp3', 10, 20, 3.00, NULL, TRUE, 2, 'teacher2@ielts.local'),
    ('e0000010-0000-0000-0000-000000000020', 'c0000007-0000-0000-0000-000000000007', '1e500007-0000-0000-0000-000000000012', 'Listening Section 4: History of Urban Acoustics Lecture', 'Nghe bài giảng đại học Section 4 về âm học đô thị và điền Note Completion chuẩn Cambridge 18-19.', 'PRACTICE', 'LISTENING', 'https://cdn.ielts-lms.local/audio/urban-acoustics-s4.mp3', 10, 20, 3.00, NULL, TRUE, 3, 'teacher2@ielts.local'),
    ('e0000010-0000-0000-0000-000000000021', 'c0000007-0000-0000-0000-000000000007', NULL, 'Final Exam: Listening 7.5+ Academic Sections 3 & 4', 'Bài thi Listening cuối khóa chuẩn tốc độ đại học với 4 câu hỏi tổng hợp.', 'FINAL_EXAM', 'LISTENING', 'https://cdn.ielts-lms.local/audio/listening-75-final.mp3', 12, 5, 3.00, CURRENT_TIMESTAMP + INTERVAL '45 days', TRUE, 4, 'teacher2@ielts.local'),

    -- Course 8 (+3 exercises covering Listening, Writing Task 1, Speaking Mock)
    ('e0000010-0000-0000-0000-000000000022', 'c0000008-0000-0000-0000-000000000008', '1e500008-0000-0000-0000-000000000011', 'Intensive Listening Test: Geothermal Grid Engineering', 'Đề luyện nghe chuyên sâu Band 8.0+ về kỹ thuật lưới điện địa nhiệt với nhiều paraphrase học thuật.', 'PRACTICE', 'LISTENING', 'https://cdn.ielts-lms.local/audio/geothermal-grid.mp3', 10, 20, 3.00, NULL, TRUE, 1, 'teacher@ielts.local'),
    ('e0000010-0000-0000-0000-000000000023', 'c0000008-0000-0000-0000-000000000008', '1e500008-0000-0000-0000-000000000013', 'Intensive Writing Task 1: Global Freight Emissions by Mode', 'Write at least 150 words analysing comparative CO2 emissions across rail, maritime, road, and aviation freight (2000-2025).', 'PRACTICE', 'WRITING', NULL, 20, 20, 7.50, NULL, TRUE, 2, 'teacher@ielts.local'),
    ('e0000010-0000-0000-0000-000000000024', 'c0000008-0000-0000-0000-000000000008', '1e500008-0000-0000-0000-000000000014', 'Intensive Speaking Full Mock: Climate Policy & Future Cities', 'Trả lời phân tích chuyên sâu chuẩn Band 8.0+ cho câu hỏi thảo luận về chính sách khí hậu và đô thị tương lai.', 'PRACTICE', 'SPEAKING', NULL, 6, 20, 7.50, NULL, TRUE, 5, 'teacher@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 4. Question Groups (14 rich exam-style groups for all objective exercises)
-- ============================================================================
INSERT INTO question_groups (id, exercise_id, group_title, group_instruction, passage_reference, image_url, question_type, ordering, created_by)
VALUES
    ('99000010-0000-0000-0000-000000000001', 'e0000010-0000-0000-0000-000000000001', 'Section 2: City Museum Renovation Map', 'Listen carefully to the museum curator and answer questions 1-4.', NULL, NULL, 'MULTIPLE_CHOICE', 1, 'teacher@ielts.local'),
    ('99000010-0000-0000-0000-000000000002', 'e0000010-0000-0000-0000-000000000002', 'Passage: Biophilic Architecture in Megacities', 'Read the passage and answer questions 1-4 carefully.', 'Biophilic architecture integrates natural elements such as living walls, daylight shafts, and indoor water channels directly into high-density buildings. A 2023 longitudinal study across twelve office towers in Singapore and Milan found that employees working in biophilic spaces reported an 18 percent drop in midday fatigue and a 12 percent rise in self-rated concentration compared with conventional sealed glass offices. While critics initially dismissed vertical forests as costly aesthetic ornaments, lifecycle energy audits demonstrate that dense facade vegetation cuts summer cooling loads by nearly 22 percent. Nevertheless, structural engineers emphasize that load-bearing slabs and automated drip irrigation add between 7 and 11 percent to upfront construction budgets, making municipal tax incentives crucial for wider adoption.', NULL, 'TRUE_FALSE_NOT_GIVEN', 1, 'teacher@ielts.local'),
    ('99000010-0000-0000-0000-000000000003', 'e0000010-0000-0000-0000-000000000004', 'Section 1: Marine Conservation Registration', 'Listen to the conversation and complete the registration details.', NULL, NULL, 'FILL_IN_BLANK', 1, 'teacher2@ielts.local'),
    ('99000010-0000-0000-0000-000000000004', 'e0000010-0000-0000-0000-000000000005', 'Passage: The Economics of Urban Micro-Mobility', 'Determine whether the following statements agree with the claims of the writer (YES/NO/NOT GIVEN) and answer the MCQ.', 'Shared electric scooters and dockless bicycles were hailed as the ultimate solution to the last-mile commuting dilemma. Yet municipal transport data across fifteen European capitals reveal a far more nuanced picture. Rather than replacing private car journeys, nearly 58 percent of short scooter trips substitute for walking or local bus rides, yielding modest short-term emission savings. However, urban economists argue that evaluating micro-mobility solely on standalone trips misses its true network value: when fleets are integrated with suburban rail stations through unified fare cards, rail ridership climbs significantly because commuters no longer fear being stranded between stations and workplaces.', NULL, 'TRUE_FALSE_NOT_GIVEN', 1, 'teacher2@ielts.local'),
    ('99000010-0000-0000-0000-000000000005', 'e0000010-0000-0000-0000-000000000006', 'Passage: Solar Desalination Plants', 'Answer questions 1-4 based on the technical reading passage.', 'Conventional reverse-osmosis desalination plants supply freshwater to arid coastal regions, yet they consume vast quantities of fossil-generated electricity and discharge concentrated brine back into coastal waters. Recent breakthroughs in passive solar-thermal desalination replace high-pressure pumps with multi-stage porous evaporators coated in carbon-rich absorbers. Field trials along the Chilean coast achieved a freshwater yield of 6.4 litres per square metre per hour while preventing salt-crystal clogging through natural nocturnal convection. Researchers note that modular units could provide decentralized drinking water for island villages without requiring national grid infrastructure, although large metropolitan hubs will still rely on utility-scale hybrid plants for the foreseeable future.', NULL, 'TRUE_FALSE_NOT_GIVEN', 1, 'teacher2@ielts.local'),
    ('99000010-0000-0000-0000-000000000006', 'e0000010-0000-0000-0000-000000000007', 'Section 1: Riverside Sports Club Membership', 'Listen to the receptionist and answer questions 1-3.', NULL, NULL, 'FILL_IN_BLANK', 1, 'teacher2@ielts.local'),
    ('99000010-0000-0000-0000-000000000007', 'e0000010-0000-0000-0000-000000000009', 'Final Passage: How Public Libraries Adapted to the Digital Era', 'Read the passage and answer questions 1-4.', 'When e-books gained popularity in the early 2000s, many commentators predicted that physical public libraries would disappear within two decades. In reality, visitor numbers across libraries in Finland, Canada, and Japan have remained remarkably steady because institutions reinvented themselves as community learning hubs. Alongside printed novels, modern libraries offer free Wi-Fi, 3D printing workshops, quiet co-working desks, and digital literacy classes for senior citizens. Surveys show that university students and remote freelancers now account for nearly 40 percent of weekday visitors.', NULL, 'TRUE_FALSE_NOT_GIVEN', 1, 'teacher2@ielts.local'),
    ('99000010-0000-0000-0000-000000000008', 'e0000010-0000-0000-0000-000000000016', 'Passage: The Psychology of Habit Loops', 'Answer questions 1-4 based on the psychology study.', 'Behavioural psychologists describe a habit loop as a three-part neurological sequence consisting of a cue, a routine, and a reward. Dr. Elena Morales demonstrated through MRI imaging that once a routine becomes automatic, electrical activity in the prefrontal cortex—the brain region governing deliberate decision-making—declines sharply while the basal ganglia takes over. Crucially, her colleague Dr. Marcus Chen proved that deeply ingrained habits are rarely erased completely; instead, durable behavioural change occurs when individuals keep the original cue and reward intact while substituting a healthier routine. Critics contend that laboratory interventions understate the role of socioeconomic stress in triggering relapse.', NULL, 'TRUE_FALSE_NOT_GIVEN', 1, 'teacher2@ielts.local'),
    ('99000010-0000-0000-0000-000000000009', 'e0000010-0000-0000-0000-000000000017', 'Passage 3: Ancient Polynesian Wayfinding', 'Answer questions 1-4 based on this IELTS Plus level passage.', 'Long before European vessels carried magnetic compasses or sextants across the Atlantic, Polynesian master navigators crossed thousands of kilometres of open Pacific Ocean in double-hulled voyaging canoes. Rather than consulting paper charts, wayfinders memorized a mental star compass mapping the rising and setting azimuths of over 150 stars along the horizon. During overcast days, navigators lay flat against the hull to feel subtle wave refraction patterns bouncing off distant, unseen islands up to fifty kilometres away. Anthropologists once hypothesized that Pacific settlement resulted from accidental windward drifts, but the 1976 non-instrument voyage of the replica canoe Hokulea from Hawaii to Tahiti decisively refuted the drift theory by proving deliberate two-way navigation.', NULL, 'TRUE_FALSE_NOT_GIVEN', 1, 'teacher2@ielts.local'),
    ('99000010-0000-0000-0000-000000000010', 'e0000010-0000-0000-0000-000000000018', 'Final Passage 3: Algorithmic Translation and Linguistic Diversity', 'Complete all 5 questions carefully within 20 minutes.', 'Neural machine translation has narrowed communication barriers across major commercial languages, yet sociolinguists remain divided over its long-term effects on minority tongues. Optimists point to open-source speech corpora that help indigenous communities archive oral histories and produce digital dictionaries at a fraction of past costs. Sceptics, however, warn that commercial AI models overwhelmingly prioritize high-resource languages—such as English, Mandarin, and Spanish—creating a feedback loop in which speakers of smaller languages switch to dominant tongues to access digital banking, healthcare, and education. A 2024 UNESCO working paper concluded that technology alone cannot safeguard endangered languages unless paired with local school instruction and community-owned datasets.', NULL, 'TRUE_FALSE_NOT_GIVEN', 1, 'teacher2@ielts.local'),
    ('99000010-0000-0000-0000-000000000011', 'e0000010-0000-0000-0000-000000000019', 'Section 3: Marine Microplastics Lab Review', 'Listen to the seminar discussion between two environmental science students and their tutor.', NULL, NULL, 'MULTIPLE_CHOICE', 1, 'teacher2@ielts.local'),
    ('99000010-0000-0000-0000-000000000012', 'e0000010-0000-0000-0000-000000000020', 'Section 4: History of Urban Acoustics Lecture', 'Listen to the university lecture and answer questions 1-4.', NULL, NULL, 'FILL_IN_BLANK', 1, 'teacher2@ielts.local'),
    ('99000010-0000-0000-0000-000000000013', 'e0000010-0000-0000-0000-000000000021', 'Final Exam: Academic Sections 3 & 4 Combined', 'Listen closely for distractors and academic signposting.', NULL, NULL, 'MULTIPLE_CHOICE', 1, 'teacher2@ielts.local'),
    ('99000010-0000-0000-0000-000000000014', 'e0000010-0000-0000-0000-000000000022', 'Section 4: Geothermal Grid Engineering', 'Listen to the engineering keynote and complete questions 1-4.', NULL, NULL, 'MULTIPLE_CHOICE', 1, 'teacher@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 5. Questions (66 new exam-standard questions across all 24 new exercises)
-- ============================================================================
INSERT INTO questions (id, exercise_id, question_group_id, question_text, question_type, image_url, audio_url, explanation, points, ordering, created_by)
VALUES
    -- Ex 1: City Museum Map (Listening, 4 Qs)
    ('a0000010-0000-0000-0000-000000000001', 'e0000010-0000-0000-0000-000000000001', '99000010-0000-0000-0000-000000000001', 'Where was the Ancient Ceramics Gallery relocated after this year''s renovation?', 'MULTIPLE_CHOICE', NULL, NULL, 'The curator warns it used to be in the West Wing, but was relocated to the North Wing opposite the sculpture courtyard.', 1.00, 1, 'teacher@ielts.local'),
    ('a0000010-0000-0000-0000-000000000002', 'e0000010-0000-0000-0000-000000000001', '99000010-0000-0000-0000-000000000001', 'What facility is immediately to the right of the main entrance hall?', 'MATCHING', NULL, NULL, 'Audio headsets and free lockers are immediately to the right of the main entrance.', 1.00, 2, 'teacher@ielts.local'),
    ('a0000010-0000-0000-0000-000000000003', 'e0000010-0000-0000-0000-000000000001', '99000010-0000-0000-0000-000000000001', 'Free guided tours depart every afternoon at _____ p.m. (Write a number)', 'FILL_IN_BLANK', NULL, NULL, 'The curator corrects 2.00 p.m. (winter schedule) to 3 (or 3.00) p.m. for the current schedule.', 1.00, 3, 'teacher@ielts.local'),
    ('a0000010-0000-0000-0000-000000000004', 'e0000010-0000-0000-0000-000000000001', '99000010-0000-0000-0000-000000000001', 'Which gallery is temporarily closed for lighting upgrades?', 'MULTIPLE_CHOICE', NULL, NULL, 'The Maritime History Room is closed until next Friday for LED lighting upgrades.', 1.00, 4, 'teacher@ielts.local'),

    -- Ex 2: Biophilic Architecture (Reading, 4 Qs)
    ('a0000010-0000-0000-0000-000000000005', 'e0000010-0000-0000-0000-000000000002', '99000010-0000-0000-0000-000000000002', 'Employees in biophilic offices reported lower midday fatigue than staff in sealed glass towers.', 'TRUE_FALSE_NOT_GIVEN', NULL, NULL, 'TRUE — the 2023 study recorded an 18 percent drop in midday fatigue.', 1.00, 1, 'teacher@ielts.local'),
    ('a0000010-0000-0000-0000-000000000006', 'e0000010-0000-0000-0000-000000000002', '99000010-0000-0000-0000-000000000002', 'Vertical forest facades increase summer air-conditioning energy demand.', 'TRUE_FALSE_NOT_GIVEN', NULL, NULL, 'FALSE — lifecycle audits show dense facade vegetation cuts summer cooling loads by nearly 22 percent.', 1.00, 2, 'teacher@ielts.local'),
    ('a0000010-0000-0000-0000-000000000007', 'e0000010-0000-0000-0000-000000000002', '99000010-0000-0000-0000-000000000002', 'Complete the summary: Structural engineers say automated drip _____ raises initial construction costs. (ONE WORD)', 'FILL_IN_BLANK', NULL, NULL, 'The passage explicitly states "automated drip irrigation".', 1.00, 3, 'teacher@ielts.local'),
    ('a0000010-0000-0000-0000-000000000008', 'e0000010-0000-0000-0000-000000000002', '99000010-0000-0000-0000-000000000002', 'What policy measure is described as crucial to encourage wider adoption of biophilic buildings?', 'MULTIPLE_CHOICE', NULL, NULL, 'The final sentence highlights municipal tax incentives.', 1.00, 4, 'teacher@ielts.local'),

    -- Ex 3: Course 1 Writing Task 1
    ('a0000010-0000-0000-0000-000000000009', 'e0000010-0000-0000-0000-000000000003', NULL, 'The line graph shows annual university library loans (in thousands) for printed textbooks (falling from 120k in 2015 to 42k in 2025), e-books (rising from 25k to 148k), and academic journals (rising steadily from 50k to 95k). Summarise the information by selecting and reporting the main features, and make comparisons where relevant.', 'ESSAY', NULL, NULL, 'Write a clear Overview contrasting the sharp decline in print loans with the surge in digital e-books and journals.', 9.00, 1, 'teacher@ielts.local'),

    -- Ex 4: Marine Conservation Volunteer Form (Listening, 4 Qs)
    ('a0000010-0000-0000-0000-000000000010', 'e0000010-0000-0000-0000-000000000004', '99000010-0000-0000-0000-000000000003', 'Applicant''s surname (spelled out in the dialogue):', 'FILL_IN_BLANK', NULL, NULL, 'The applicant spells her surname: H-A-R-G-R-E-A-V-E-S (Hargreaves).', 1.00, 1, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000011', 'e0000010-0000-0000-0000-000000000004', '99000010-0000-0000-0000-000000000003', 'Which departure date does the volunteer finally confirm?', 'MULTIPLE_CHOICE', NULL, NULL, 'She originally requested 12 July, then switched to 19 July after checking her university exam schedule.', 1.00, 2, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000012', 'e0000010-0000-0000-0000-000000000004', '99000010-0000-0000-0000-000000000003', 'Weekly volunteer contribution fee in pounds (write number only):', 'FILL_IN_BLANK', NULL, NULL, 'The standard fee is £185, reduced to 160 for full-time students.', 1.00, 3, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000013', 'e0000010-0000-0000-0000-000000000004', '99000010-0000-0000-0000-000000000003', 'Which item must volunteers bring themselves?', 'MULTIPLE_CHOICE', NULL, NULL, 'Wetsuits and clipboards are supplied, but volunteers must bring waterproof hiking boots.', 1.00, 4, 'teacher2@ielts.local'),

    -- Ex 5: Urban Micro-Mobility (Reading YNNG, 4 Qs)
    ('a0000010-0000-0000-0000-000000000014', 'e0000010-0000-0000-0000-000000000005', '99000010-0000-0000-0000-000000000004', 'Most shared electric scooter trips in European capitals currently replace private car journeys.', 'TRUE_FALSE_NOT_GIVEN', NULL, NULL, 'FALSE — nearly 58 percent substitute for walking or local bus rides rather than private cars.', 1.00, 1, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000015', 'e0000010-0000-0000-0000-000000000005', '99000010-0000-0000-0000-000000000004', 'Integrating micro-mobility fleets with suburban rail fare cards increases train ridership.', 'TRUE_FALSE_NOT_GIVEN', NULL, NULL, 'TRUE — urban economists highlight that rail ridership climbs significantly when integrated.', 1.00, 2, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000016', 'e0000010-0000-0000-0000-000000000005', '99000010-0000-0000-0000-000000000004', 'European cities plan to ban privately owned bicycles by 2035.', 'TRUE_FALSE_NOT_GIVEN', NULL, NULL, 'NOT GIVEN — no future ban on private bicycles is mentioned.', 1.00, 3, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000017', 'e0000010-0000-0000-0000-000000000005', '99000010-0000-0000-0000-000000000004', 'According to urban economists, why is evaluating scooters on standalone trips misleading?', 'MULTIPLE_CHOICE', NULL, NULL, 'It ignores their network value when paired with suburban rail stations.', 1.00, 4, 'teacher2@ielts.local'),

    -- Ex 6: Solar Desalination Plants (Reading, 4 Qs)
    ('a0000010-0000-0000-0000-000000000018', 'e0000010-0000-0000-0000-000000000006', '99000010-0000-0000-0000-000000000005', 'Passive solar-thermal desalination requires high-pressure electric pumps.', 'TRUE_FALSE_NOT_GIVEN', NULL, NULL, 'FALSE — it replaces high-pressure pumps with multi-stage porous evaporators.', 1.00, 1, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000019', 'e0000010-0000-0000-0000-000000000006', '99000010-0000-0000-0000-000000000005', 'Which natural mechanism prevented salt-crystal clogging during the Chilean trials? (Write ONE WORD)', 'SHORT_ANSWER', NULL, NULL, 'The passage specifies "natural nocturnal convection" (accepted: convection).', 1.00, 2, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000020', 'e0000010-0000-0000-0000-000000000006', '99000010-0000-0000-0000-000000000005', 'What freshwater yield per square metre per hour was achieved in Chile?', 'MULTIPLE_CHOICE', NULL, NULL, 'Field trials achieved 6.4 litres per square metre per hour.', 1.00, 3, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000021', 'e0000010-0000-0000-0000-000000000006', '99000010-0000-0000-0000-000000000005', 'Researchers expect modular passive units to replace all large metropolitan desalination plants immediately.', 'TRUE_FALSE_NOT_GIVEN', NULL, NULL, 'FALSE — large metropolitan hubs will still rely on utility-scale hybrid plants.', 1.00, 4, 'teacher2@ielts.local'),

    -- Ex 7: Sports Club Membership Form (Course 3 Listening, 3 Qs)
    ('a0000010-0000-0000-0000-000000000022', 'e0000010-0000-0000-0000-000000000007', '99000010-0000-0000-0000-000000000006', 'Monthly student membership price in pounds (number only):', 'FILL_IN_BLANK', NULL, NULL, 'Adult membership is £45, while the off-peak student plan is 28 pounds.', 1.00, 1, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000023', 'e0000010-0000-0000-0000-000000000007', '99000010-0000-0000-0000-000000000006', 'On which day does the beginner badminton clinic take place?', 'MULTIPLE_CHOICE', NULL, NULL, 'The clinic moved from Tuesday to Thursday evenings at 6.30 p.m.', 1.00, 2, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000024', 'e0000010-0000-0000-0000-000000000007', '99000010-0000-0000-0000-000000000006', 'Contact street name for Riverside Sports Club (ONE WORD):', 'FILL_IN_BLANK', NULL, NULL, 'The receptionist spells Oakridge Road (accepted: Oakridge).', 1.00, 3, 'teacher2@ielts.local'),

    -- Ex 8: Course 3 Writing Starter
    ('a0000010-0000-0000-0000-000000000025', 'e0000010-0000-0000-0000-000000000008', NULL, 'Write a clear, well-connected paragraph (120-160 words) describing two study habits that help university students stay focused and improve their English every day.', 'ESSAY', NULL, NULL, 'Start with a clear topic sentence, give two supporting points with linking words (Firstly, Moreover, For example), and end with a concluding sentence.', 9.00, 1, 'teacher2@ielts.local'),

    -- Ex 9: Course 3 Final Exam (Reading, 4 Qs)
    ('a0000010-0000-0000-0000-000000000026', 'e0000010-0000-0000-0000-000000000009', '99000010-0000-0000-0000-000000000007', 'Physical public libraries in Finland, Canada, and Japan closed rapidly after e-books appeared.', 'TRUE_FALSE_NOT_GIVEN', NULL, NULL, 'FALSE — visitor numbers have remained remarkably steady.', 1.00, 1, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000027', 'e0000010-0000-0000-0000-000000000009', '99000010-0000-0000-0000-000000000007', 'Which TWO services are offered by modern public libraries according to the passage?', 'MULTIPLE_SELECT', NULL, NULL, '3D printing workshops and digital literacy classes for senior citizens are explicitly listed.', 1.00, 2, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000028', 'e0000010-0000-0000-0000-000000000009', '99000010-0000-0000-0000-000000000007', 'What percentage of weekday visitors are university students and remote freelancers? (Write number only)', 'FILL_IN_BLANK', NULL, NULL, 'Surveys show they account for nearly 40 percent.', 1.00, 3, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000029', 'e0000010-0000-0000-0000-000000000009', '99000010-0000-0000-0000-000000000007', 'What new role have modern public libraries adopted?', 'MULTIPLE_CHOICE', NULL, NULL, 'They reinvented themselves as community learning hubs.', 1.00, 4, 'teacher2@ielts.local'),

    -- Ex 10, 11, 12: Course 4 Writing
    ('a0000010-0000-0000-0000-000000000030', 'e0000010-0000-0000-0000-000000000010', NULL, 'The diagram illustrates the 8-step industrial process of recycling used plastic bottles: (1) kerbside collection, (2) transport to recycling centre, (3) manual & optical sorting by resin type, (4) compression into dense bales, (5) crushing and hot washing, (6) melting into raw plastic pellets, (7) heating and moulding, and (8) manufacturing new bottles, fleece jackets, and containers. Summarise the process clearly using passive voice and sequencing markers.', 'ESSAY', NULL, NULL, 'Include a clear 2-sentence Overview stating total stages (8) from collection to finished consumer goods, using accurate present simple passive forms.', 9.00, 1, 'teacher@ielts.local'),
    ('a0000010-0000-0000-0000-000000000031', 'e0000010-0000-0000-0000-000000000011', NULL, 'In many major cities worldwide, young adults find it increasingly difficult to afford buying or renting a home. What are the main causes of this problem, and what practical solutions can governments and urban planners implement?', 'ESSAY', NULL, NULL, 'Dedicate Body 1 cleanly to 2 root causes (speculative investment, urban migration) and Body 2 to concrete policy solutions (social housing, transit-oriented suburbs).', 9.00, 1, 'teacher@ielts.local'),
    ('a0000010-0000-0000-0000-000000000032', 'e0000010-0000-0000-0000-000000000012', NULL, 'Some people argue that universities should focus primarily on teaching practical job skills, while others believe the core mission of higher education is to promote critical thinking and pure academic research. Discuss both views and give your own opinion.', 'ESSAY', NULL, NULL, 'Write at least 250 words with balanced PEEL body paragraphs, C1 academic collocations from Longman Essay Activators, and a decisive thesis.', 9.00, 1, 'teacher@ielts.local'),

    -- Ex 13, 14, 15: Course 5 Speaking
    ('a0000010-0000-0000-0000-000000000033', 'e0000010-0000-0000-0000-000000000013', NULL, 'Part 1 Questions: (1) Are you currently working or studying? (2) What digital tools do you rely on most during a typical weekday? (3) Do you think you will use technology differently in the future? Answer all three naturally using the 31 High-Scoring Formulas.', 'SPEAKING', NULL, NULL, 'Use natural opening phrases, give a concrete reason + mini-example for each prompt, and vary verb tenses accurately.', 9.00, 1, 'teacher@ielts.local'),
    ('a0000010-0000-0000-0000-000000000034', 'e0000010-0000-0000-0000-000000000014', NULL, 'Part 2 Cue Card: Describe a memorable journey you took that did not go completely as planned. You should say: where you went, who you travelled with, what unexpected event happened, and explain why this journey remains unforgettable to you.', 'SPEAKING', NULL, NULL, 'Use past continuous + past simple accurately, signpost transitions smoothly, and weave in natural collocations.', 9.00, 1, 'teacher@ielts.local'),
    ('a0000010-0000-0000-0000-000000000035', 'e0000010-0000-0000-0000-000000000015', NULL, 'Full Simulation (Part 2 + Part 3): First, briefly describe a skill you learned outside school that has proved valuable (1 minute). Then answer Part 3: Why do employers increasingly value self-taught digital skills, and how should traditional schools adapt?', 'SPEAKING', NULL, NULL, 'Demonstrate Mat Clark Part 3 structure: Direct stance -> Nuanced comparison -> Real-world example -> Forward-looking conclusion.', 9.00, 1, 'teacher@ielts.local'),

    -- Ex 16: Psychology of Habit Loops (Course 6 Reading, 4 Qs)
    ('a0000010-0000-0000-0000-000000000036', 'e0000010-0000-0000-0000-000000000016', '99000010-0000-0000-0000-000000000008', 'Once a routine becomes automatic, electrical activity in the prefrontal cortex increases dramatically.', 'TRUE_FALSE_NOT_GIVEN', NULL, NULL, 'FALSE — electrical activity in the prefrontal cortex declines sharply while the basal ganglia takes over.', 1.00, 1, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000037', 'e0000010-0000-0000-0000-000000000016', '99000010-0000-0000-0000-000000000008', 'Match the finding "Deeply ingrained habits are changed by substituting the routine rather than erasing them" with the researcher:', 'MATCHING', NULL, NULL, 'Dr. Marcus Chen proved durable change occurs by keeping cue and reward while substituting a healthier routine.', 1.00, 2, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000038', 'e0000010-0000-0000-0000-000000000016', '99000010-0000-0000-0000-000000000008', 'Which factor do critics say laboratory habit studies underestimate?', 'MULTIPLE_CHOICE', NULL, NULL, 'Critics contend laboratory studies understate socioeconomic stress in triggering relapse.', 1.00, 3, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000039', 'e0000010-0000-0000-0000-000000000016', '99000010-0000-0000-0000-000000000008', 'Name the first element of the three-part neurological habit loop (ONE WORD):', 'SHORT_ANSWER', NULL, NULL, 'The three-part sequence consists of a cue, a routine, and a reward.', 1.00, 4, 'teacher2@ielts.local'),

    -- Ex 17: Ancient Polynesian Wayfinding (Course 6 Reading Plus, 4 Qs)
    ('a0000010-0000-0000-0000-000000000040', 'e0000010-0000-0000-0000-000000000017', '99000010-0000-0000-0000-000000000009', 'Polynesian wayfinders depended heavily on paper star charts during open-ocean voyages.', 'TRUE_FALSE_NOT_GIVEN', NULL, NULL, 'FALSE — rather than consulting paper charts, wayfinders memorized a mental star compass.', 1.00, 1, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000041', 'e0000010-0000-0000-0000-000000000017', '99000010-0000-0000-0000-000000000009', 'How did navigators detect distant unseen islands on cloudy days?', 'MULTIPLE_CHOICE', NULL, NULL, 'They lay flat against the hull to feel subtle wave refraction patterns bouncing off distant islands.', 1.00, 2, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000042', 'e0000010-0000-0000-0000-000000000017', '99000010-0000-0000-0000-000000000009', 'What was the name of the replica canoe that sailed from Hawaii to Tahiti in 1976? (ONE WORD)', 'SHORT_ANSWER', NULL, NULL, 'The replica canoe is named Hokulea.', 1.00, 3, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000043', 'e0000010-0000-0000-0000-000000000017', '99000010-0000-0000-0000-000000000009', 'The 1976 voyage proved that Pacific settlement happened solely through accidental windward drifts.', 'TRUE_FALSE_NOT_GIVEN', NULL, NULL, 'FALSE — the voyage decisively refuted the accidental drift theory.', 1.00, 4, 'teacher2@ielts.local'),

    -- Ex 18: Course 6 Final Exam (Academic Reading 7.5+, 5 Qs)
    ('a0000010-0000-0000-0000-000000000044', 'e0000010-0000-0000-0000-000000000018', '99000010-0000-0000-0000-000000000010', 'Sociolinguists have reached unanimous agreement that neural translation guarantees survival of minority languages.', 'TRUE_FALSE_NOT_GIVEN', NULL, NULL, 'FALSE — sociolinguists remain divided over its long-term effects.', 1.00, 1, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000045', 'e0000010-0000-0000-0000-000000000018', '99000010-0000-0000-0000-000000000010', 'What benefit do optimists attribute to open-source speech corpora?', 'MULTIPLE_CHOICE', NULL, NULL, 'They help indigenous communities archive oral histories and build digital dictionaries cheaply.', 1.00, 2, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000046', 'e0000010-0000-0000-0000-000000000018', '99000010-0000-0000-0000-000000000010', 'Why do sceptics believe commercial AI models create a negative feedback loop for smaller languages?', 'MULTIPLE_CHOICE', NULL, NULL, 'Because prioritizing dominant tongues pushes minority speakers to switch for banking, healthcare, and education.', 1.00, 3, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000047', 'e0000010-0000-0000-0000-000000000018', '99000010-0000-0000-0000-000000000010', 'Which international organization published the 2024 working paper cited in the passage? (ONE WORD)', 'SHORT_ANSWER', NULL, NULL, 'The passage cites a 2024 UNESCO working paper.', 1.00, 4, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000048', 'e0000010-0000-0000-0000-000000000018', '99000010-0000-0000-0000-000000000010', 'The UNESCO paper recommends banning commercial AI translation tools in developing countries.', 'TRUE_FALSE_NOT_GIVEN', NULL, NULL, 'NOT GIVEN — no ban on AI tools is proposed; it calls for pairing tech with local schooling and community-owned datasets.', 1.00, 5, 'teacher2@ielts.local'),

    -- Ex 19: Marine Microplastics Lab Review (Course 7 Listening S3, 4 Qs)
    ('a0000010-0000-0000-0000-000000000049', 'e0000010-0000-0000-0000-000000000019', '99000010-0000-0000-0000-000000000011', 'What surprised Daniel most about their coastal water samples?', 'MULTIPLE_CHOICE', NULL, NULL, 'Over 70% of fibres came from synthetic clothing laundry runoff rather than single-use plastic bags.', 1.00, 1, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000050', 'e0000010-0000-0000-0000-000000000019', '99000010-0000-0000-0000-000000000011', 'What methodological flaw does Dr. Patel point out in their initial sampling plan?', 'MULTIPLE_CHOICE', NULL, NULL, 'They only collected surface samples at low tide, missing sediment layers.', 1.00, 2, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000051', 'e0000010-0000-0000-0000-000000000019', '99000010-0000-0000-0000-000000000011', 'Which laboratory instrument will they book next week to verify polymer types? (ONE WORD)', 'FILL_IN_BLANK', NULL, NULL, 'Dr. Patel recommends using the infrared spectrometer (accepted: spectrometer).', 1.00, 3, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000052', 'e0000010-0000-0000-0000-000000000019', '99000010-0000-0000-0000-000000000011', 'Who agrees to rewrite the literature review section before Friday?', 'MATCHING', NULL, NULL, 'Priya initially offered to edit charts, then agreed to rewrite the literature review while Daniel runs the lab tests.', 1.00, 4, 'teacher2@ielts.local'),

    -- Ex 20: History of Urban Acoustics Lecture (Course 7 Listening S4, 4 Qs)
    ('a0000010-0000-0000-0000-000000000053', 'e0000010-0000-0000-0000-000000000020', '99000010-0000-0000-0000-000000000012', 'In ancient Roman cities, iron-rimmed carts were banned during daylight hours mainly to reduce _____ pollution. (ONE WORD)', 'FILL_IN_BLANK', NULL, NULL, 'The lecturer notes Julius Caesar restricted carts to cut daytime noise pollution (accepted: noise).', 1.00, 1, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000054', 'e0000010-0000-0000-0000-000000000020', '99000010-0000-0000-0000-000000000012', 'What architectural feature gave the ancient theatre at Epidaurus remarkable clarity?', 'MULTIPLE_CHOICE', NULL, NULL, 'Its stepped limestone seating rows act as an acoustic filter suppressing low-frequency background wind.', 1.00, 2, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000055', 'e0000010-0000-0000-0000-000000000020', '99000010-0000-0000-0000-000000000012', 'Modern quiet-pavement asphalt uses porous layers to absorb sound waves generated by vehicle _____. (ONE WORD)', 'FILL_IN_BLANK', NULL, NULL, 'At speeds above 50 km/h, rolling tyres dominate road noise (accepted: tyres / tires).', 1.00, 3, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000056', 'e0000010-0000-0000-0000-000000000020', '99000010-0000-0000-0000-000000000012', 'Why do urban soundscape designers install water fountains near busy plazas?', 'MULTIPLE_CHOICE', NULL, NULL, 'Fountains provide acoustic masking that makes residual traffic hum feel less intrusive.', 1.00, 4, 'teacher2@ielts.local'),

    -- Ex 21: Course 7 Final Exam (Listening 7.5+, 4 Qs)
    ('a0000010-0000-0000-0000-000000000057', 'e0000010-0000-0000-0000-000000000021', '99000010-0000-0000-0000-000000000013', 'In the Section 3 tutorial, why did the team abandon drone photography for wildlife tracking?', 'MULTIPLE_CHOICE', NULL, NULL, 'Rotor noise startled nesting seabirds, distorting behavioural counts.', 1.00, 1, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000058', 'e0000010-0000-0000-0000-000000000021', '99000010-0000-0000-0000-000000000013', 'Instead of drones, which passive monitoring device did they deploy? (TWO WORDS or ONE WORD)', 'FILL_IN_BLANK', NULL, NULL, 'They switched to acoustic sensors (accepted: acoustic sensors / sensors).', 1.00, 2, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000059', 'e0000010-0000-0000-0000-000000000021', '99000010-0000-0000-0000-000000000013', 'In the Section 4 lecture on circadian rhythms, what colour wavelength most strongly delays melatonin release?', 'MULTIPLE_CHOICE', NULL, NULL, 'Short-wavelength blue light from evening screens suppresses melatonin secretion.', 1.00, 3, 'teacher2@ielts.local'),
    ('a0000010-0000-0000-0000-000000000060', 'e0000010-0000-0000-0000-000000000021', '99000010-0000-0000-0000-000000000013', 'Which Scandinavian country piloted warm-amber hospital night lighting in the cited clinical study? (ONE WORD)', 'FILL_IN_BLANK', NULL, NULL, 'The lecturer cites a hospital ward trial in Denmark.', 1.00, 4, 'teacher2@ielts.local'),

    -- Ex 22: Course 8 Intensive Listening (Geothermal Grid, 4 Qs)
    ('a0000010-0000-0000-0000-000000000061', 'e0000010-0000-0000-0000-000000000022', '99000010-0000-0000-0000-000000000014', 'What key grid advantage does geothermal energy hold over solar and wind power?', 'MULTIPLE_CHOICE', NULL, NULL, 'Geothermal provides continuous 24/7 baseload electricity independent of weather or daylight.', 1.00, 1, 'teacher@ielts.local'),
    ('a0000010-0000-0000-0000-000000000062', 'e0000010-0000-0000-0000-000000000022', '99000010-0000-0000-0000-000000000014', 'Enhanced Geothermal Systems circulate fluid through deep fractured _____ several kilometres underground. (ONE WORD)', 'FILL_IN_BLANK', NULL, NULL, 'The keynote specifies hot impermeable granite (accepted: granite / rock).', 1.00, 2, 'teacher@ielts.local'),
    ('a0000010-0000-0000-0000-000000000063', 'e0000010-0000-0000-0000-000000000022', '99000010-0000-0000-0000-000000000014', 'What primary technical risk must engineers monitor during deep fluid injection?', 'MULTIPLE_CHOICE', NULL, NULL, 'Engineers track induced micro-seismicity using real-time pressure valves.', 1.00, 3, 'teacher@ielts.local'),
    ('a0000010-0000-0000-0000-000000000064', 'e0000010-0000-0000-0000-000000000022', '99000010-0000-0000-0000-000000000014', 'Which East African country already generates nearly half of its electricity from geothermal sources? (ONE WORD)', 'FILL_IN_BLANK', NULL, NULL, 'Kenya is highlighted alongside Iceland as a world leader in geothermal power.', 1.00, 4, 'teacher@ielts.local'),

    -- Ex 23 & 24: Course 8 Intensive Writing Task 1 & Speaking Mock
    ('a0000010-0000-0000-0000-000000000065', 'e0000010-0000-0000-0000-000000000023', NULL, 'The table compares CO2 emissions (grams per tonne-kilometre) and total global freight share (%) across four transport modes in 2000 and 2025: Maritime shipping (15 g -> 11 g, 72% -> 74% share), Rail freight (28 g -> 18 g, 9% -> 10% share), Road trucking (112 g -> 94 g, 18% -> 15% share), and Air cargo (602 g -> 520 g, 1% -> 1% share). Summarise the main features and make relevant comparisons.', 'ESSAY', NULL, NULL, 'Contrast efficiency vs volume: maritime carries nearly three-quarters of global volume at lowest intensity, whereas aviation accounts for 1% volume yet vastly higher emissions per tonne-km.', 9.00, 1, 'teacher@ielts.local'),
    ('a0000010-0000-0000-0000-000000000066', 'e0000010-0000-0000-0000-000000000024', NULL, 'Speaking Band 8.0+ Part 3 Simulation: (1) Should city governments impose congestion charges on private vehicles to fund green infrastructure? (2) How might climate adaptation reshape architecture and daily life in coastal megacities over the next 30 years?', 'SPEAKING', NULL, NULL, 'Use hedging language (arguably, by and large), precise C1-C2 collocations (fiscal incentives, urban resilience), and balanced counter-arguments.', 9.00, 1, 'teacher@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 6. Question Options (all objective questions verified with 100% accurate keys)
-- ============================================================================
INSERT INTO question_options (id, question_id, option_text, is_correct, point, explanation, ordering, created_by)
VALUES
    -- q1
    ('b0000010-0000-0000-0000-000000000001', 'a0000010-0000-0000-0000-000000000001', 'West Wing', FALSE, 0.00, 'Distractor: former location before renovation.', 1, 'teacher@ielts.local'),
    ('b0000010-0000-0000-0000-000000000002', 'a0000010-0000-0000-0000-000000000001', 'North Wing opposite the sculpture courtyard', TRUE, 1.00, 'Correct: relocated after renovation.', 2, 'teacher@ielts.local'),
    ('b0000010-0000-0000-0000-000000000003', 'a0000010-0000-0000-0000-000000000001', 'South Basement', FALSE, 0.00, NULL, 3, 'teacher@ielts.local'),
    -- q2
    ('b0000010-0000-0000-0000-000000000004', 'a0000010-0000-0000-0000-000000000002', 'Audio headsets and free lockers', TRUE, 1.00, 'Immediately to the right of the main entrance.', 1, 'teacher@ielts.local'),
    ('b0000010-0000-0000-0000-000000000005', 'a0000010-0000-0000-0000-000000000002', 'Rooftop cafe and bookshop', FALSE, 0.00, 'Located on the top floor.', 2, 'teacher@ielts.local'),
    ('b0000010-0000-0000-0000-000000000006', 'a0000010-0000-0000-0000-000000000002', 'Lecture theatre', FALSE, 0.00, 'Located to the left past the ticket desk.', 3, 'teacher@ielts.local'),
    -- q3 (FILL_IN_BLANK)
    ('b0000010-0000-0000-0000-000000000007', 'a0000010-0000-0000-0000-000000000003', '3', TRUE, 1.00, '3 p.m. summer schedule.', 1, 'teacher@ielts.local'),
    ('b0000010-0000-0000-0000-000000000008', 'a0000010-0000-0000-0000-000000000003', '3.00', TRUE, 1.00, 'Accepted time format.', 2, 'teacher@ielts.local'),
    ('b0000010-0000-0000-0000-000000000009', 'a0000010-0000-0000-0000-000000000003', 'three', TRUE, 1.00, 'Word form.', 3, 'teacher@ielts.local'),
    -- q4
    ('b0000010-0000-0000-0000-000000000010', 'a0000010-0000-0000-0000-000000000004', 'Maritime History Room', TRUE, 1.00, 'Closed until Friday for LED lighting upgrades.', 1, 'teacher@ielts.local'),
    ('b0000010-0000-0000-0000-000000000011', 'a0000010-0000-0000-0000-000000000004', 'Modern Sculpture Courtyard', FALSE, 0.00, NULL, 2, 'teacher@ielts.local'),
    ('b0000010-0000-0000-0000-000000000012', 'a0000010-0000-0000-0000-000000000004', 'Natural Textiles Hall', FALSE, 0.00, NULL, 3, 'teacher@ielts.local'),
    -- q5 (TFNG)
    ('b0000010-0000-0000-0000-000000000013', 'a0000010-0000-0000-0000-000000000005', 'TRUE', TRUE, 1.00, '18% drop in midday fatigue.', 1, 'teacher@ielts.local'),
    ('b0000010-0000-0000-0000-000000000014', 'a0000010-0000-0000-0000-000000000005', 'FALSE', FALSE, 0.00, NULL, 2, 'teacher@ielts.local'),
    ('b0000010-0000-0000-0000-000000000015', 'a0000010-0000-0000-0000-000000000005', 'NOT GIVEN', FALSE, 0.00, NULL, 3, 'teacher@ielts.local'),
    -- q6 (TFNG)
    ('b0000010-0000-0000-0000-000000000016', 'a0000010-0000-0000-0000-000000000006', 'TRUE', FALSE, 0.00, NULL, 1, 'teacher@ielts.local'),
    ('b0000010-0000-0000-0000-000000000017', 'a0000010-0000-0000-0000-000000000006', 'FALSE', TRUE, 1.00, 'Dense facade vegetation cuts cooling loads by 22%.', 2, 'teacher@ielts.local'),
    ('b0000010-0000-0000-0000-000000000018', 'a0000010-0000-0000-0000-000000000006', 'NOT GIVEN', FALSE, 0.00, NULL, 3, 'teacher@ielts.local'),
    -- q7 (FILL_IN_BLANK)
    ('b0000010-0000-0000-0000-000000000019', 'a0000010-0000-0000-0000-000000000007', 'irrigation', TRUE, 1.00, 'Exact word from passage.', 1, 'teacher@ielts.local'),
    -- q8 (MCQ)
    ('b0000010-0000-0000-0000-000000000020', 'a0000010-0000-0000-0000-000000000008', 'Municipal tax incentives', TRUE, 1.00, 'Highlighted in the concluding sentence.', 1, 'teacher@ielts.local'),
    ('b0000010-0000-0000-0000-000000000021', 'a0000010-0000-0000-0000-000000000008', 'Mandatory bans on glass facades', FALSE, 0.00, NULL, 2, 'teacher@ielts.local'),
    ('b0000010-0000-0000-0000-000000000022', 'a0000010-0000-0000-0000-000000000008', 'Free commercial electricity tariffs', FALSE, 0.00, NULL, 3, 'teacher@ielts.local'),
    -- q10 (FILL_IN_BLANK)
    ('b0000010-0000-0000-0000-000000000023', 'a0000010-0000-0000-0000-000000000010', 'Hargreaves', TRUE, 1.00, 'Spelled H-A-R-G-R-E-A-V-E-S.', 1, 'teacher2@ielts.local'),
    -- q11 (MCQ)
    ('b0000010-0000-0000-0000-000000000024', 'a0000010-0000-0000-0000-000000000011', '12 July', FALSE, 0.00, 'Distractor: changed due to university exam.', 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000025', 'a0000010-0000-0000-0000-000000000011', '19 July', TRUE, 1.00, 'Final confirmed departure date.', 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000026', 'a0000010-0000-0000-0000-000000000011', '26 July', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q12 (FILL_IN_BLANK)
    ('b0000010-0000-0000-0000-000000000027', 'a0000010-0000-0000-0000-000000000012', '160', TRUE, 1.00, 'Student discounted weekly fee.', 1, 'teacher2@ielts.local'),
    -- q13 (MCQ)
    ('b0000010-0000-0000-0000-000000000028', 'a0000010-0000-0000-0000-000000000013', 'Wetsuit and diving mask', FALSE, 0.00, 'Provided by the conservation centre.', 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000029', 'a0000010-0000-0000-0000-000000000013', 'Waterproof hiking boots', TRUE, 1.00, 'Volunteers must bring their own.', 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000030', 'a0000010-0000-0000-0000-000000000013', 'Survey clipboards', FALSE, 0.00, 'Provided on site.', 3, 'teacher2@ielts.local'),
    -- q14 (TFNG)
    ('b0000010-0000-0000-0000-000000000031', 'a0000010-0000-0000-0000-000000000014', 'TRUE', FALSE, 0.00, NULL, 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000032', 'a0000010-0000-0000-0000-000000000014', 'FALSE', TRUE, 1.00, '58% replace walking or local buses.', 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000033', 'a0000010-0000-0000-0000-000000000014', 'NOT GIVEN', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q15 (TFNG)
    ('b0000010-0000-0000-0000-000000000034', 'a0000010-0000-0000-0000-000000000015', 'TRUE', TRUE, 1.00, 'Rail ridership climbs significantly.', 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000035', 'a0000010-0000-0000-0000-000000000015', 'FALSE', FALSE, 0.00, NULL, 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000036', 'a0000010-0000-0000-0000-000000000015', 'NOT GIVEN', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q16 (TFNG)
    ('b0000010-0000-0000-0000-000000000037', 'a0000010-0000-0000-0000-000000000016', 'TRUE', FALSE, 0.00, NULL, 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000038', 'a0000010-0000-0000-0000-000000000016', 'FALSE', FALSE, 0.00, NULL, 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000039', 'a0000010-0000-0000-0000-000000000016', 'NOT GIVEN', TRUE, 1.00, 'Never mentioned in the passage.', 3, 'teacher2@ielts.local'),
    -- q17 (MCQ)
    ('b0000010-0000-0000-0000-000000000040', 'a0000010-0000-0000-0000-000000000017', 'It overlooks their network value when linked with suburban rail', TRUE, 1.00, 'Explicitly argued in the final sentence.', 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000041', 'a0000010-0000-0000-0000-000000000017', 'Scooter batteries cannot operate in winter climates', FALSE, 0.00, NULL, 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000042', 'a0000010-0000-0000-0000-000000000017', 'Local buses are completely free in European capitals', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q18 (TFNG)
    ('b0000010-0000-0000-0000-000000000043', 'a0000010-0000-0000-0000-000000000018', 'TRUE', FALSE, 0.00, NULL, 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000044', 'a0000010-0000-0000-0000-000000000018', 'FALSE', TRUE, 1.00, 'Replaces high-pressure pumps with passive evaporators.', 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000045', 'a0000010-0000-0000-0000-000000000018', 'NOT GIVEN', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q19 (SHORT_ANSWER)
    ('b0000010-0000-0000-0000-000000000046', 'a0000010-0000-0000-0000-000000000019', 'convection', TRUE, 1.00, 'Natural nocturnal convection.', 1, 'teacher2@ielts.local'),
    -- q20 (MCQ)
    ('b0000010-0000-0000-0000-000000000047', 'a0000010-0000-0000-0000-000000000020', '3.2 litres', FALSE, 0.00, NULL, 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000048', 'a0000010-0000-0000-0000-000000000020', '6.4 litres', TRUE, 1.00, 'Achieved during Chilean coastal trials.', 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000049', 'a0000010-0000-0000-0000-000000000020', '12.8 litres', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q21 (TFNG)
    ('b0000010-0000-0000-0000-000000000050', 'a0000010-0000-0000-0000-000000000021', 'TRUE', FALSE, 0.00, NULL, 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000051', 'a0000010-0000-0000-0000-000000000021', 'FALSE', TRUE, 1.00, 'Large hubs will still rely on utility-scale hybrid plants.', 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000052', 'a0000010-0000-0000-0000-000000000021', 'NOT GIVEN', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q22 (FILL_IN_BLANK)
    ('b0000010-0000-0000-0000-000000000053', 'a0000010-0000-0000-0000-000000000022', '28', TRUE, 1.00, 'Off-peak student plan is £28/month.', 1, 'teacher2@ielts.local'),
    -- q23 (MCQ)
    ('b0000010-0000-0000-0000-000000000054', 'a0000010-0000-0000-0000-000000000023', 'Tuesday evenings', FALSE, 0.00, 'Distractor: previous term schedule.', 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000055', 'a0000010-0000-0000-0000-000000000023', 'Thursday evenings', TRUE, 1.00, 'Updated current schedule.', 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000056', 'a0000010-0000-0000-0000-000000000023', 'Saturday mornings', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q24 (FILL_IN_BLANK)
    ('b0000010-0000-0000-0000-000000000057', 'a0000010-0000-0000-0000-000000000024', 'Oakridge', TRUE, 1.00, 'Spelled O-A-K-R-I-D-G-E.', 1, 'teacher2@ielts.local'),
    -- q26 (TFNG)
    ('b0000010-0000-0000-0000-000000000058', 'a0000010-0000-0000-0000-000000000026', 'TRUE', FALSE, 0.00, NULL, 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000059', 'a0000010-0000-0000-0000-000000000026', 'FALSE', TRUE, 1.00, 'Visitor numbers stayed remarkably steady.', 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000060', 'a0000010-0000-0000-0000-000000000026', 'NOT GIVEN', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q27 (MULTIPLE_SELECT)
    ('b0000010-0000-0000-0000-000000000061', 'a0000010-0000-0000-0000-000000000027', '3D printing workshops', TRUE, 0.50, 'Mentioned in passage.', 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000062', 'a0000010-0000-0000-0000-000000000027', 'Digital literacy classes for senior citizens', TRUE, 0.50, 'Mentioned in passage.', 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000063', 'a0000010-0000-0000-0000-000000000027', 'Overnight hotel rooms', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q28 (FILL_IN_BLANK)
    ('b0000010-0000-0000-0000-000000000064', 'a0000010-0000-0000-0000-000000000028', '40', TRUE, 1.00, 'Nearly 40 percent.', 1, 'teacher2@ielts.local'),
    -- q29 (MCQ)
    ('b0000010-0000-0000-0000-000000000065', 'a0000010-0000-0000-0000-000000000029', 'Community learning hubs', TRUE, 1.00, 'Stated in sentence two.', 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000066', 'a0000010-0000-0000-0000-000000000029', 'Commercial retail bookstores', FALSE, 0.00, NULL, 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000067', 'a0000010-0000-0000-0000-000000000029', 'Private archive vaults', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q36 (TFNG)
    ('b0000010-0000-0000-0000-000000000068', 'a0000010-0000-0000-0000-000000000036', 'TRUE', FALSE, 0.00, NULL, 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000069', 'a0000010-0000-0000-0000-000000000036', 'FALSE', TRUE, 1.00, 'Prefrontal cortex activity declines sharply.', 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000070', 'a0000010-0000-0000-0000-000000000036', 'NOT GIVEN', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q37 (MATCHING)
    ('b0000010-0000-0000-0000-000000000071', 'a0000010-0000-0000-0000-000000000037', 'Dr. Marcus Chen', TRUE, 1.00, 'Proved routine substitution beats erasure.', 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000072', 'a0000010-0000-0000-0000-000000000037', 'Dr. Elena Morales', FALSE, 0.00, 'Led the MRI imaging study.', 2, 'teacher2@ielts.local'),
    -- q38 (MCQ)
    ('b0000010-0000-0000-0000-000000000073', 'a0000010-0000-0000-0000-000000000038', 'Socioeconomic stress triggering relapse', TRUE, 1.00, 'Stated in the final sentence.', 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000074', 'a0000010-0000-0000-0000-000000000038', 'Dietary sugar levels', FALSE, 0.00, NULL, 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000075', 'a0000010-0000-0000-0000-000000000038', 'Seasonal daylight duration', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q39 (SHORT_ANSWER)
    ('b0000010-0000-0000-0000-000000000076', 'a0000010-0000-0000-0000-000000000039', 'cue', TRUE, 1.00, 'First part of cue-routine-reward.', 1, 'teacher2@ielts.local'),
    -- q40 (TFNG)
    ('b0000010-0000-0000-0000-000000000077', 'a0000010-0000-0000-0000-000000000040', 'TRUE', FALSE, 0.00, NULL, 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000078', 'a0000010-0000-0000-0000-000000000040', 'FALSE', TRUE, 1.00, 'They used a mental star compass instead of paper charts.', 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000079', 'a0000010-0000-0000-0000-000000000040', 'NOT GIVEN', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q41 (MCQ)
    ('b0000010-0000-0000-0000-000000000080', 'a0000010-0000-0000-0000-000000000041', 'By sensing wave refraction patterns through the hull', TRUE, 1.00, 'Detected islands up to 50 km away.', 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000081', 'a0000010-0000-0000-0000-000000000041', 'By releasing trained homing pigeons at noon', FALSE, 0.00, NULL, 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000082', 'a0000010-0000-0000-0000-000000000041', 'By towing copper magnetic needles behind the stern', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q42 (SHORT_ANSWER)
    ('b0000010-0000-0000-0000-000000000083', 'a0000010-0000-0000-0000-000000000042', 'Hokulea', TRUE, 1.00, 'Replica voyaging canoe.', 1, 'teacher2@ielts.local'),
    -- q43 (TFNG)
    ('b0000010-0000-0000-0000-000000000084', 'a0000010-0000-0000-0000-000000000043', 'TRUE', FALSE, 0.00, NULL, 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000085', 'a0000010-0000-0000-0000-000000000043', 'FALSE', TRUE, 1.00, 'Decisively refuted the accidental drift hypothesis.', 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000086', 'a0000010-0000-0000-0000-000000000043', 'NOT GIVEN', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q44 (TFNG)
    ('b0000010-0000-0000-0000-000000000087', 'a0000010-0000-0000-0000-000000000044', 'TRUE', FALSE, 0.00, NULL, 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000088', 'a0000010-0000-0000-0000-000000000044', 'FALSE', TRUE, 1.00, 'Sociolinguists remain divided.', 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000089', 'a0000010-0000-0000-0000-000000000044', 'NOT GIVEN', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q45 (MCQ)
    ('b0000010-0000-0000-0000-000000000090', 'a0000010-0000-0000-0000-000000000045', 'Archiving oral histories and creating digital dictionaries affordably', TRUE, 1.00, 'Stated in sentence two.', 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000091', 'a0000010-0000-0000-0000-000000000045', 'Eliminating the need for school teachers entirely', FALSE, 0.00, NULL, 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000092', 'a0000010-0000-0000-0000-000000000045', 'Increasing royalties paid to foreign publishers', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q46 (MCQ)
    ('b0000010-0000-0000-0000-000000000093', 'a0000010-0000-0000-0000-000000000046', 'Minority speakers shift to dominant languages to access essential digital services', TRUE, 1.00, 'Banking, healthcare, and education.', 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000094', 'a0000010-0000-0000-0000-000000000046', 'Open-source datasets delete all Spanish and Mandarin entries', FALSE, 0.00, NULL, 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000095', 'a0000010-0000-0000-0000-000000000046', 'Hardware keyboards cannot display non-Latin alphabets', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q47 (SHORT_ANSWER)
    ('b0000010-0000-0000-0000-000000000096', 'a0000010-0000-0000-0000-000000000047', 'UNESCO', TRUE, 1.00, '2024 UNESCO working paper.', 1, 'teacher2@ielts.local'),
    -- q48 (TFNG)
    ('b0000010-0000-0000-0000-000000000097', 'a0000010-0000-0000-0000-000000000048', 'TRUE', FALSE, 0.00, NULL, 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000098', 'a0000010-0000-0000-0000-000000000048', 'FALSE', FALSE, 0.00, NULL, 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000099', 'a0000010-0000-0000-0000-000000000048', 'NOT GIVEN', TRUE, 1.00, 'No ban is mentioned.', 3, 'teacher2@ielts.local'),
    -- q49 (MCQ)
    ('b0000010-0000-0000-0000-000000000100', 'a0000010-0000-0000-0000-000000000049', 'Most fibres originated from synthetic laundry runoff rather than plastic bags', TRUE, 1.00, 'Over 70% were synthetic textile fibres.', 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000101', 'a0000010-0000-0000-0000-000000000049', 'No microplastics were detected near the harbour', FALSE, 0.00, NULL, 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000102', 'a0000010-0000-0000-0000-000000000049', 'Glass fragments outnumbered plastics two to one', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q50 (MCQ)
    ('b0000010-0000-0000-0000-000000000103', 'a0000010-0000-0000-0000-000000000050', 'They only sampled surface water at low tide, missing sediment layers', TRUE, 1.00, 'Dr. Patel points out vertical stratification bias.', 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000104', 'a0000010-0000-0000-0000-000000000050', 'They used glass jars instead of plastic bottles', FALSE, 0.00, 'Glass jars actually prevent contamination.', 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000105', 'a0000010-0000-0000-0000-000000000050', 'Their survey spanned too many months', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q51 (FILL_IN_BLANK)
    ('b0000010-0000-0000-0000-000000000106', 'a0000010-0000-0000-0000-000000000051', 'spectrometer', TRUE, 1.00, 'Infrared spectrometer.', 1, 'teacher2@ielts.local'),
    -- q52 (MATCHING)
    ('b0000010-0000-0000-0000-000000000107', 'a0000010-0000-0000-0000-000000000052', 'Priya', TRUE, 1.00, 'Priya takes the literature review.', 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000108', 'a0000010-0000-0000-0000-000000000052', 'Daniel', FALSE, 0.00, 'Daniel handles lab spectrometer tests.', 2, 'teacher2@ielts.local'),
    -- q53 (FILL_IN_BLANK)
    ('b0000010-0000-0000-0000-000000000109', 'a0000010-0000-0000-0000-000000000053', 'noise', TRUE, 1.00, 'Daytime noise pollution.', 1, 'teacher2@ielts.local'),
    -- q54 (MCQ)
    ('b0000010-0000-0000-0000-000000000110', 'a0000010-0000-0000-0000-000000000054', 'Stepped limestone rows that filter low-frequency background wind', TRUE, 1.00, 'Acts as a natural acoustic filter.', 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000111', 'a0000010-0000-0000-0000-000000000054', 'A solid bronze dome reflecting sound downward', FALSE, 0.00, NULL, 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000112', 'a0000010-0000-0000-0000-000000000054', 'Underground water channels amplifying actors'' voices', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q55 (FILL_IN_BLANK)
    ('b0000010-0000-0000-0000-000000000113', 'a0000010-0000-0000-0000-000000000055', 'tyres', TRUE, 1.00, 'UK spelling.', 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000114', 'a0000010-0000-0000-0000-000000000055', 'tires', TRUE, 1.00, 'US spelling accepted.', 2, 'teacher2@ielts.local'),
    -- q56 (MCQ)
    ('b0000010-0000-0000-0000-000000000115', 'a0000010-0000-0000-0000-000000000056', 'To mask residual traffic noise with pleasant natural sound', TRUE, 1.00, 'Known as acoustic masking.', 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000116', 'a0000010-0000-0000-0000-000000000056', 'To measure wind velocity across intersections', FALSE, 0.00, NULL, 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000117', 'a0000010-0000-0000-0000-000000000056', 'To block emergency siren frequencies', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q57 (MCQ)
    ('b0000010-0000-0000-0000-000000000118', 'a0000010-0000-0000-0000-000000000057', 'Rotor noise startled nesting seabirds and distorted counts', TRUE, 1.00, 'Key reason for abandoning drones.', 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000119', 'a0000010-0000-0000-0000-000000000057', 'Drones were too slow to cross the reserve', FALSE, 0.00, NULL, 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000120', 'a0000010-0000-0000-0000-000000000057', 'Battery charging stations flooded', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q58 (FILL_IN_BLANK)
    ('b0000010-0000-0000-0000-000000000121', 'a0000010-0000-0000-0000-000000000058', 'acoustic sensors', TRUE, 1.00, 'Two-word answer.', 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000122', 'a0000010-0000-0000-0000-000000000058', 'sensors', TRUE, 1.00, 'One-word form accepted.', 2, 'teacher2@ielts.local'),
    -- q59 (MCQ)
    ('b0000010-0000-0000-0000-000000000123', 'a0000010-0000-0000-0000-000000000059', 'Short-wavelength blue light', TRUE, 1.00, 'Suppresses melatonin release.', 1, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000124', 'a0000010-0000-0000-0000-000000000059', 'Long-wavelength deep red light', FALSE, 0.00, NULL, 2, 'teacher2@ielts.local'),
    ('b0000010-0000-0000-0000-000000000125', 'a0000010-0000-0000-0000-000000000059', 'Dim amber candlelight', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- q60 (FILL_IN_BLANK)
    ('b0000010-0000-0000-0000-000000000126', 'a0000010-0000-0000-0000-000000000060', 'Denmark', TRUE, 1.00, 'Hospital ward pilot in Denmark.', 1, 'teacher2@ielts.local'),
    -- q61 (MCQ)
    ('b0000010-0000-0000-0000-000000000127', 'a0000010-0000-0000-0000-000000000061', 'Continuous 24/7 baseload electricity independent of weather', TRUE, 1.00, 'Core grid reliability benefit.', 1, 'teacher@ielts.local'),
    ('b0000010-0000-0000-0000-000000000128', 'a0000010-0000-0000-0000-000000000061', 'Zero upfront drilling expenditure', FALSE, 0.00, 'Drilling is capital intensive.', 2, 'teacher@ielts.local'),
    ('b0000010-0000-0000-0000-000000000129', 'a0000010-0000-0000-0000-000000000061', 'Portable rooftop installation on apartments', FALSE, 0.00, NULL, 3, 'teacher@ielts.local'),
    -- q62 (FILL_IN_BLANK)
    ('b0000010-0000-0000-0000-000000000130', 'a0000010-0000-0000-0000-000000000062', 'granite', TRUE, 1.00, 'Hot deep granite.', 1, 'teacher@ielts.local'),
    ('b0000010-0000-0000-0000-000000000131', 'a0000010-0000-0000-0000-000000000062', 'rock', TRUE, 1.00, 'Accepted synonym.', 2, 'teacher@ielts.local'),
    -- q63 (MCQ)
    ('b0000010-0000-0000-0000-000000000132', 'a0000010-0000-0000-0000-000000000063', 'Induced micro-seismicity during deep fluid injection', TRUE, 1.00, 'Managed via real-time pressure monitoring.', 1, 'teacher@ielts.local'),
    ('b0000010-0000-0000-0000-000000000133', 'a0000010-0000-0000-0000-000000000063', 'Excessive rooftop solar glare', FALSE, 0.00, NULL, 2, 'teacher@ielts.local'),
    ('b0000010-0000-0000-0000-000000000134', 'a0000010-0000-0000-0000-000000000063', 'Turbine blade ice buildup', FALSE, 0.00, NULL, 3, 'teacher@ielts.local'),
    -- q64 (FILL_IN_BLANK)
    ('b0000010-0000-0000-0000-000000000135', 'a0000010-0000-0000-0000-000000000064', 'Kenya', TRUE, 1.00, 'East African geothermal leader.', 1, 'teacher@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 7. Official-Source Academic Flashcard Decks (+4 decks, +20 flashcards)
-- ============================================================================
INSERT INTO flashcard_decks (id, title, description, topic, difficulty_level, scope, owner_id, course_id, section_id, pass_threshold, is_mandatory, is_published, ordering, created_by)
VALUES
    ('fc000010-0000-0000-0000-000000000001', 'Longman Essay Activators — Academic Paraphrasing', 'Cụm từ đồng nghĩa và động từ học thuật chuẩn Longman Essay Activators cho Writing Task 2 Band 7.0+.', 'Writing', 'INTERMEDIATE', 'SYSTEM', '11111111-1111-1111-1111-111111111111', NULL, NULL, 80, FALSE, TRUE, 4, 'teacher@ielts.local'),
    ('fc000010-0000-0000-0000-000000000002', '31 High-Scoring Speaking Formulas & Idioms', 'Cụm dẫn dắt tự nhiên và collocations ăn điểm Lexical Resource từ bộ 31 Formulas & Mat Clark.', 'Speaking', 'INTERMEDIATE', 'SYSTEM', '11111111-1111-1111-1111-111111111111', NULL, NULL, 80, FALSE, TRUE, 5, 'teacher@ielts.local'),
    ('fc000010-0000-0000-0000-000000000003', 'BBC 6-Minute English — Academic Listening Vocab', 'Từ vựng cốt lõi giọng Anh-Anh thường xuất hiện trong BBC 6-Minute English và IELTS Listening Section 3-4.', 'Listening', 'INTERMEDIATE', 'SYSTEM', '11111111-1111-1111-1111-111111111112', NULL, NULL, 80, FALSE, TRUE, 6, 'teacher2@ielts.local'),
    ('fc000010-0000-0000-0000-000000000004', 'Cambridge IELTS 17-19 Reading C1-C2 Synonyms', 'Nhóm từ vựng paraphrase tốc độ cao trích lọc theo chuẩn đề đọc Passage 2 & 3 Cambridge IELTS.', 'Reading', 'ADVANCED', 'SYSTEM', '11111111-1111-1111-1111-111111111112', NULL, NULL, 80, FALSE, TRUE, 7, 'teacher2@ielts.local')
ON CONFLICT (id) DO NOTHING;

INSERT INTO flashcards (id, deck_id, front_text, phonetic, part_of_speech, back_meaning, example_sentence, ordering, created_by)
VALUES
    -- Deck 1: Longman Essay Activators
    ('ca000010-0000-0000-0000-000000000001', 'fc000010-0000-0000-0000-000000000001', 'alleviate', '/əˈliː.vi.eɪt/', 'verb', 'làm dịu bớt, giảm nhẹ (gánh nặng, ùn tắc, nghèo đói)', 'Expanding metro rail networks can significantly alleviate peak-hour traffic congestion.', 1, 'teacher@ielts.local'),
    ('ca000010-0000-0000-0000-000000000002', 'fc000010-0000-0000-0000-000000000001', 'exacerbate', '/ɪɡˈzæs.ə.beɪt/', 'verb', 'làm trầm trọng thêm một vấn đề sẵn có', 'Unregulated short-term rentals may exacerbate urban housing shortages.', 2, 'teacher@ielts.local'),
    ('ca000010-0000-0000-0000-000000000003', 'fc000010-0000-0000-0000-000000000001', 'detrimental', '/ˌdet.rɪˈmen.təl/', 'adj', 'gây hại, bất lợi nghiêm trọng', 'Excessive late-night screen exposure has a detrimental effect on adolescent sleep.', 3, 'teacher@ielts.local'),
    ('ca000010-0000-0000-0000-000000000004', 'fc000010-0000-0000-0000-000000000001', 'pivotal', '/ˈpɪv.ə.təl/', 'adj', 'then chốt, đóng vai trò trung tâm', 'Early childhood education plays a pivotal role in narrowing socioeconomic gaps.', 4, 'teacher@ielts.local'),
    ('ca000010-0000-0000-0000-000000000005', 'fc000010-0000-0000-0000-000000000001', 'unprecedented', '/ʌnˈpres.ɪ.den.tɪd/', 'adj', 'chưa từng có tiền lệ', 'Generative AI has accelerated workplace transformation at an unprecedented pace.', 5, 'teacher@ielts.local'),

    -- Deck 2: 31 High-Scoring Speaking Formulas & Idioms
    ('ca000010-0000-0000-0000-000000000006', 'fc000010-0000-0000-0000-000000000002', 'a double-edged sword', '/ə ˌdʌb.əl.edʒd ˈsɔːd/', 'idiom', 'con dao hai lưỡi (vừa có lợi vừa có hại)', 'Social media is undeniably a double-edged sword for university students.', 1, 'teacher@ielts.local'),
    ('ca000010-0000-0000-0000-000000000007', 'fc000010-0000-0000-0000-000000000002', 'second to none', '/ˌsek.ənd tə ˈnʌn/', 'phrase', 'xuất sắc nhất, không thua kém bất kỳ ai/nơi nào', 'When it comes to street food diversity, Hanoi is truly second to none.', 2, 'teacher@ielts.local'),
    ('ca000010-0000-0000-0000-000000000008', 'fc000010-0000-0000-0000-000000000002', 'strike a balance', '/straɪk ə ˈbæl.əns/', 'collocation', 'tìm điểm cân bằng giữa hai yếu tố đối lập', 'Modern cities need to strike a balance between economic growth and green spaces.', 3, 'teacher@ielts.local'),
    ('ca000010-0000-0000-0000-000000000009', 'fc000010-0000-0000-0000-000000000002', 'broaden one''s horizons', '/ˈbrɔː.dən wʌnz həˈraɪ.zənz/', 'collocation', 'mở rộng tầm nhìn và hiểu biết', 'Studying abroad helped me broaden my horizons and challenge my own assumptions.', 4, 'teacher@ielts.local'),
    ('ca000010-0000-0000-0000-000000000010', 'fc000010-0000-0000-0000-000000000002', 'from my standpoint', '/frɒm maɪ ˈstænd.pɔɪnt/', 'discourse', 'theo góc nhìn của tôi (dẫn dắt Part 3 tự nhiên)', 'From my standpoint, practical apprenticeships deserve just as much respect as degrees.', 5, 'teacher@ielts.local'),

    -- Deck 3: BBC 6-Minute English
    ('ca000010-0000-0000-0000-000000000011', 'fc000010-0000-0000-0000-000000000003', 'consensus', '/kənˈsen.səs/', 'noun', 'sự đồng thuận chung của một tập thể/chuyên gia', 'There is broad scientific consensus that urban tree canopies lower summer heat.', 1, 'teacher2@ielts.local'),
    ('ca000010-0000-0000-0000-000000000012', 'fc000010-0000-0000-0000-000000000003', 'incentive', '/ɪnˈsen.tɪv/', 'noun', 'động lực, chính sách khuyến khích', 'Tax rebates give homeowners a strong financial incentive to install solar panels.', 2, 'teacher2@ielts.local'),
    ('ca000010-0000-0000-0000-000000000013', 'fc000010-0000-0000-0000-000000000003', 'viable', '/ˈvaɪ.ə.bəl/', 'adj', 'khả thi, có thể thực hiện hiệu quả', 'Modular geothermal plants have become a commercially viable clean-energy option.', 3, 'teacher2@ielts.local'),
    ('ca000010-0000-0000-0000-000000000014', 'fc000010-0000-0000-0000-000000000003', 'disruptive', '/dɪsˈrʌp.tɪv/', 'adj', 'mang tính đột phá làm thay đổi trật tự cũ', 'Low-cost satellite internet is a disruptive force for rural distance learning.', 4, 'teacher2@ielts.local'),
    ('ca000010-0000-0000-0000-000000000015', 'fc000010-0000-0000-0000-000000000003', 'scrutiny', '/ˈskruː.tɪ.ni/', 'noun', 'sự kiểm tra, giám sát kỹ lưỡng', 'Algorithmic hiring tools have come under close public scrutiny for fairness.', 5, 'teacher2@ielts.local'),

    -- Deck 4: Cambridge IELTS 17-19 Reading C1-C2 Synonyms
    ('ca000010-0000-0000-0000-000000000016', 'fc000010-0000-0000-0000-000000000004', 'corroborate', '/kəˈrɒb.ə.reɪt/', 'verb', 'củng cố, xác thực bằng chứng cứ độc lập', 'Ice-core samples corroborate historical accounts of sudden volcanic cooling.', 1, 'teacher2@ielts.local'),
    ('ca000010-0000-0000-0000-000000000017', 'fc000010-0000-0000-0000-000000000004', 'refute', '/rɪˈfjuːt/', 'verb', 'bác bỏ hoàn toàn một giả thuyết', 'The 1976 Hokulea voyage decisively refuted the accidental drift hypothesis.', 2, 'teacher2@ielts.local'),
    ('ca000010-0000-0000-0000-000000000018', 'fc000010-0000-0000-0000-000000000004', 'ephemeral', '/ɪˈfem.ər.əl/', 'adj', 'ngắn ngủi, chóng tàn, nhất thời', 'Many viral consumer trends prove ephemeral once novelty fades.', 3, 'teacher2@ielts.local'),
    ('ca000010-0000-0000-0000-000000000019', 'fc000010-0000-0000-0000-000000000004', 'catalyst', '/ˈkæt.əl.ɪst/', 'noun', 'chất xúc tác, nhân tố thúc đẩy thay đổi', 'Standardized railway timetables acted as a catalyst for global time zones.', 4, 'teacher2@ielts.local'),
    ('ca000010-0000-0000-0000-000000000020', 'fc000010-0000-0000-0000-000000000004', 'nuanced', '/ˈnjuː.ɑːnst/', 'adj', 'tinh tế, đa chiều, không phiến diện', 'Transport datasets reveal a far more nuanced picture than early headlines suggested.', 5, 'teacher2@ielts.local')
ON CONFLICT (id) DO NOTHING;
