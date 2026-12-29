-- V9012: Fix Course 1/2 lesson numbering, normalize Course 2 pass_threshold (60 -> 6.0 Band),
-- and enrich IELTS Speaking Cue Card prompt with authentic bullet points.

-- 1. Normalize lesson numbering so every section starts cleanly at Lesson 1 -> Lesson 2 -> Lesson 3
UPDATE lessons
SET title = 'Lesson 1: True / False / Not Given Mastery'
WHERE id = '1e500001-0000-0000-0000-000000000002';

UPDATE lessons
SET title = 'Lesson 1: Task 2 Essay Blueprint'
WHERE id = '1e500001-0000-0000-0000-000000000003';

UPDATE lessons
SET title = 'Lesson 1: Extending Speaking Answers'
WHERE id = '1e500001-0000-0000-0000-000000000004';

UPDATE lessons
SET title = 'Lesson 1: Matching Headings Guide'
WHERE id = '1e500001-0000-0000-0000-000000000006';

-- 2. Normalize Course 2 pass_threshold from 60.00 (%) to 6.00 (Band) & its Final Exam passing_score
UPDATE courses
SET pass_threshold = 6.00
WHERE id = 'c0000002-0000-0000-0000-000000000002'
  AND pass_threshold > 9.00;

UPDATE exercises
SET passing_score = 1.50
WHERE id = 'e0000001-0000-0000-0000-000000000006'
  AND passing_score > 9.00;

-- 3. Enrich Speaking Practice 1 with an authentic IELTS Part 2 Cue Card
UPDATE exercises
SET instruction = 'Nói liên tục 1–2 phút trả lời đầy đủ các gợi ý trong Cue Card bên dưới (giám khảo AI chấm theo 4 tiêu chí IELTS Speaking: FC, LR, GRA, Pronunciation).'
WHERE id = 'e0000001-0000-0000-0000-000000000004';

UPDATE questions
SET question_text = E'Describe your hometown and daily life there.\nYou should say:\n• Where it is located and what it is known for\n• What people enjoy doing there in their free time\n• How the city or town has changed in recent years\n• And explain whether you would recommend visiting or living there.'
WHERE id = 'a0000001-0000-0000-0000-000000000006';
