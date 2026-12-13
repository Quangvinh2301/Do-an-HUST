-- Enrich seeded Writing & Speaking AI submissions with complete 5-Tab feedback
-- (strengths, improvements, inline evidence quotes, upgraded Band 7.5+ version, sample Band 8.0+ answer),
-- seed a realistic PENDING teacher appeal for live defense demo, and add balanced AI study sessions across new courses.

-- 1. Enrich seeded Writing Task 2 submission with complete 5-Tab JSONB metadata
UPDATE question_answers
SET ai_evaluation_meta = '{
  "overall_band": 6.5,
  "summary": "Bài viết đã đề cập đầy đủ cả hai quan điểm (làm việc từ xa tăng tập trung và làm việc tại văn phòng tăng cộng tác) với lập luận rõ ràng, bố cục 4 đoạn mạch lạc. Để nâng lên Band 7.5+, cần mở rộng ví dụ thực tiễn cụ thể hơn và đa dạng hóa cấu trúc câu phức cũng như collocations học thuật.",
  "strengths": [
    "Xác định đúng yêu cầu dạng bài Discuss Both Views và nêu quan điểm cá nhân rõ ràng ngay từ mở bài.",
    "Sử dụng từ nối chuyển đoạn tự nhiên (While, On the other hand, Consequently) giúp mạch lập luận dễ theo dõi.",
    "Kiểm soát tốt thì hiện tại đơn và hiện tại hoàn thành, hầu như không mắc lỗi chính tả hay lỗi ngữ pháp nghiêm trọng."
  ],
  "improvements": [
    "Bổ sung ví dụ định lượng hoặc tình huống ngành nghề cụ thể (VD: kỹ sư phần mềm vs nhóm thiết kế sáng tạo) để tăng chiều sâu cho tiêu chí Task Response.",
    "Thay thế các cụm từ phổ thông như \"achieve higher focus\" bằng collocations học thuật Band 7.5+ như \"sustain deep cognitive focus\" hoặc \"minimize workplace distractions\".",
    "Kết hợp thêm mệnh đề phân từ (participle clauses) và câu đảo ngữ nhẹ ở thân bài để nâng điểm Grammatical Range & Accuracy."
  ],
  "upgraded_version": "In recent decades, remote work has fundamentally reshaped organizational structures across the globe. While telecommuting empowers many professionals to sustain deep cognitive focus by eliminating exhausting daily commutes, proponents of traditional offices rightly contend that spontaneous face-to-face collaboration remains indispensable for solving complex, multidisciplinary problems.\n\nOn the one hand, working remotely yields measurable productivity gains for autonomous roles. Freed from open-plan office noise and frequent ad-hoc interruptions, employees can tailor their schedules to their peak concentration hours. Furthermore, companies that adopt flexible work policies often report higher staff retention and reduced overhead expenditure.\n\nOn the other hand, physical workspaces foster organic mentorship and rapid brainstorming that video conferencing struggles to replicate. Junior staff, in particular, benefit from observing senior colleagues in real time, while cross-functional teams resolve design bottlenecks far more efficiently around a shared whiteboard.\n\nIn my view, rather than treating these models as mutually exclusive, a structured hybrid framework—combining focused remote days with designated collaborative office days—offers the most sustainable balance for modern enterprises.",
  "sample_answer": "The rapid expansion of digital collaboration tools has sparked an ongoing debate over whether remote work enhances workforce efficiency or undermines the irreplaceable value of in-person teamwork. Although both working arrangements present compelling merits, I firmly believe that a calibrated hybrid model outperforms either extreme.\n\nAdvocates of remote work emphasize its capacity to boost individual output and employee well-being. Without the fatigue of urban commuting, workers can redirect several hours each week toward analytical tasks or personal recovery, which significantly curtails burnout. Moreover, quiet home environments enable knowledge workers—such as software engineers and researchers—to enter prolonged periods of uninterrupted concentration that bustling corporate offices rarely permit.\n\nConversely, critics warn that prolonged physical separation erodes organizational cohesion and stifles innovation. Breakthrough ideas frequently emerge from informal hallway exchanges rather than rigidly scheduled virtual meetings. Additionally, onboarding new recruits remotely often slows down skill transfer and weakens their sense of belonging, potentially harming long-term institutional loyalty.\n\nIn conclusion, while remote arrangements excel at supporting solitary deep work, physical offices remain vital for creative synergy and mentorship. Organizations that strategically blend both approaches are therefore best positioned to maximize productivity in the twenty-first century.",
  "word_count": 268,
  "criteria": [
    {
      "criterion_id": "TR",
      "band": 6.5,
      "feedback": "Trả lời đầy đủ hai vế của đề bài và có lập trường rõ ràng, tuy nhiên phần dẫn chứng còn hơi khái quát.",
      "evidence": [
        {
          "error_type": "Chưa đủ chiều sâu dẫn chứng",
          "quote": "some employees achieve higher focus at home",
          "comment": "Nên giải thích cơ chế cụ thể (giảm thời gian di chuyển, ít bị gián đoạn) để đạt Band 7.0+."
        }
      ]
    },
    {
      "criterion_id": "CC",
      "band": 6.5,
      "feedback": "Phân đoạn hợp lý, mạch lạc rõ ràng; có thể tăng tính liên kết ngữ nghĩa thay vì lặp liên từ cơ bản.",
      "evidence": []
    },
    {
      "criterion_id": "LR",
      "band": 6.5,
      "feedback": "Vốn từ vựng học thuật khá ổn định, dùng chính xác các cụm từ chủ đề công việc.",
      "evidence": [
        {
          "error_type": "Nâng cấp Collocation",
          "quote": "depend on face-to-face office interaction",
          "comment": "Có thể nâng cấp thành \"rely on spontaneous in-person synergy\" để tự nhiên và học thuật hơn."
        }
      ]
    },
    {
      "criterion_id": "GRA",
      "band": 6.5,
      "feedback": "Kết hợp câu đơn và câu phức tốt, ít lỗi sai nhưng chưa có cấu trúc nâng cao (đảo ngữ, mệnh đề rút gọn).",
      "evidence": []
    }
  ]
}'::jsonb
WHERE id = 'a1000001-0000-0000-0000-000000000003';

-- 2. Enrich seeded Speaking submission with complete 5-Tab JSONB metadata
UPDATE question_answers
SET ai_evaluation_meta = '{
  "overall_band": 7.0,
  "summary": "Bài nói có độ trôi chảy tự nhiên (115 từ/phút), phát âm rõ ràng và từ vựng miêu tả không gian sống linh hoạt. Bạn có thể đẩy lên Band 7.5–8.0 bằng cách mở rộng thêm một kỷ niệm cá nhân cụ thể và dùng thêm cụm thành ngữ (idiomatic expressions) tự nhiên.",
  "strengths": [
    "Tốc độ nói ổn định (115 WPM), ngắt nhịp tự nhiên và không bị ngập ngừng kéo dài.",
    "Sử dụng tốt mệnh đề quan hệ (where local residents usually walk) và từ vựng miêu tả đời sống đô thị.",
    "Ngữ điệu lên xuống rõ ràng, tạo cảm giác giao tiếp tự nhiên giống người bản xứ."
  ],
  "improvements": [
    "Mở rộng câu trả lời bằng công thức A.R.E.A (Answer - Reason - Example - Alternative) để tăng độ dài tự nhiên lên 60–90 giây.",
    "Thêm các cụm từ idiomatic tự nhiên như \"unwind after a hectic week\" hoặc \"a tight-knit sense of community\" để ghi điểm Lexical Resource Band 7.5+."
  ],
  "upgraded_version": "Well, what I genuinely love about my hometown is its peaceful, tree-lined parks where local residents gather every early morning to go for a brisk walk, practice tai chi, and unwind with their families. On weekends, the lakeside cafés also come alive, creating a really warm, tight-knit sense of community that makes the city feel welcoming despite its rapid growth.",
  "sample_answer": "I come from Hanoi, a bustling yet deeply historic capital city in northern Vietnam. What locals enjoy most in their free time is gathering around Hoan Kiem Lake or West Lake at dawn and dusk—some go jogging to stay active, while others simply sip iced coffee on the pavement and catch up with close friends. Beyond that, the vibrant street food scene turns even an ordinary evening into a lively social ritual, giving the city an unforgettable charm.",
  "duration_sec": 18.5,
  "words_per_minute": 115.0,
  "criteria": [
    {
      "criterion_id": "FC",
      "band": 7.0,
      "feedback": "Nói trôi chảy, nhịp điệu đều đặn, ít ngập ngừng; nên mở rộng thêm ví dụ để duy trì độ dài.",
      "evidence": []
    },
    {
      "criterion_id": "LR",
      "band": 7.0,
      "feedback": "Dùng cụm từ tự nhiên, phù hợp chủ đề quê hương.",
      "evidence": [
        {
          "error_type": "Mở rộng diễn đạt tự nhiên",
          "quote": "spend time relaxing with their families",
          "comment": "Nói tự nhiên hơn: \"unwind and spend quality time with their loved ones\"."
        }
      ]
    },
    {
      "criterion_id": "GRA",
      "band": 6.5,
      "feedback": "Sử dụng đúng mệnh đề quan hệ; cần thêm câu điều kiện hoặc thì hiện tại hoàn thành để đa dạng ngữ pháp.",
      "evidence": []
    },
    {
      "criterion_id": "P",
      "band": 7.0,
      "feedback": "Phát âm rõ phụ âm cuối, nhấn trọng âm từ khá chính xác.",
      "evidence": []
    }
  ]
}'::jsonb
WHERE id = 'a1000001-0000-0000-0000-000000000004';

-- 3. Seed one realistic PENDING teacher appeal on Writing submission for live Teacher Analytics demo
UPDATE user_submissions
SET appeal_status = 'PENDING',
    appeal_reason = 'Em đã triển khai đủ hai quan điểm kèm ví dụ về làm việc từ xa và làm việc nhóm tại văn phòng, nhờ giảng viên xem xét lại điểm tiêu chí Task Response giúp em ạ.',
    appealed_at = CURRENT_TIMESTAMP - INTERVAL '2 hours'
WHERE id = 'f1000001-0000-0000-0000-000000000002'
  AND appeal_status = 'NONE';

-- 4. Seed balanced enrollments & positive AI study sessions on the new courses so Teacher Analytics is rich and realistic
INSERT INTO enrollments (id, user_id, course_id, progress_percentage, final_exam_score, is_passed, enrollment_date, completion_date, created_by)
VALUES
    ('e1000004-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222223', 'c0000004-0000-0000-0000-000000000004', 66.67, NULL, FALSE, CURRENT_TIMESTAMP - INTERVAL '4 days', NULL, 'student2@ielts.local'),
    ('e1000005-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222223', 'c0000005-0000-0000-0000-000000000005', 50.00, NULL, FALSE, CURRENT_TIMESTAMP - INTERVAL '3 days', NULL, 'student2@ielts.local'),
    ('e1000008-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222223', 'c0000008-0000-0000-0000-000000000008', 25.00, NULL, FALSE, CURRENT_TIMESTAMP - INTERVAL '2 days', NULL, 'student2@ielts.local')
ON CONFLICT (id) DO NOTHING;

INSERT INTO study_sessions (id, user_id, lesson_id, submission_id, started_at, ended_at, total_duration_sec, focused_duration_sec, focus_score, distraction_count, focus_timeline, e_face_score, sentiment_label, satisfaction_index, detected_aspects, created_by)
VALUES
    ('55000004-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222223', '1e500004-0000-0000-0000-000000000001', NULL, CURRENT_TIMESTAMP - INTERVAL '3 days' - INTERVAL '18 minutes', CURRENT_TIMESTAMP - INTERVAL '3 days', 1080, 950, 87.96, 1, '[{"minute":0,"focus":0.91},{"minute":6,"focus":0.85},{"minute":12,"focus":0.88}]'::jsonb, 0.8400, 'POSITIVE', 0.8950, '[{"aspect":"Bài giảng Task 1","sentiment":"POSITIVE","score":0.92}]'::jsonb, 'student2@ielts.local'),
    ('55000005-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222223', '1e500005-0000-0000-0000-000000000001', NULL, CURRENT_TIMESTAMP - INTERVAL '2 days' - INTERVAL '15 minutes', CURRENT_TIMESTAMP - INTERVAL '2 days', 900, 765, 85.00, 2, '[{"minute":0,"focus":0.88},{"minute":5,"focus":0.80},{"minute":10,"focus":0.87}]'::jsonb, 0.8100, 'POSITIVE', 0.8620, '[{"aspect":"Luyện Speaking Part 2","sentiment":"POSITIVE","score":0.89}]'::jsonb, 'student2@ielts.local'),
    ('55000008-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222223', '1e500008-0000-0000-0000-000000000001', NULL, CURRENT_TIMESTAMP - INTERVAL '1 day' - INTERVAL '20 minutes', CURRENT_TIMESTAMP - INTERVAL '1 day', 1200, 1080, 90.00, 1, '[{"minute":0,"focus":0.92},{"minute":10,"focus":0.88},{"minute":18,"focus":0.90}]'::jsonb, 0.8600, 'POSITIVE', 0.9100, '[{"aspect":"Luyện đề 7.5+","sentiment":"POSITIVE","score":0.94}]'::jsonb, 'student2@ielts.local')
ON CONFLICT (id) DO NOTHING;
