-- Comprehensive dev seed data covering all 15 IELTS LMS tables
-- Default password for all seeded users: "password"

-- 1. users (additional teacher and student alongside V9001 and V9002)
INSERT INTO users (id, email, password_hash, full_name, avatar_url, role, is_active, created_by)
VALUES
    ('11111111-1111-1111-1111-111111111112', 'teacher2@ielts.local', '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'Ms. Lan Nguyen', 'https://cdn.ielts-lms.local/avatars/teacher2.png', 'TEACHER', TRUE, 'SYSTEM'),
    ('22222222-2222-2222-2222-222222222223', 'student2@ielts.local', '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'Minh Tran', 'https://cdn.ielts-lms.local/avatars/student2.png', 'STUDENT', TRUE, 'SYSTEM')
ON CONFLICT (id) DO NOTHING;

-- 2. courses
INSERT INTO courses (id, teacher_id, title, description, difficulty_level, estimated_duration, pass_threshold, is_active, published_at, created_by)
VALUES
    ('c0000001-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'IELTS Foundation 5.5 - 6.5', 'Comprehensive 4-skill IELTS preparation course covering Listening, Reading, Writing, and Speaking with AI feedback.', 'INTERMEDIATE', 240, 6.00, TRUE, CURRENT_TIMESTAMP - INTERVAL '14 days', 'teacher@ielts.local'),
    ('c0000002-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111112', 'IELTS Listening & Reading Intensive', 'Focused practice drills and timed tests for Academic Listening and Reading.', 'BEGINNER', 180, 60.00, TRUE, CURRENT_TIMESTAMP - INTERVAL '7 days', 'teacher2@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- 3. enrollments
INSERT INTO enrollments (id, user_id, course_id, progress_percentage, final_exam_score, is_passed, enrollment_date, completion_date, created_by)
VALUES
    ('e1000001-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', 'c0000001-0000-0000-0000-000000000001', 100.00, 7.00, TRUE, CURRENT_TIMESTAMP - INTERVAL '10 days', CURRENT_TIMESTAMP - INTERVAL '1 day', 'student@ielts.local'),
    ('e1000001-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222222', 'c0000002-0000-0000-0000-000000000002', 50.00, NULL, FALSE, CURRENT_TIMESTAMP - INTERVAL '5 days', NULL, 'student@ielts.local'),
    ('e1000001-0000-0000-0000-000000000003', '22222222-2222-2222-2222-222222222223', 'c0000001-0000-0000-0000-000000000001', 100.00, NULL, FALSE, CURRENT_TIMESTAMP - INTERVAL '6 days', NULL, 'student2@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- 4. sections
INSERT INTO sections (id, course_id, skill_type, title, description, ordering, created_by)
VALUES
    ('5ec00001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 'LISTENING', 'Section 1: Listening Strategies', 'Form completion and multiple choice techniques for IELTS Listening.', 1, 'teacher@ielts.local'),
    ('5ec00001-0000-0000-0000-000000000002', 'c0000001-0000-0000-0000-000000000001', 'READING', 'Section 2: Academic Reading Skills', 'Skimming, scanning, True/False/Not Given, and multiple select.', 2, 'teacher@ielts.local'),
    ('5ec00001-0000-0000-0000-000000000003', 'c0000001-0000-0000-0000-000000000001', 'WRITING', 'Section 3: Writing Task 2', 'Structuring opinion and discussion essays for Band 6.5+.', 3, 'teacher@ielts.local'),
    ('5ec00001-0000-0000-0000-000000000004', 'c0000001-0000-0000-0000-000000000001', 'SPEAKING', 'Section 4: Speaking Part 1 & 2', 'Fluency, coherence, and lexical resource in everyday topics.', 4, 'teacher@ielts.local'),
    ('5ec00001-0000-0000-0000-000000000005', 'c0000002-0000-0000-0000-000000000002', 'LISTENING', 'Module 1: Everyday Conversations', 'Listening for specific numbers, dates, and locations.', 1, 'teacher2@ielts.local'),
    ('5ec00001-0000-0000-0000-000000000006', 'c0000002-0000-0000-0000-000000000002', 'READING', 'Module 2: Passage Comprehension', 'Identifying main ideas and matching headings.', 2, 'teacher2@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- 5. lessons
INSERT INTO lessons (id, section_id, title, lesson_type, video_url, video_duration, document_url, ordering, created_by)
VALUES
    ('1e500001-0000-0000-0000-000000000001', '5ec00001-0000-0000-0000-000000000001', 'Lesson 1: Predicting Answers in Listening', 'VIDEO', 'https://cdn.ielts-lms.local/videos/listening-predict.mp4', 900, NULL, 1, 'teacher@ielts.local'),
    ('1e500001-0000-0000-0000-000000000002', '5ec00001-0000-0000-0000-000000000002', 'Lesson 2: True / False / Not Given Mastery', 'DOCUMENT', NULL, NULL, 'https://cdn.ielts-lms.local/docs/reading-tfng.pdf', 1, 'teacher@ielts.local'),
    ('1e500001-0000-0000-0000-000000000003', '5ec00001-0000-0000-0000-000000000003', 'Lesson 3: Task 2 Essay Blueprint', 'MIXED', 'https://cdn.ielts-lms.local/videos/writing-task2.mp4', 1200, 'https://cdn.ielts-lms.local/docs/writing-task2.pdf', 1, 'teacher@ielts.local'),
    ('1e500001-0000-0000-0000-000000000004', '5ec00001-0000-0000-0000-000000000004', 'Lesson 4: Extending Speaking Answers', 'VIDEO', 'https://cdn.ielts-lms.local/videos/speaking-part1.mp4', 780, NULL, 1, 'teacher@ielts.local'),
    ('1e500001-0000-0000-0000-000000000005', '5ec00001-0000-0000-0000-000000000005', 'Lesson 1: Distractors in Dialogue', 'VIDEO', 'https://cdn.ielts-lms.local/videos/listening-distractors.mp4', 650, NULL, 1, 'teacher2@ielts.local'),
    ('1e500001-0000-0000-0000-000000000006', '5ec00001-0000-0000-0000-000000000006', 'Lesson 2: Matching Headings Guide', 'DOCUMENT', NULL, NULL, 'https://cdn.ielts-lms.local/docs/matching-headings.pdf', 1, 'teacher2@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- 6. lesson_progress
INSERT INTO lesson_progress (id, user_id, lesson_id, status, watched_seconds, last_position_seconds, completed_at, created_by)
VALUES
    ('1b000001-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', '1e500001-0000-0000-0000-000000000001', 'COMPLETED', 900, 900, CURRENT_TIMESTAMP - INTERVAL '8 days', 'student@ielts.local'),
    ('1b000001-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222222', '1e500001-0000-0000-0000-000000000002', 'COMPLETED', 0, 0, CURRENT_TIMESTAMP - INTERVAL '7 days', 'student@ielts.local'),
    ('1b000001-0000-0000-0000-000000000003', '22222222-2222-2222-2222-222222222222', '1e500001-0000-0000-0000-000000000003', 'COMPLETED', 1200, 1200, CURRENT_TIMESTAMP - INTERVAL '6 days', 'student@ielts.local'),
    ('1b000001-0000-0000-0000-000000000004', '22222222-2222-2222-2222-222222222222', '1e500001-0000-0000-0000-000000000004', 'COMPLETED', 780, 780, CURRENT_TIMESTAMP - INTERVAL '4 days', 'student@ielts.local'),
    ('1b000001-0000-0000-0000-000000000005', '22222222-2222-2222-2222-222222222222', '1e500001-0000-0000-0000-000000000005', 'COMPLETED', 650, 650, CURRENT_TIMESTAMP - INTERVAL '3 days', 'student@ielts.local'),
    ('1b000001-0000-0000-0000-000000000006', '22222222-2222-2222-2222-222222222222', '1e500001-0000-0000-0000-000000000006', 'IN_PROGRESS', 120, 120, NULL, 'student@ielts.local'),
    ('1b000001-0000-0000-0000-000000000007', '22222222-2222-2222-2222-222222222223', '1e500001-0000-0000-0000-000000000001', 'COMPLETED', 900, 900, CURRENT_TIMESTAMP - INTERVAL '5 days', 'student2@ielts.local'),
    ('1b000001-0000-0000-0000-000000000008', '22222222-2222-2222-2222-222222222223', '1e500001-0000-0000-0000-000000000002', 'COMPLETED', 0, 0, CURRENT_TIMESTAMP - INTERVAL '4 days', 'student2@ielts.local'),
    ('1b000001-0000-0000-0000-000000000009', '22222222-2222-2222-2222-222222222223', '1e500001-0000-0000-0000-000000000003', 'COMPLETED', 1200, 1200, CURRENT_TIMESTAMP - INTERVAL '3 days', 'student2@ielts.local'),
    ('1b000001-0000-0000-0000-000000000010', '22222222-2222-2222-2222-222222222223', '1e500001-0000-0000-0000-000000000004', 'COMPLETED', 780, 780, CURRENT_TIMESTAMP - INTERVAL '2 days', 'student2@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- 7. exercises
INSERT INTO exercises (id, course_id, lesson_id, title, instruction, exercise_type, skill_type, audio_url, time_limit, max_attempts, passing_score, due_date, is_mandatory, ordering, created_by)
VALUES
    ('e0000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', '1e500001-0000-0000-0000-000000000001', 'Listening Practice 1: University Library Tour', 'Listen to the audio recording and answer questions 1-2.', 'PRACTICE', 'LISTENING', 'https://cdn.ielts-lms.local/audio/library-tour.mp3', 15, 5, 1.00, NULL, TRUE, 1, 'teacher@ielts.local'),
    ('e0000001-0000-0000-0000-000000000002', 'c0000001-0000-0000-0000-000000000001', '1e500001-0000-0000-0000-000000000002', 'Reading Quiz 1: Urban Vertical Farming', 'Read the passage carefully and answer questions 1-2.', 'QUIZ', 'READING', NULL, 20, 3, 2.00, NULL, TRUE, 1, 'teacher@ielts.local'),
    ('e0000001-0000-0000-0000-000000000003', 'c0000001-0000-0000-0000-000000000001', '1e500001-0000-0000-0000-000000000003', 'Writing Task 2: Remote Work vs Office Work', 'Write at least 250 words discussing both views and giving your opinion.', 'PRACTICE', 'WRITING', NULL, 40, 5, 6.00, NULL, TRUE, 1, 'teacher@ielts.local'),
    ('e0000001-0000-0000-0000-000000000004', 'c0000001-0000-0000-0000-000000000001', '1e500001-0000-0000-0000-000000000004', 'Speaking Practice: Hometown & Daily Routine', 'Record a 1-2 minute spoken response to the cue card.', 'PRACTICE', 'SPEAKING', NULL, 15, 5, 6.00, NULL, FALSE, 1, 'teacher@ielts.local'),
    ('e0000001-0000-0000-0000-000000000005', 'c0000001-0000-0000-0000-000000000001', NULL, 'Final Exam: IELTS Foundation Reading Assessment', 'Complete all questions within 45 minutes. Minimum passing band is 6.0.', 'FINAL_EXAM', 'READING', NULL, 45, 3, 6.00, CURRENT_TIMESTAMP + INTERVAL '30 days', TRUE, 1, 'teacher@ielts.local'),
    ('e0000001-0000-0000-0000-000000000006', 'c0000002-0000-0000-0000-000000000002', NULL, 'Final Exam: Listening Intensive Assessment', 'Listen to the full dialogue and answer all questions within 30 minutes.', 'FINAL_EXAM', 'LISTENING', 'https://cdn.ielts-lms.local/audio/intensive-final.mp3', 30, 2, 60.00, CURRENT_TIMESTAMP + INTERVAL '30 days', TRUE, 1, 'teacher2@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- 8. question_groups
INSERT INTO question_groups (id, exercise_id, group_title, group_instruction, passage_reference, image_url, question_type, ordering, created_by)
VALUES
    ('99000001-0000-0000-0000-000000000001', 'e0000001-0000-0000-0000-000000000001', 'Part 1: Library Registration', 'Choose the correct letter or write ONE WORD AND/OR A NUMBER.', NULL, NULL, 'MULTIPLE_CHOICE', 1, 'teacher@ielts.local'),
    ('99000001-0000-0000-0000-000000000002', 'e0000001-0000-0000-0000-000000000002', 'Passage: Urban Vertical Farming', 'Read the text about vertical farming in modern cities.', 'Vertical farming grows crops in vertically stacked layers indoors using controlled-environment agriculture. Studies in Singapore show water consumption can drop by up to 90 percent compared with open-field farming, while LED lighting enables year-round harvests independent of weather.', NULL, 'TRUE_FALSE_NOT_GIVEN', 1, 'teacher@ielts.local'),
    ('99000001-0000-0000-0000-000000000003', 'e0000001-0000-0000-0000-000000000005', 'Final Reading Passage: History of Timekeeping', 'Answer questions 1-3 based on the passage below.', 'Early civilisations relied on sundials and water clocks before mechanical escapements emerged in medieval Europe during the thirteenth century. By the 19th century, railway expansion demanded standardised time zones across continents, leading to Greenwich Mean Time adoption.', NULL, 'TRUE_FALSE_NOT_GIVEN', 1, 'teacher@ielts.local'),
    ('99000001-0000-0000-0000-000000000004', 'e0000001-0000-0000-0000-000000000006', 'Section 1: Campus Accommodation', 'Choose the correct answers from the recording.', NULL, NULL, 'MULTIPLE_CHOICE', 1, 'teacher2@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- 9. questions (covering MULTIPLE_CHOICE, FILL_IN_BLANK, TRUE_FALSE_NOT_GIVEN, MULTIPLE_SELECT, ESSAY, SPEAKING, SHORT_ANSWER, MATCHING)
INSERT INTO questions (id, exercise_id, question_group_id, question_text, question_type, image_url, audio_url, explanation, points, ordering, created_by)
VALUES
    ('a0000001-0000-0000-0000-000000000001', 'e0000001-0000-0000-0000-000000000001', '99000001-0000-0000-0000-000000000001', 'Which floor houses the quiet study zone?', 'MULTIPLE_CHOICE', NULL, NULL, 'The librarian explicitly states the quiet zone was moved to the third floor.', 1.00, 1, 'teacher@ielts.local'),
    ('a0000001-0000-0000-0000-000000000002', 'e0000001-0000-0000-0000-000000000001', '99000001-0000-0000-0000-000000000001', 'Maximum number of books a student can borrow at once:', 'FILL_IN_BLANK', NULL, NULL, 'Students may borrow up to twelve books for two weeks.', 1.00, 2, 'teacher@ielts.local'),
    ('a0000001-0000-0000-0000-000000000003', 'e0000001-0000-0000-0000-000000000002', '99000001-0000-0000-0000-000000000002', 'Vertical farming uses less water than conventional open-field agriculture.', 'TRUE_FALSE_NOT_GIVEN', NULL, NULL, 'The passage reports water consumption can drop by up to 90 percent.', 1.00, 1, 'teacher@ielts.local'),
    ('a0000001-0000-0000-0000-000000000004', 'e0000001-0000-0000-0000-000000000002', '99000001-0000-0000-0000-000000000002', 'Which TWO advantages of indoor vertical farming are mentioned in the passage?', 'MULTIPLE_SELECT', NULL, NULL, 'Water efficiency and year-round harvests independent of weather are both stated.', 2.00, 2, 'teacher@ielts.local'),
    ('a0000001-0000-0000-0000-000000000005', 'e0000001-0000-0000-0000-000000000003', NULL, 'Some people believe working remotely increases productivity, while others argue office collaboration is essential. Discuss both views and give your own opinion.', 'ESSAY', NULL, NULL, 'Address both perspectives evenly and state a clear thesis throughout.', 9.00, 1, 'teacher@ielts.local'),
    ('a0000001-0000-0000-0000-000000000006', 'e0000001-0000-0000-0000-000000000004', NULL, 'Describe your hometown. What do people enjoy doing there in their free time?', 'SPEAKING', NULL, NULL, 'Speak naturally for 1-2 minutes using specific examples and varied vocabulary.', 9.00, 1, 'teacher@ielts.local'),
    ('a0000001-0000-0000-0000-000000000007', 'e0000001-0000-0000-0000-000000000005', '99000001-0000-0000-0000-000000000003', 'Mechanical escapements first appeared in Europe before the 19th century.', 'TRUE_FALSE_NOT_GIVEN', NULL, NULL, 'They emerged in medieval Europe during the thirteenth century.', 1.00, 1, 'teacher@ielts.local'),
    ('a0000001-0000-0000-0000-000000000008', 'e0000001-0000-0000-0000-000000000005', '99000001-0000-0000-0000-000000000003', 'What triggered the need for standardised continental time zones?', 'MULTIPLE_CHOICE', NULL, NULL, 'The passage explicitly attributes standardised time zones to railway expansion.', 1.00, 2, 'teacher@ielts.local'),
    ('a0000001-0000-0000-0000-000000000009', 'e0000001-0000-0000-0000-000000000005', '99000001-0000-0000-0000-000000000003', 'Which century saw railway expansion standardise time zones? (Write ONE WORD OR NUMBER)', 'SHORT_ANSWER', NULL, NULL, 'Accepted forms: 19th or nineteenth.', 1.00, 3, 'teacher@ielts.local'),
    ('a0000001-0000-0000-0000-000000000010', 'e0000001-0000-0000-0000-000000000006', '99000001-0000-0000-0000-000000000004', 'Which meal plan is included in the standard dormitory fee?', 'MULTIPLE_CHOICE', NULL, NULL, 'Breakfast is included; lunch and dinner are optional.', 1.00, 1, 'teacher2@ielts.local'),
    ('a0000001-0000-0000-0000-000000000011', 'e0000001-0000-0000-0000-000000000006', '99000001-0000-0000-0000-000000000004', 'Match Hall B with its primary facility:', 'MATCHING', NULL, NULL, 'Hall B contains the 24-hour computer lab.', 1.00, 2, 'teacher2@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- 10. question_options
INSERT INTO question_options (id, question_id, option_text, is_correct, point, explanation, ordering, created_by)
VALUES
    -- q1
    ('b0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000001', 'First floor', FALSE, 0.00, 'First floor is the reception desk.', 1, 'teacher@ielts.local'),
    ('b0000001-0000-0000-0000-000000000002', 'a0000001-0000-0000-0000-000000000001', 'Third floor', TRUE, 1.00, 'Correct: quiet study zone is on the third floor.', 2, 'teacher@ielts.local'),
    ('b0000001-0000-0000-0000-000000000003', 'a0000001-0000-0000-0000-000000000001', 'Basement', FALSE, 0.00, 'Basement holds archive journals.', 3, 'teacher@ielts.local'),
    -- q2 (FILL_IN_BLANK accepted spellings)
    ('b0000001-0000-0000-0000-000000000004', 'a0000001-0000-0000-0000-000000000002', '12', TRUE, 1.00, 'Numeric form', 1, 'teacher@ielts.local'),
    ('b0000001-0000-0000-0000-000000000005', 'a0000001-0000-0000-0000-000000000002', 'twelve', TRUE, 1.00, 'Word form', 2, 'teacher@ielts.local'),
    -- q3 (TRUE_FALSE_NOT_GIVEN)
    ('b0000001-0000-0000-0000-000000000006', 'a0000001-0000-0000-0000-000000000003', 'TRUE', TRUE, 1.00, 'Water use drops up to 90%.', 1, 'teacher@ielts.local'),
    ('b0000001-0000-0000-0000-000000000007', 'a0000001-0000-0000-0000-000000000003', 'FALSE', FALSE, 0.00, NULL, 2, 'teacher@ielts.local'),
    ('b0000001-0000-0000-0000-000000000008', 'a0000001-0000-0000-0000-000000000003', 'NOT GIVEN', FALSE, 0.00, NULL, 3, 'teacher@ielts.local'),
    -- q4 (MULTIPLE_SELECT)
    ('b0000001-0000-0000-0000-000000000009', 'a0000001-0000-0000-0000-000000000004', 'Significantly reduced water consumption', TRUE, 1.00, 'Mentioned in passage.', 1, 'teacher@ielts.local'),
    ('b0000001-0000-0000-0000-000000000010', 'a0000001-0000-0000-0000-000000000004', 'Year-round harvests independent of weather', TRUE, 1.00, 'Mentioned in passage.', 2, 'teacher@ielts.local'),
    ('b0000001-0000-0000-0000-000000000011', 'a0000001-0000-0000-0000-000000000004', 'Zero electricity requirements', FALSE, 0.00, 'LED lighting uses electricity.', 3, 'teacher@ielts.local'),
    -- q7 (TRUE_FALSE_NOT_GIVEN)
    ('b0000001-0000-0000-0000-000000000012', 'a0000001-0000-0000-0000-000000000007', 'TRUE', TRUE, 1.00, '13th century is before the 19th century.', 1, 'teacher@ielts.local'),
    ('b0000001-0000-0000-0000-000000000013', 'a0000001-0000-0000-0000-000000000007', 'FALSE', FALSE, 0.00, NULL, 2, 'teacher@ielts.local'),
    ('b0000001-0000-0000-0000-000000000014', 'a0000001-0000-0000-0000-000000000007', 'NOT GIVEN', FALSE, 0.00, NULL, 3, 'teacher@ielts.local'),
    -- q8 (MULTIPLE_CHOICE)
    ('b0000001-0000-0000-0000-000000000015', 'a0000001-0000-0000-0000-000000000008', 'Maritime navigation', FALSE, 0.00, NULL, 1, 'teacher@ielts.local'),
    ('b0000001-0000-0000-0000-000000000016', 'a0000001-0000-0000-0000-000000000008', 'Railway expansion', TRUE, 1.00, 'Railway schedules needed standardised times.', 2, 'teacher@ielts.local'),
    ('b0000001-0000-0000-0000-000000000017', 'a0000001-0000-0000-0000-000000000008', 'Agricultural festivals', FALSE, 0.00, NULL, 3, 'teacher@ielts.local'),
    -- q9 (SHORT_ANSWER accepted spellings)
    ('b0000001-0000-0000-0000-000000000018', 'a0000001-0000-0000-0000-000000000009', '19th', TRUE, 1.00, 'Numeric ordinal', 1, 'teacher@ielts.local'),
    ('b0000001-0000-0000-0000-000000000019', 'a0000001-0000-0000-0000-000000000009', 'nineteenth', TRUE, 1.00, 'Word form', 2, 'teacher@ielts.local'),
    -- q10 (MULTIPLE_CHOICE)
    ('b0000001-0000-0000-0000-000000000020', 'a0000001-0000-0000-0000-000000000010', 'Breakfast only', TRUE, 1.00, 'Included in standard fee.', 1, 'teacher2@ielts.local'),
    ('b0000001-0000-0000-0000-000000000021', 'a0000001-0000-0000-0000-000000000010', 'All three meals', FALSE, 0.00, NULL, 2, 'teacher2@ielts.local'),
    -- q11 (MATCHING)
    ('b0000001-0000-0000-0000-000000000022', 'a0000001-0000-0000-0000-000000000011', '24-hour computer lab', TRUE, 1.00, 'Located in Hall B.', 1, 'teacher2@ielts.local'),
    ('b0000001-0000-0000-0000-000000000023', 'a0000001-0000-0000-0000-000000000011', 'Indoor swimming pool', FALSE, 0.00, 'Located in Sports Complex.', 2, 'teacher2@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- 11. user_submissions
INSERT INTO user_submissions (id, user_id, exercise_id, attempt_number, score, max_score, ai_score, ai_feedback, grading_method, status, submitted_at, graded_at, created_by)
VALUES
    ('f1000001-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', 'e0000001-0000-0000-0000-000000000001', 1, 2.00, 2.00, NULL, NULL, 'AUTO', 'GRADED', CURRENT_TIMESTAMP - INTERVAL '8 days', CURRENT_TIMESTAMP - INTERVAL '8 days', 'student@ielts.local'),
    ('f1000001-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222222', 'e0000001-0000-0000-0000-000000000003', 1, 6.50, 9.00, 6.50, 'Bài viết triển khai đủ hai quan điểm rõ ràng, bố cục mạch lạc.', 'AI', 'GRADED', CURRENT_TIMESTAMP - INTERVAL '6 days', CURRENT_TIMESTAMP - INTERVAL '6 days', 'student@ielts.local'),
    ('f1000001-0000-0000-0000-000000000003', '22222222-2222-2222-2222-222222222222', 'e0000001-0000-0000-0000-000000000004', 1, 7.00, 9.00, 7.00, 'Phát âm tự nhiên, sử dụng từ vựng miêu tả địa điểm linh hoạt.', 'AI', 'GRADED', CURRENT_TIMESTAMP - INTERVAL '4 days', CURRENT_TIMESTAMP - INTERVAL '4 days', 'student@ielts.local'),
    ('f1000001-0000-0000-0000-000000000004', '22222222-2222-2222-2222-222222222222', 'e0000001-0000-0000-0000-000000000005', 1, 3.00, 3.00, NULL, NULL, 'AUTO', 'GRADED', CURRENT_TIMESTAMP - INTERVAL '1 day', CURRENT_TIMESTAMP - INTERVAL '1 day', 'student@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- 12. question_answers
INSERT INTO question_answers (id, submission_id, question_id, answer_text, selected_options, media_url, is_correct, points_earned, ai_points, ai_feedback, ai_evaluation_meta, created_by)
VALUES
    ('a1000001-0000-0000-0000-000000000001', 'f1000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000001', NULL, '["b0000001-0000-0000-0000-000000000002"]'::jsonb, NULL, TRUE, 1.00, NULL, NULL, NULL, 'student@ielts.local'),
    ('a1000001-0000-0000-0000-000000000002', 'f1000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000002', '12', NULL, NULL, TRUE, 1.00, NULL, NULL, NULL, 'student@ielts.local'),
    ('a1000001-0000-0000-0000-000000000003', 'f1000001-0000-0000-0000-000000000002', 'a0000001-0000-0000-0000-000000000005', 'In recent years, remote work has transformed how organisations operate across the globe. While some employees achieve higher focus at home, others depend on face-to-face office interaction to solve complex problems.', NULL, NULL, NULL, 6.50, 6.50, 'Bài viết triển khai đủ hai quan điểm rõ ràng, bố cục mạch lạc.', '{"overall_band":6.5,"criteria":[{"criterion_id":"CRIT_W_TR","band":6.5,"feedback":"Trả lời đúng trọng tâm đề bài."},{"criterion_id":"CRIT_W_CC","band":6.5,"feedback":"Liên kết đoạn văn hợp lý."},{"criterion_id":"CRIT_W_LR","band":6.5,"feedback":"Từ vựng học thuật phù hợp."},{"criterion_id":"CRIT_W_GRA","band":6.5,"feedback":"Cấu trúc câu đa dạng, ít lỗi."}],"word_count":265}'::jsonb, 'student@ielts.local'),
    ('a1000001-0000-0000-0000-000000000004', 'f1000001-0000-0000-0000-000000000003', 'a0000001-0000-0000-0000-000000000006', 'Well, in my hometown there are several quiet parks where local residents usually walk in the early morning and spend time relaxing with their families.', NULL, 'https://cdn.ielts-lms.local/submissions/speaking-sample-1.wav', NULL, 7.00, 7.00, 'Phát âm tự nhiên, sử dụng từ vựng miêu tả địa điểm linh hoạt.', '{"overall_band":7.0,"criteria":[{"criterion_id":"CRIT_S_FC","band":7.0,"feedback":"Nói trôi chảy, ít ngập ngừng."},{"criterion_id":"CRIT_S_LR","band":7.0,"feedback":"Dùng cụm từ tự nhiên."},{"criterion_id":"CRIT_S_GRA","band":6.5,"feedback":"Mệnh đề quan hệ chính xác."},{"criterion_id":"CRIT_S_P","band":7.0,"feedback":"Nhịp điệu rõ ràng."}],"duration_sec":18.5,"words_per_minute":115.0}'::jsonb, 'student@ielts.local'),
    ('a1000001-0000-0000-0000-000000000005', 'f1000001-0000-0000-0000-000000000004', 'a0000001-0000-0000-0000-000000000007', NULL, '["b0000001-0000-0000-0000-000000000012"]'::jsonb, NULL, TRUE, 1.00, NULL, NULL, NULL, 'student@ielts.local'),
    ('a1000001-0000-0000-0000-000000000006', 'f1000001-0000-0000-0000-000000000004', 'a0000001-0000-0000-0000-000000000008', NULL, '["b0000001-0000-0000-0000-000000000016"]'::jsonb, NULL, TRUE, 1.00, NULL, NULL, NULL, 'student@ielts.local'),
    ('a1000001-0000-0000-0000-000000000007', 'f1000001-0000-0000-0000-000000000004', 'a0000001-0000-0000-0000-000000000009', '19th', NULL, NULL, TRUE, 1.00, NULL, NULL, NULL, 'student@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- 13. final_exam_sessions
INSERT INTO final_exam_sessions (id, user_id, course_id, exercise_id, started_at, expires_at, submitted_at, submission_id, created_by)
VALUES
    ('fe500001-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', 'c0000001-0000-0000-0000-000000000001', 'e0000001-0000-0000-0000-000000000005', CURRENT_TIMESTAMP - INTERVAL '1 day' - INTERVAL '25 minutes', CURRENT_TIMESTAMP - INTERVAL '1 day' + INTERVAL '20 minutes', CURRENT_TIMESTAMP - INTERVAL '1 day', 'f1000001-0000-0000-0000-000000000004', 'student@ielts.local'),
    ('fe500001-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222223', 'c0000001-0000-0000-0000-000000000001', 'e0000001-0000-0000-0000-000000000005', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '45 minutes', NULL, NULL, 'student2@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- 14. study_sessions (with YOLO AI analytics & JSONB focus_timeline / detected_aspects)
INSERT INTO study_sessions (id, user_id, lesson_id, submission_id, started_at, ended_at, total_duration_sec, focused_duration_sec, focus_score, distraction_count, focus_timeline, e_face_score, sentiment_label, satisfaction_index, detected_aspects, created_by)
VALUES
    ('55000001-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', '1e500001-0000-0000-0000-000000000001', NULL, CURRENT_TIMESTAMP - INTERVAL '8 days' - INTERVAL '15 minutes', CURRENT_TIMESTAMP - INTERVAL '8 days', 900, 810, 90.00, 1, '[{"minute":0,"focus":0.95},{"minute":5,"focus":0.82},{"minute":10,"focus":0.93}]'::jsonb, 0.8732, 'POSITIVE', 0.9125, '[{"aspect":"Nội dung","sentiment":"POSITIVE","score":0.93},{"aspect":"Giải thích","sentiment":"NEUTRAL","score":0.61}]'::jsonb, 'student@ielts.local'),
    ('55000001-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222222', NULL, 'f1000001-0000-0000-0000-000000000004', CURRENT_TIMESTAMP - INTERVAL '1 day' - INTERVAL '25 minutes', CURRENT_TIMESTAMP - INTERVAL '1 day', 1500, 1380, 92.00, 2, '[{"minute":0,"focus":0.96},{"minute":10,"focus":0.89},{"minute":20,"focus":0.91}]'::jsonb, 0.8450, 'POSITIVE', 0.8800, '[{"aspect":"Độ khó đề thi","sentiment":"POSITIVE","score":0.88},{"aspect":"Giao diện làm bài","sentiment":"POSITIVE","score":0.90}]'::jsonb, 'student@ielts.local')
ON CONFLICT (id) DO NOTHING;

-- 15. attention_events (duration_seconds > 5 to avoid data bloat)
INSERT INTO attention_events (id, session_id, event_type, occurred_at, duration_seconds, confidence, snapshot_url, created_by)
VALUES
    ('ae000001-0000-0000-0000-000000000001', '55000001-0000-0000-0000-000000000001', 'LOOK_AWAY', CURRENT_TIMESTAMP - INTERVAL '8 days' - INTERVAL '9 minutes', 8, 0.9210, 'https://cdn.ielts-lms.local/snapshots/session1-event1.jpg', 'SYSTEM'),
    ('ae000001-0000-0000-0000-000000000002', '55000001-0000-0000-0000-000000000002', 'HEAD_TURN_LEFT', CURRENT_TIMESTAMP - INTERVAL '1 day' - INTERVAL '14 minutes', 7, 0.8840, 'https://cdn.ielts-lms.local/snapshots/session2-event1.jpg', 'SYSTEM'),
    ('ae000001-0000-0000-0000-000000000003', '55000001-0000-0000-0000-000000000002', 'FACE_ABSENT', CURRENT_TIMESTAMP - INTERVAL '1 day' - INTERVAL '6 minutes', 12, 0.9540, 'https://cdn.ielts-lms.local/snapshots/session2-event2.jpg', 'SYSTEM')
ON CONFLICT (id) DO NOTHING;
