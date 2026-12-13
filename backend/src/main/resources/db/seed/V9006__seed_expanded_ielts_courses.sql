-- Expanded IELTS course catalog (6 new courses across BEGINNER, INTERMEDIATE, and ADVANCED)
-- Brings total seeded courses from 2 to 8 with complete sections, lessons, exercises, question groups, questions, and options.

-- 1. courses (6 additional courses)
INSERT INTO courses (id, teacher_id, title, description, difficulty_level, estimated_duration, pass_threshold, is_active, published_at, created_by)
VALUES
    ('c0000003-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111112', 'IELTS Pre-Foundation 0 - 4.5 (Xây gốc 4 kỹ năng)', 'Lộ trình dành cho người mới bắt đầu hoặc mất gốc: chuẩn hóa phát âm IPA, ngữ pháp cốt lõi, 800 từ vựng chủ đề cơ bản và làm quen đề IELTS.', 'BEGINNER', 200, 4.50, TRUE, CURRENT_TIMESTAMP - INTERVAL '12 days', 'teacher2@ielts.local'),
    ('c0000004-0000-0000-0000-000000000004', '11111111-1111-1111-1111-111111111111', 'IELTS Writing Mastery 6.5+ (Task 1 & Task 2)', 'Chinh phục toàn bộ dạng biểu đồ Task 1 (Line, Bar, Table, Map, Process) và 5 dạng bài luận Task 2 kèm chấm AI 5 tab & nâng cấp bài viết.', 'INTERMEDIATE', 160, 6.50, TRUE, CURRENT_TIMESTAMP - INTERVAL '11 days', 'teacher@ielts.local'),
    ('c0000005-0000-0000-0000-000000000005', '11111111-1111-1111-1111-111111111111', 'IELTS Speaking Fluency & Pronunciation Lab (Part 1 - 3)', 'Rèn phản xạ nói tự nhiên, phát triển ý theo công thức A.R.E.A, luyện Cue Card 2 phút và thảo luận trừu tượng Part 3 với AI Whisper & chấm 4 tiêu chí.', 'INTERMEDIATE', 150, 6.50, TRUE, CURRENT_TIMESTAMP - INTERVAL '10 days', 'teacher@ielts.local'),
    ('c0000006-0000-0000-0000-000000000006', '11111111-1111-1111-1111-111111111112', 'IELTS Academic Reading 7.0 - 8.0+ Chuyên sâu', 'Chiến thuật xử lý bài đọc dài học thuật, bẫy True/False/Not Given, Matching Headings, Inference và kỹ năng paraphrase tốc độ cao.', 'ADVANCED', 180, 7.50, TRUE, CURRENT_TIMESTAMP - INTERVAL '9 days', 'teacher2@ielts.local'),
    ('c0000007-0000-0000-0000-000000000007', '11111111-1111-1111-1111-111111111112', 'IELTS Listening 7.5+ Academic Lectures & Traps', 'Luyện chuyên sâu Section 3 & Section 4 (thảo luận học thuật và bài giảng đại học), nhận diện từ gây nhiễu (distractors) và nối âm tốc độ nhanh.', 'ADVANCED', 160, 7.50, TRUE, CURRENT_TIMESTAMP - INTERVAL '8 days', 'teacher2@ielts.local'),
    ('c0000008-0000-0000-0000-000000000008', '11111111-1111-1111-1111-111111111111', 'IELTS Intensive Target 7.5 - 8.5+ (Luyện đề tăng tốc)', 'Khóa tổng ôn chuyên sâu 4 kỹ năng cho học viên mục tiêu Band 7.5+: phân tích đề thi thực chiến, tối ưu từ vựng C1-C2 và thi thử chuẩn áp lực phòng thi.', 'ADVANCED', 280, 7.50, TRUE, CURRENT_TIMESTAMP - INTERVAL '6 days', 'teacher@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- 2. sections
INSERT INTO sections (id, course_id, skill_type, title, description, ordering, created_by)
VALUES
    -- Course 3: Pre-Foundation 0 - 4.5
    ('5ec00003-0000-0000-0000-000000000001', 'c0000003-0000-0000-0000-000000000003', 'LISTENING', 'Chương 1: Phát âm IPA & Nghe bắt từ khóa', 'Làm quen bảng phiên âm IPA, trọng âm từ và nghe điền thông tin cơ bản Section 1.', 1, 'teacher2@ielts.local'),
    ('5ec00003-0000-0000-0000-000000000002', 'c0000003-0000-0000-0000-000000000003', 'READING', 'Chương 2: Ngữ pháp cốt lõi & Đọc hiểu cơ bản', 'Các thì quan trọng, mệnh đề quan hệ và kỹ năng Skimming/Scanning đoạn văn ngắn.', 2, 'teacher2@ielts.local'),
    ('5ec00003-0000-0000-0000-000000000003', 'c0000003-0000-0000-0000-000000000003', 'SPEAKING', 'Chương 3: Giao tiếp Speaking Part 1 quen thuộc', 'Trả lời trôi chảy các chủ đề bản thân, gia đình, học tập và sở thích.', 3, 'teacher2@ielts.local'),
    -- Course 4: Writing Mastery 6.5+
    ('5ec00004-0000-0000-0000-000000000001', 'c0000004-0000-0000-0000-000000000004', 'WRITING', 'Module 1: Academic Writing Task 1 (Charts & Maps)', 'Cách viết Overview ấn tượng, ngôn ngữ mô tả xu hướng và so sánh số liệu chuẩn học thuật.', 1, 'teacher@ielts.local'),
    ('5ec00004-0000-0000-0000-000000000002', 'c0000004-0000-0000-0000-000000000004', 'WRITING', 'Module 2: Academic Writing Task 2 (Argument & Discussion)', 'Xây dựng lập luận PEEL, tránh lạc đề và nâng cấp câu phức chuẩn Band 7.0+.', 2, 'teacher@ielts.local'),
    -- Course 5: Speaking Fluency & Pronunciation Lab
    ('5ec00005-0000-0000-0000-000000000001', 'c0000005-0000-0000-0000-000000000005', 'SPEAKING', 'Module 1: Part 1 & Part 2 Storytelling', 'Kỹ thuật ghi chú 1 phút cho Cue Card và mở rộng câu chuyện tự nhiên không bị bí ý.', 1, 'teacher@ielts.local'),
    ('5ec00005-0000-0000-0000-000000000002', 'c0000005-0000-0000-0000-000000000005', 'SPEAKING', 'Module 2: Part 3 Abstract Discussion & Idioms', 'Phản biện hai chiều, đưa ví dụ xã hội và dùng cụm từ idiomatic tự nhiên.', 2, 'teacher@ielts.local'),
    -- Course 6: Academic Reading 7.0 - 8.0+
    ('5ec00006-0000-0000-0000-000000000001', 'c0000006-0000-0000-0000-000000000006', 'READING', 'Module 1: True/False/Not Given & Yes/No/Not Given', 'Phân biệt ranh giới giữa False và Not Given trong các bài đọc khoa học khó.', 1, 'teacher2@ielts.local'),
    ('5ec00006-0000-0000-0000-000000000002', 'c0000006-0000-0000-0000-000000000006', 'READING', 'Module 2: Matching Headings & Summary Completion', 'Nắm bắt ý chính đoạn văn học thuật và kỹ thuật định vị paraphrase C1-C2.', 2, 'teacher2@ielts.local'),
    -- Course 7: Listening 7.5+
    ('5ec00007-0000-0000-0000-000000000001', 'c0000007-0000-0000-0000-000000000007', 'LISTENING', 'Module 1: Section 3 Academic Tutorials', 'Theo dõi hội thoại 2-3 người, bắt tín hiệu thay đổi ý kiến và từ khóa đồng nghĩa.', 1, 'teacher2@ielts.local'),
    ('5ec00007-0000-0000-0000-000000000002', 'c0000007-0000-0000-0000-000000000007', 'LISTENING', 'Module 2: Section 4 University Lectures', 'Kỹ năng theo dõi bài giảng độc thoại dài, bắt cấu trúc chuyển ý (signposting).', 2, 'teacher2@ielts.local'),
    -- Course 8: Full-Skill Intensive 7.5 - 8.5+
    ('5ec00008-0000-0000-0000-000000000001', 'c0000008-0000-0000-0000-000000000008', 'LISTENING', 'Chặng 1: Listening Full Speed Drills', 'Chiến thuật đạt 35+/40 câu Listening dưới áp lực thời gian thực.', 1, 'teacher@ielts.local'),
    ('5ec00008-0000-0000-0000-000000000002', 'c0000008-0000-0000-0000-000000000008', 'READING', 'Chặng 2: Reading Passage 3 Mastery', 'Giải quyết triệt để Passage 3 khó nhất trong 20 phút.', 2, 'teacher@ielts.local'),
    ('5ec00008-0000-0000-0000-000000000003', 'c0000008-0000-0000-0000-000000000008', 'WRITING', 'Chặng 3: Writing Band 7.5+ Precision', 'Tối ưu Coherence, Lexical Resource C1-C2 và lập luận sắc bén.', 3, 'teacher@ielts.local'),
    ('5ec00008-0000-0000-0000-000000000004', 'c0000008-0000-0000-0000-000000000008', 'SPEAKING', 'Chặng 4: Speaking Full Mock Test', 'Mô phỏng phòng thi thật Part 1-2-3 với chấm AI chi tiết 4 tiêu chí.', 4, 'teacher@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- 3. lessons
INSERT INTO lessons (id, section_id, title, lesson_type, video_url, video_duration, document_url, ordering, created_by)
VALUES
    -- Course 3
    ('1e500003-0000-0000-0000-000000000001', '5ec00003-0000-0000-0000-000000000001', 'Bài 1: 44 âm IPA & Trọng âm từ trong IELTS', 'VIDEO', 'https://cdn.ielts-lms.local/videos/ipa-mastery.mp4', 840, NULL, 1, 'teacher2@ielts.local'),
    ('1e500003-0000-0000-0000-000000000002', '5ec00003-0000-0000-0000-000000000002', 'Bài 2: Cấu trúc câu đơn, câu ghép & Skimming', 'MIXED', 'https://cdn.ielts-lms.local/videos/grammar-core.mp4', 960, 'https://cdn.ielts-lms.local/docs/grammar-core.pdf', 1, 'teacher2@ielts.local'),
    ('1e500003-0000-0000-0000-000000000003', '5ec00003-0000-0000-0000-000000000003', 'Bài 3: Mở rộng câu trả lời Speaking Part 1', 'VIDEO', 'https://cdn.ielts-lms.local/videos/speaking-starter.mp4', 720, NULL, 1, 'teacher2@ielts.local'),
    -- Course 4
    ('1e500004-0000-0000-0000-000000000001', '5ec00004-0000-0000-0000-000000000001', 'Bài 1: Công thức viết Overview Task 1 ăn trọn điểm TA', 'MIXED', 'https://cdn.ielts-lms.local/videos/task1-overview.mp4', 1050, 'https://cdn.ielts-lms.local/docs/task1-overview.pdf', 1, 'teacher@ielts.local'),
    ('1e500004-0000-0000-0000-000000000002', '5ec00004-0000-0000-0000-000000000001', 'Bài 2: So sánh số liệu & Mô tả bản đồ (Maps)', 'DOCUMENT', NULL, NULL, 'https://cdn.ielts-lms.local/docs/task1-maps.pdf', 2, 'teacher@ielts.local'),
    ('1e500004-0000-0000-0000-000000000003', '5ec00004-0000-0000-0000-000000000002', 'Bài 3: Lập dàn ý Task 2 trong 5 phút bằng khung PEEL', 'MIXED', 'https://cdn.ielts-lms.local/videos/task2-peel.mp4', 1140, 'https://cdn.ielts-lms.local/docs/task2-peel.pdf', 1, 'teacher@ielts.local'),
    -- Course 5
    ('1e500005-0000-0000-0000-000000000001', '5ec00005-0000-0000-0000-000000000001', 'Bài 1: Chiến thuật nói liền mạch 2 phút Part 2 Cue Card', 'VIDEO', 'https://cdn.ielts-lms.local/videos/speaking-part2-cue.mp4', 900, NULL, 1, 'teacher@ielts.local'),
    ('1e500005-0000-0000-0000-000000000002', '5ec00005-0000-0000-0000-000000000002', 'Bài 2: Tư duy phản biện & Liên từ tự nhiên Part 3', 'MIXED', 'https://cdn.ielts-lms.local/videos/speaking-part3-debate.mp4', 1020, 'https://cdn.ielts-lms.local/docs/speaking-part3.pdf', 1, 'teacher@ielts.local'),
    -- Course 6
    ('1e500006-0000-0000-0000-000000000001', '5ec00006-0000-0000-0000-000000000001', 'Bài 1: Giải mã 5 bẫy kinh điển của True/False/Not Given', 'MIXED', 'https://cdn.ielts-lms.local/videos/reading-tfng-traps.mp4', 1080, 'https://cdn.ielts-lms.local/docs/reading-tfng-traps.pdf', 1, 'teacher2@ielts.local'),
    ('1e500006-0000-0000-0000-000000000002', '5ec00006-0000-0000-0000-000000000002', 'Bài 2: Kỹ thuật Matching Headings & Paraphrase C1', 'DOCUMENT', NULL, NULL, 'https://cdn.ielts-lms.local/docs/reading-matching-c1.pdf', 1, 'teacher2@ielts.local'),
    -- Course 7
    ('1e500007-0000-0000-0000-000000000001', '5ec00007-0000-0000-0000-000000000001', 'Bài 1: Bắt tín hiệu đổi ý (Distractors) trong Section 3', 'VIDEO', 'https://cdn.ielts-lms.local/videos/listening-s3-traps.mp4', 960, NULL, 1, 'teacher2@ielts.local'),
    ('1e500007-0000-0000-0000-000000000002', '5ec00007-0000-0000-0000-000000000002', 'Bài 2: Theo dõi Signposting trong bài giảng Section 4', 'MIXED', 'https://cdn.ielts-lms.local/videos/listening-s4-signposting.mp4', 1100, 'https://cdn.ielts-lms.local/docs/listening-s4.pdf', 1, 'teacher2@ielts.local'),
    -- Course 8
    ('1e500008-0000-0000-0000-000000000001', '5ec00008-0000-0000-0000-000000000001', 'Bài 1: Chiến lược phân bổ thời gian Listening Band 8.0+', 'VIDEO', 'https://cdn.ielts-lms.local/videos/intensive-listening.mp4', 900, NULL, 1, 'teacher@ielts.local'),
    ('1e500008-0000-0000-0000-000000000002', '5ec00008-0000-0000-0000-000000000002', 'Bài 2: Tư duy đọc suy luận Passage 3 Band 8.0+', 'DOCUMENT', NULL, NULL, 'https://cdn.ielts-lms.local/docs/intensive-reading-p3.pdf', 1, 'teacher@ielts.local'),
    ('1e500008-0000-0000-0000-000000000003', '5ec00008-0000-0000-0000-000000000003', 'Bài 3: Nâng cấp Collocations & Đảo ngữ cho Writing 7.5+', 'MIXED', 'https://cdn.ielts-lms.local/videos/intensive-writing.mp4', 1200, 'https://cdn.ielts-lms.local/docs/intensive-writing.pdf', 1, 'teacher@ielts.local'),
    ('1e500008-0000-0000-0000-000000000004', '5ec00008-0000-0000-0000-000000000004', 'Bài 4: Phản xạ Speaking tự nhiên như người bản xứ', 'VIDEO', 'https://cdn.ielts-lms.local/videos/intensive-speaking.mp4', 960, NULL, 1, 'teacher@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- 4. exercises (10 new interactive exercises across all 6 new courses)
INSERT INTO exercises (id, course_id, lesson_id, title, instruction, exercise_type, skill_type, audio_url, time_limit, max_attempts, passing_score, due_date, is_mandatory, ordering, created_by)
VALUES
    -- Course 3
    ('e0000003-0000-0000-0000-000000000001', 'c0000003-0000-0000-0000-000000000003', '1e500003-0000-0000-0000-000000000002', 'Reading Starter: Community Cycling Lanes', 'Đọc đoạn văn ngắn và trả lời 3 câu hỏi cơ bản.', 'PRACTICE', 'READING', NULL, 15, 20, 2.00, NULL, TRUE, 1, 'teacher2@ielts.local'),
    ('e0000003-0000-0000-0000-000000000002', 'c0000003-0000-0000-0000-000000000003', '1e500003-0000-0000-0000-000000000003', 'Speaking Part 1: Study Routine & Hobbies', 'Thu âm câu trả lời 45-90 giây giới thiệu lịch học và sở thích cuối tuần của bạn.', 'PRACTICE', 'SPEAKING', NULL, 10, 20, 4.50, NULL, FALSE, 2, 'teacher2@ielts.local'),
    -- Course 4
    ('e0000004-0000-0000-0000-000000000001', 'c0000004-0000-0000-0000-000000000004', '1e500004-0000-0000-0000-000000000001', 'Writing Task 1: Renewable Energy Share (2010-2025)', 'Write at least 150 words summarising the main trends and making relevant comparisons.', 'PRACTICE', 'WRITING', NULL, 20, 20, 6.50, NULL, TRUE, 1, 'teacher@ielts.local'),
    ('e0000004-0000-0000-0000-000000000002', 'c0000004-0000-0000-0000-000000000004', '1e500004-0000-0000-0000-000000000003', 'Writing Task 2: AI Tutors vs Human Teachers', 'Write at least 250 words discussing whether AI tools will replace human teachers in schools.', 'PRACTICE', 'WRITING', NULL, 40, 20, 6.50, NULL, TRUE, 2, 'teacher@ielts.local'),
    -- Course 5
    ('e0000005-0000-0000-0000-000000000001', 'c0000005-0000-0000-0000-000000000005', '1e500005-0000-0000-0000-000000000001', 'Speaking Part 2: Describe a Useful Technology You Use Daily', 'Speak for 1-2 minutes covering what it is, how you use it, and why it matters to you.', 'PRACTICE', 'SPEAKING', NULL, 15, 20, 6.50, NULL, TRUE, 1, 'teacher@ielts.local'),
    ('e0000005-0000-0000-0000-000000000002', 'c0000005-0000-0000-0000-000000000005', '1e500005-0000-0000-0000-000000000002', 'Speaking Part 3: Impact of Social Media on Youth', 'Give an extended analytical answer with balanced viewpoints and real examples.', 'PRACTICE', 'SPEAKING', NULL, 15, 20, 6.50, NULL, TRUE, 2, 'teacher@ielts.local'),
    -- Course 6
    ('e0000006-0000-0000-0000-000000000001', 'c0000006-0000-0000-0000-000000000006', '1e500006-0000-0000-0000-000000000001', 'Reading Mastery: Deep-Sea Hydrothermal Ecosystems', 'Đọc bài học thuật chuyên sâu và hoàn thành 4 câu hỏi TFNG, Multiple Choice & Short Answer.', 'QUIZ', 'READING', NULL, 20, 20, 3.00, NULL, TRUE, 1, 'teacher2@ielts.local'),
    -- Course 7
    ('e0000007-0000-0000-0000-000000000001', 'c0000007-0000-0000-0000-000000000007', '1e500007-0000-0000-0000-000000000001', 'Listening Section 3: Architecture Research Project', 'Nghe thảo luận giữa hai sinh viên kiến trúc và trả lời câu hỏi trắc nghiệm & điền từ.', 'PRACTICE', 'LISTENING', 'https://cdn.ielts-lms.local/audio/architecture-s3.mp3', 20, 20, 2.00, NULL, TRUE, 1, 'teacher2@ielts.local'),
    -- Course 8
    ('e0000008-0000-0000-0000-000000000001', 'c0000008-0000-0000-0000-000000000008', '1e500008-0000-0000-0000-000000000003', 'Intensive Writing Task 2: Public Transport Subsidies', 'Write at least 250 words evaluating whether governments should make public transit completely free.', 'PRACTICE', 'WRITING', NULL, 40, 20, 7.50, NULL, TRUE, 3, 'teacher@ielts.local'),
    ('e0000008-0000-0000-0000-000000000002', 'c0000008-0000-0000-0000-000000000008', NULL, 'Final Exam: IELTS Intensive 7.5+ Reading Assessment', 'Complete this timed Academic Passage 3 assessment to unlock your Intensive completion badge.', 'FINAL_EXAM', 'READING', NULL, 30, 5, 7.50, CURRENT_TIMESTAMP + INTERVAL '45 days', TRUE, 4, 'teacher@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- 5. question_groups
INSERT INTO question_groups (id, exercise_id, group_title, group_instruction, passage_reference, image_url, question_type, ordering, created_by)
VALUES
    ('99000003-0000-0000-0000-000000000001', 'e0000003-0000-0000-0000-000000000001', 'Passage: Community Cycling Lanes', 'Đọc đoạn văn sau và chọn đáp án chính xác.', 'Over the past five years, the city of Aarhus expanded its protected cycling network by 45 kilometres. Municipal surveys indicate that weekday bicycle commuting rose by 32 percent, while minor traffic accidents along renovated corridors dropped sharply. Local shopkeepers initially worried about fewer roadside parking spaces, yet foot traffic actually grew by 14 percent within twelve months.', NULL, 'TRUE_FALSE_NOT_GIVEN', 1, 'teacher2@ielts.local'),
    ('99000006-0000-0000-0000-000000000001', 'e0000006-0000-0000-0000-000000000001', 'Passage: Deep-Sea Hydrothermal Ecosystems', 'Answer questions 1-4 based on the academic passage.', 'Until 1977, biologists assumed that virtually all complex food webs on Earth depended ultimately on sunlight and photosynthesis. That consensus shattered when the submersible Alvin discovered thriving colonies of giant tube worms and blind shrimp clustered around hydrothermal vents 2,500 metres beneath the Pacific Ocean. Instead of solar energy, specialized bacteria convert hydrogen sulphide pouring from superheated volcanic vents into organic nutrients through chemosynthesis. Astrobiologists now view these dark-ocean oases as compelling analogues for potential microbial life beneath the icy crusts of Jupiter’s moon Europa.', NULL, 'TRUE_FALSE_NOT_GIVEN', 1, 'teacher2@ielts.local'),
    ('99000007-0000-0000-0000-000000000001', 'e0000007-0000-0000-0000-000000000001', 'Section 3: Sustainable Timber Buildings', 'Choose the correct option or write ONE WORD.', NULL, NULL, 'MULTIPLE_CHOICE', 1, 'teacher2@ielts.local'),
    ('99000008-0000-0000-0000-000000000001', 'e0000008-0000-0000-0000-000000000002', 'Passage 3: Cognitive Offloading in the Digital Age', 'Answer questions 1-3 carefully.', 'Cognitive offloading refers to using external tools—such as calendars, GPS navigation, or search engines—to reduce mental effort. Controlled laboratory experiments demonstrate that when participants expect information to remain easily retrievable online, they remember where to locate the file more accurately than the underlying facts themselves, a phenomenon termed the Google Effect. Nevertheless, neuroscientists caution against equating offloading with declining intelligence: freeing working memory allows experts to tackle higher-order synthesis and creative problem solving.', NULL, 'TRUE_FALSE_NOT_GIVEN', 1, 'teacher@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- 6. questions
INSERT INTO questions (id, exercise_id, question_group_id, question_text, question_type, image_url, audio_url, explanation, points, ordering, created_by)
VALUES
    -- Course 3 Reading
    ('a0000003-0000-0000-0000-000000000001', 'e0000003-0000-0000-0000-000000000001', '99000003-0000-0000-0000-000000000001', 'Weekday bicycle commuting in Aarhus increased after protected lanes were expanded.', 'TRUE_FALSE_NOT_GIVEN', NULL, NULL, 'Surveys indicate weekday bicycle commuting rose by 32 percent.', 1.00, 1, 'teacher2@ielts.local'),
    ('a0000003-0000-0000-0000-000000000002', 'e0000003-0000-0000-0000-000000000001', '99000003-0000-0000-0000-000000000001', 'What happened to local shops after roadside parking was reduced?', 'MULTIPLE_CHOICE', NULL, NULL, 'Foot traffic actually grew by 14 percent within twelve months.', 1.00, 2, 'teacher2@ielts.local'),
    ('a0000003-0000-0000-0000-000000000003', 'e0000003-0000-0000-0000-000000000001', '99000003-0000-0000-0000-000000000001', 'How many kilometres of protected cycling lanes were added? (Write a number)', 'FILL_IN_BLANK', NULL, NULL, 'The passage specifies 45 kilometres.', 1.00, 3, 'teacher2@ielts.local'),
    -- Course 3 Speaking
    ('a0000003-0000-0000-0000-000000000004', 'e0000003-0000-0000-0000-000000000002', NULL, 'Tell me about your typical study routine and what you enjoy doing to relax on weekends.', 'SPEAKING', NULL, NULL, 'Use present simple naturally and give 2-3 specific examples.', 9.00, 1, 'teacher2@ielts.local'),
    -- Course 4 Writing Task 1 & Task 2
    ('a0000004-0000-0000-0000-000000000001', 'e0000004-0000-0000-0000-000000000001', NULL, 'The chart compares the percentage of electricity generated from solar, wind, and hydro power in four countries between 2010 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.', 'ESSAY', NULL, NULL, 'Include an overview highlighting overall growth in solar/wind and key contrasts across countries.', 9.00, 1, 'teacher@ielts.local'),
    ('a0000004-0000-0000-0000-000000000002', 'e0000004-0000-0000-0000-000000000002', NULL, 'Some educators argue that AI-powered tutoring platforms will eventually replace human classroom teachers. To what extent do you agree or disagree?', 'ESSAY', NULL, NULL, 'State a clear position in the introduction and develop balanced, well-supported paragraphs.', 9.00, 1, 'teacher@ielts.local'),
    -- Course 5 Speaking Part 2 & Part 3
    ('a0000005-0000-0000-0000-000000000001', 'e0000005-0000-0000-0000-000000000001', NULL, 'Describe a piece of technology or app that you find extremely useful in your daily life. You should say: what it is, when you started using it, how it helps you, and explain why you would recommend it to others.', 'SPEAKING', NULL, NULL, 'Structure your 2-minute talk smoothly covering all four cue card prompts.', 9.00, 1, 'teacher@ielts.local'),
    ('a0000005-0000-0000-0000-000000000002', 'e0000005-0000-0000-0000-000000000002', NULL, 'In what ways has social media changed how young people form friendships and consume news compared to previous generations?', 'SPEAKING', NULL, NULL, 'Use contrasting discourse markers (whereas, on the flip side) and topic-specific collocations.', 9.00, 1, 'teacher@ielts.local'),
    -- Course 6 Reading Mastery
    ('a0000006-0000-0000-0000-000000000001', 'e0000006-0000-0000-0000-000000000001', '99000006-0000-0000-0000-000000000001', 'Before 1977, scientists already knew hydrothermal vents supported giant tube worms.', 'TRUE_FALSE_NOT_GIVEN', NULL, NULL, 'FALSE — biologists assumed all complex food webs depended on sunlight until Alvin made the discovery in 1977.', 1.00, 1, 'teacher2@ielts.local'),
    ('a0000006-0000-0000-0000-000000000002', 'e0000006-0000-0000-0000-000000000001', '99000006-0000-0000-0000-000000000001', 'How do bacteria near hydrothermal vents produce organic nutrients?', 'MULTIPLE_CHOICE', NULL, NULL, 'They convert hydrogen sulphide into organic nutrients through chemosynthesis.', 1.00, 2, 'teacher2@ielts.local'),
    ('a0000006-0000-0000-0000-000000000003', 'e0000006-0000-0000-0000-000000000001', '99000006-0000-0000-0000-000000000001', 'Which moon of Jupiter do astrobiologists compare to deep-sea vent habitats? (Write ONE WORD)', 'SHORT_ANSWER', NULL, NULL, 'The passage specifically names Europa.', 1.00, 3, 'teacher2@ielts.local'),
    ('a0000006-0000-0000-0000-000000000004', 'e0000006-0000-0000-0000-000000000001', '99000006-0000-0000-0000-000000000001', 'The submersible Alvin was funded primarily by private European energy companies.', 'TRUE_FALSE_NOT_GIVEN', NULL, NULL, 'NOT GIVEN — funding sources for Alvin are never mentioned.', 1.00, 4, 'teacher2@ielts.local'),
    -- Course 7 Listening Section 3
    ('a0000007-0000-0000-0000-000000000001', 'e0000007-0000-0000-0000-000000000001', '99000007-0000-0000-0000-000000000001', 'Why did the two students decide to focus on cross-laminated timber instead of concrete?', 'MULTIPLE_CHOICE', NULL, NULL, 'Cross-laminated timber has a much lower carbon footprint and faster on-site assembly.', 1.00, 1, 'teacher2@ielts.local'),
    ('a0000007-0000-0000-0000-000000000002', 'e0000007-0000-0000-0000-000000000001', '99000007-0000-0000-0000-000000000001', 'Which European country is cited as having the tallest wooden tower in their case study?', 'FILL_IN_BLANK', NULL, NULL, 'Accepted answer: Norway.', 1.00, 2, 'teacher2@ielts.local'),
    -- Course 8 Intensive Writing & Final Exam Reading
    ('a0000008-0000-0000-0000-000000000001', 'e0000008-0000-0000-0000-000000000001', NULL, 'Making public transport completely free of charge is the most effective way to reduce urban air pollution and traffic congestion. Do the advantages of this policy outweigh the disadvantages?', 'ESSAY', NULL, NULL, 'Evaluate fiscal sustainability, service quality, and environmental impact with Band 7.5+ precision.', 9.00, 1, 'teacher@ielts.local'),
    ('a0000008-0000-0000-0000-000000000002', 'e0000008-0000-0000-0000-000000000002', '99000008-0000-0000-0000-000000000001', 'The Google Effect shows people tend to remember where to find online information rather than the details themselves.', 'TRUE_FALSE_NOT_GIVEN', NULL, NULL, 'TRUE — stated explicitly in the second sentence.', 1.00, 1, 'teacher@ielts.local'),
    ('a0000008-0000-0000-0000-000000000003', 'e0000008-0000-0000-0000-000000000002', '99000008-0000-0000-0000-000000000001', 'According to neuroscientists, what benefit does cognitive offloading provide for experts?', 'MULTIPLE_CHOICE', NULL, NULL, 'Freeing working memory allows higher-order synthesis and creative problem solving.', 1.00, 2, 'teacher@ielts.local'),
    ('a0000008-0000-0000-0000-000000000004', 'e0000008-0000-0000-0000-000000000002', '99000008-0000-0000-0000-000000000001', 'Neuroscientists agree that GPS usage permanently reduces human IQ across all age groups.', 'TRUE_FALSE_NOT_GIVEN', NULL, NULL, 'FALSE — neuroscientists explicitly caution against equating offloading with declining intelligence.', 1.00, 3, 'teacher@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- 7. question_options
INSERT INTO question_options (id, question_id, option_text, is_correct, point, explanation, ordering, created_by)
VALUES
    -- c3 q1
    ('b0000003-0000-0000-0000-000000000001', 'a0000003-0000-0000-0000-000000000001', 'TRUE', TRUE, 1.00, 'Weekday cycling rose by 32%.', 1, 'teacher2@ielts.local'),
    ('b0000003-0000-0000-0000-000000000002', 'a0000003-0000-0000-0000-000000000001', 'FALSE', FALSE, 0.00, NULL, 2, 'teacher2@ielts.local'),
    ('b0000003-0000-0000-0000-000000000003', 'a0000003-0000-0000-0000-000000000001', 'NOT GIVEN', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- c3 q2
    ('b0000003-0000-0000-0000-000000000004', 'a0000003-0000-0000-0000-000000000002', 'Half of the shops closed permanently', FALSE, 0.00, NULL, 1, 'teacher2@ielts.local'),
    ('b0000003-0000-0000-0000-000000000005', 'a0000003-0000-0000-0000-000000000002', 'Foot traffic increased by 14 percent within a year', TRUE, 1.00, 'Explicitly stated in the final sentence.', 2, 'teacher2@ielts.local'),
    ('b0000003-0000-0000-0000-000000000006', 'a0000003-0000-0000-0000-000000000002', 'Shop rents doubled immediately', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- c3 q3
    ('b0000003-0000-0000-0000-000000000007', 'a0000003-0000-0000-0000-000000000003', '45', TRUE, 1.00, 'Numeric form.', 1, 'teacher2@ielts.local'),
    ('b0000003-0000-0000-0000-000000000008', 'a0000003-0000-0000-0000-000000000003', 'forty-five', TRUE, 1.00, 'Word form.', 2, 'teacher2@ielts.local'),
    -- c6 q1
    ('b0000006-0000-0000-0000-000000000001', 'a0000006-0000-0000-0000-000000000001', 'TRUE', FALSE, 0.00, NULL, 1, 'teacher2@ielts.local'),
    ('b0000006-0000-0000-0000-000000000002', 'a0000006-0000-0000-0000-000000000001', 'FALSE', TRUE, 1.00, 'Before 1977 they assumed food webs required sunlight.', 2, 'teacher2@ielts.local'),
    ('b0000006-0000-0000-0000-000000000003', 'a0000006-0000-0000-0000-000000000001', 'NOT GIVEN', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- c6 q2
    ('b0000006-0000-0000-0000-000000000004', 'a0000006-0000-0000-0000-000000000002', 'By absorbing filtered sunlight from surface waters', FALSE, 0.00, NULL, 1, 'teacher2@ielts.local'),
    ('b0000006-0000-0000-0000-000000000005', 'a0000006-0000-0000-0000-000000000002', 'By converting hydrogen sulphide through chemosynthesis', TRUE, 1.00, 'Stated in sentence three.', 2, 'teacher2@ielts.local'),
    ('b0000006-0000-0000-0000-000000000006', 'a0000006-0000-0000-0000-000000000002', 'By consuming ice crystals from ocean trenches', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- c6 q3
    ('b0000006-0000-0000-0000-000000000007', 'a0000006-0000-0000-0000-000000000003', 'Europa', TRUE, 1.00, 'Jupiter moon named in the passage.', 1, 'teacher2@ielts.local'),
    -- c6 q4
    ('b0000006-0000-0000-0000-000000000008', 'a0000006-0000-0000-0000-000000000004', 'TRUE', FALSE, 0.00, NULL, 1, 'teacher2@ielts.local'),
    ('b0000006-0000-0000-0000-000000000009', 'a0000006-0000-0000-0000-000000000004', 'FALSE', FALSE, 0.00, NULL, 2, 'teacher2@ielts.local'),
    ('b0000006-0000-0000-0000-000000000010', 'a0000006-0000-0000-0000-000000000004', 'NOT GIVEN', TRUE, 1.00, 'Funding for Alvin is not mentioned.', 3, 'teacher2@ielts.local'),
    -- c7 q1
    ('b0000007-0000-0000-0000-000000000001', 'a0000007-0000-0000-0000-000000000001', 'Lower carbon footprint and faster assembly', TRUE, 1.00, 'Key reason agreed by both students.', 1, 'teacher2@ielts.local'),
    ('b0000007-0000-0000-0000-000000000002', 'a0000007-0000-0000-0000-000000000001', 'Concrete is banned in university design competitions', FALSE, 0.00, NULL, 2, 'teacher2@ielts.local'),
    ('b0000007-0000-0000-0000-000000000003', 'a0000007-0000-0000-0000-000000000001', 'Timber requires zero fire-safety testing', FALSE, 0.00, NULL, 3, 'teacher2@ielts.local'),
    -- c7 q2
    ('b0000007-0000-0000-0000-000000000004', 'a0000007-0000-0000-0000-000000000002', 'Norway', TRUE, 1.00, 'Mjostarnet tower in Norway.', 1, 'teacher2@ielts.local'),
    -- c8 q2
    ('b0000008-0000-0000-0000-000000000001', 'a0000008-0000-0000-0000-000000000002', 'TRUE', TRUE, 1.00, 'Directly described as the Google Effect.', 1, 'teacher@ielts.local'),
    ('b0000008-0000-0000-0000-000000000002', 'a0000008-0000-0000-0000-000000000002', 'FALSE', FALSE, 0.00, NULL, 2, 'teacher@ielts.local'),
    ('b0000008-0000-0000-0000-000000000003', 'a0000008-0000-0000-0000-000000000002', 'NOT GIVEN', FALSE, 0.00, NULL, 3, 'teacher@ielts.local'),
    -- c8 q3
    ('b0000008-0000-0000-0000-000000000004', 'a0000008-0000-0000-0000-000000000003', 'It eliminates the need for formal education', FALSE, 0.00, NULL, 1, 'teacher@ielts.local'),
    ('b0000008-0000-0000-0000-000000000005', 'a0000008-0000-0000-0000-000000000003', 'It frees working memory for synthesis and creative problem solving', TRUE, 1.00, 'Explicitly stated in the final sentence.', 2, 'teacher@ielts.local'),
    ('b0000008-0000-0000-0000-000000000006', 'a0000008-0000-0000-0000-000000000003', 'It guarantees perfect recall of historical dates', FALSE, 0.00, NULL, 3, 'teacher@ielts.local'),
    -- c8 q4
    ('b0000008-0000-0000-0000-000000000007', 'a0000008-0000-0000-0000-000000000004', 'TRUE', FALSE, 0.00, NULL, 1, 'teacher@ielts.local'),
    ('b0000008-0000-0000-0000-000000000008', 'a0000008-0000-0000-0000-000000000004', 'FALSE', TRUE, 1.00, 'Neuroscientists caution against equating offloading with declining intelligence.', 2, 'teacher@ielts.local'),
    ('b0000008-0000-0000-0000-000000000009', 'a0000008-0000-0000-0000-000000000004', 'NOT GIVEN', FALSE, 0.00, NULL, 3, 'teacher@ielts.local')
ON CONFLICT (id) DO NOTHING;
