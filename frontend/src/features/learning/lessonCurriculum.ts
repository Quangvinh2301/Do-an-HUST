import { EXTRA_CURRICULUM_BY_ID, OFFICIAL_REFERENCES_BY_SKILL } from './lessonCurriculumExtra'

export interface StudyReference {
  title: string
  source: string
  url: string
  note: string
}

export interface LectureSlide {
  startSec: number
  tag: string
  heading: string
  bullets: string[]
  example?: {
    label: string
    text: string
    highlight?: string
  }
  narration?: string
}

export interface VocabRow {
  term: string
  phonetic: string
  meaning: string
  example: string
}

export interface StudySection {
  heading: string
  body: string
  tips: string[]
}

export interface QuickCheckItem {
  question: string
  options: string[]
  answerIndex: number
  explanation: string
}

export interface LessonCurriculum {
  skill: 'LISTENING' | 'READING' | 'WRITING' | 'SPEAKING'
  bandTarget: string
  summary: string
  objectives: string[]
  slides: LectureSlide[]
  studySections: StudySection[]
  vocab: VocabRow[]
  quickCheck: QuickCheckItem
  references?: StudyReference[]
}

const CURRICULUM_BY_ID: Record<string, LessonCurriculum> = {
  // 1. IELTS Foundation 5.5 - 6.5 — Lesson 1
  '1e500001-0000-0000-0000-000000000001': {
    skill: 'LISTENING',
    bandTarget: 'Band 5.5 – 6.5',
    summary:
      'Kỹ thuật đọc trước câu hỏi trong 30 giây vàng để dự đoán loại từ, dạng số liệu và bắt chính xác đáp án ngay lần nghe duy nhất.',
    objectives: [
      'Xác định chính xác từ loại cần điền (Noun / Number / Date / Adjective) trước khi băng chạy.',
      'Nhận diện từ khóa cố định (tên riêng, địa danh, con số) làm mốc định vị khi nghe.',
      'Tránh lỗi sai chính tả, thiếu số nhiều (-s/-es) và vượt quá giới hạn từ (Word Limit).',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Bước 1 · 30 giây vàng',
        heading: 'Đọc Word Limit & Phân tích loại từ cần điền',
        bullets: [
          'Khoanh tròn giới hạn từ ngay lập tức: "ONE WORD AND/OR A NUMBER" khác hoàn toàn "NO MORE THAN TWO WORDS".',
          'Nhìn từ đứng ngay trước chỗ trống (a/an/the/preposition) để đoán danh từ số ít, số nhiều hay số đếm.',
          'Gạch chân các danh từ riêng, ngày tháng vì người nói hiếm khi paraphrase các từ khóa neo này.',
        ],
        example: {
          label: 'Ví dụ dự đoán trước khi nghe',
          text: 'Library card fee: £_____  |  Open until _____ on Fridays.',
          highlight: 'Chỗ trống 1 chắc chắn là số tiền; Chỗ trống 2 là giờ đóng cửa (VD: 8.30 p.m.).',
        },
        narration:
          'Before the recording starts, always underline the word limit and predict the part of speech required for every blank.',
      },
      {
        startSec: 220,
        tag: 'Bước 2 · Paraphrasing',
        heading: 'Nghe theo nghĩa đồng nghĩa thay vì đợi đúng từ trong đề',
        bullets: [
          'Đề thi hiếm khi đọc nguyên xi từ khóa; thay vào đó người nói dùng từ đồng nghĩa hoặc đổi cấu trúc câu.',
          'Ví dụ: "cost / fee" → "charge / pay"; "free of charge" → "complimentary / no cost".',
          'Luyện thói quen đọc hiểu ý chính của cả dòng câu hỏi thay vì chỉ nhớ 1 từ rời rạc.',
        ],
        example: {
          label: 'Bẫy Paraphrase thực tế',
          text: 'Đề: "Maximum borrowing period: ___ weeks"  →  Audio: "Students are allowed to keep books for up to three weeks."',
          highlight: 'Đáp án: 3 (hoặc three) — "Maximum period" được đổi thành "up to".',
        },
        narration:
          'In IELTS Listening, keywords on the question sheet are almost always paraphrased in the audio.',
      },
      {
        startSec: 460,
        tag: 'Bước 3 · Bẫy tự sửa',
        heading: 'Cẩn thận bẫy đổi ý (Self-correction) trong hội thoại',
        bullets: [
          'Người nói thường đưa ra thông tin đầu tiên rồi phủ định bằng "oh sorry", "actually", "wait a second", "used to be".',
          'Không rời mắt khỏi câu hiện tại quá sớm sau khi vừa ghi đáp án đầu tiên.',
          'Ghi nháp nhanh thông tin thứ nhất, nếu nghe thấy tín hiệu đính chính thì gạch đi ghi lại ngay.',
        ],
        example: {
          label: 'Tình huống tự sửa điển hình',
          text: '"The orientation starts at 9:15 — oh wait, they moved it to 9:45 this semester."',
          highlight: 'Đáp án đúng: 9:45 (9:15 là mồi nhử distractor).',
        },
        narration:
          'Watch out for self-correction signals like actually, sorry, or wait a minute.',
      },
      {
        startSec: 700,
        tag: 'Bước 4 · Kiểm tra cuối bài',
        heading: 'Checklist 2 phút cuối chống mất điểm oan',
        bullets: [
          'Kiểm tra số ít / số nhiều của danh từ theo ngữ pháp câu chứa chỗ trống.',
          'Kiểm tra chính tả các từ dễ sai: accommodation, library, Wednesday, February, questionnaire.',
          'Viết IN HOA toàn bộ đáp án trên bài thi giấy/máy nếu muốn tránh sai lỗi viết hoa tên riêng.',
        ],
        example: {
          label: 'Lỗi mất 0.5 Band đáng tiếc',
          text: 'Đề: "Bring two ___" → Ghi "photo" (Sai) | Ghi "photos" (Đúng).',
          highlight: 'Luôn rà soát tính hợp ngữ pháp của đáp án sau khi điền.',
        },
        narration:
          'Use the final transfer time to check plurals, spelling, and word limits carefully.',
      },
    ],
    studySections: [
      {
        heading: '1. Quy trình 3 bước xử lý Form / Note Completion',
        body: 'Trong Section 1 và Section 4, dạng điền từ chiếm tới 50% tổng số câu. Thay vì cố nghe hiểu từng chữ một, bạn cần định hình trước loại thông tin cần bắt để bộ não tự lọc tín hiệu mục tiêu.',
        tips: [
          'Gạch chân Word Limit trước khi làm bất kỳ câu nào.',
          'Dự đoán 2 yếu tố: Loại từ (Noun/Adj/Number) + Ngữ cảnh (Thời gian/Địa điểm/Tên người).',
          'Luôn dõi mắt trước 1 câu dự phòng để không bị mất dấu nếu lỡ nhịp.',
        ],
      },
      {
        heading: '2. Các cặp Paraphrase hay gặp trong IELTS Listening',
        body: 'Nắm vững các cụm từ đồng nghĩa học thuật giúp bạn bắt kịp tốc độ hội thoại tự nhiên của người bản xứ mà không bị khựng lại.',
        tips: [
          'annual = every year / per year | fortnight = two weeks',
          'enroll / register = sign up for | refund = get your money back',
          'nearby = within walking distance | compulsory = mandatory / required',
        ],
      },
    ],
    vocab: [
      { term: 'distractor', phonetic: '/dɪˈstræk.tər/', meaning: 'Thông tin gây nhiễu / mồi nhử', example: 'Always listen past the first distractor in Part 1.' },
      { term: 'orientation', phonetic: '/ˌɔː.ri.enˈteɪ.ʃən/', meaning: 'Buổi định hướng đầu khóa', example: 'New students must attend the library orientation.' },
      { term: 'compulsory', phonetic: '/kəmˈpʌl.sər.i/', meaning: 'Bắt buộc', example: 'Attendance at the safety briefing is compulsory.' },
      { term: 'complimentary', phonetic: '/ˌkɒm.plɪˈmen.tər.i/', meaning: 'Miễn phí (kèm theo)', example: 'Members receive complimentary access to e-books.' },
    ],
    quickCheck: {
      question: 'Trong câu đề "Meeting fee: £____ per person" với yêu cầu "ONE WORD AND/OR A NUMBER", đáp án nào sau đây hợp lệ?',
      options: ['15 pounds', '15', 'about 15', 'fifteen dollars'],
      answerIndex: 1,
      explanation: 'Vì ký hiệu £ đã có sẵn trước chỗ trống nên chỉ cần điền "15" (vừa đúng ngữ nghĩa vừa đảm bảo giới hạn từ).',
    },
  },

  // 2. IELTS Foundation 5.5 - 6.5 — Lesson 2 (DOCUMENT)
  '1e500001-0000-0000-0000-000000000002': {
    skill: 'READING',
    bandTarget: 'Band 5.5 – 6.5',
    summary:
      'Phân biệt rạch ròi giữa FALSE và NOT GIVEN — hai lựa chọn dễ nhầm nhất khiến thí sinh mất điểm trong IELTS Academic Reading.',
    objectives: [
      'Hiểu bản chất logic của TRUE (đồng nghĩa), FALSE (mâu thuẫn trực tiếp) và NOT GIVEN (thiếu dữ kiện để kết luận).',
      'Xác định "từ khóa kiểm soát" (qualifiers): only, all, always, more than, first, primarily.',
      'Áp dụng quy trình 4 bước định vị và đối chiếu mệnh đề chính xác trong dưới 90 giây/câu.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Nguyên tắc vàng',
        heading: 'TRUE vs FALSE vs NOT GIVEN khác nhau ở đâu?',
        bullets: [
          'TRUE: Mệnh đề trong bài đọc khẳng định cùng một sự thật (dù diễn đạt bằng từ đồng nghĩa).',
          'FALSE: Bài đọc nêu thông tin TRÁI NGƯỢC trực tiếp — nếu đề đúng thì bài đọc buộc phải sai.',
          'NOT GIVEN: Bài đọc có nhắc đến chủ đề nhưng KHÔNG xác nhận hay phủ nhận chi tiết được hỏi.',
        ],
        example: {
          label: 'Phép thử phủ định (Negation Test)',
          text: 'Đề: "Vertical farms use less water than open fields." → Nếu bài đọc nói "use more water" = FALSE; nếu chỉ nói "use recycled rainwater" (không so sánh) = NOT GIVEN.',
          highlight: 'Muốn chọn FALSE phải chỉ ra được câu đối nghịch cụ thể trong văn bản.',
        },
      },
      {
        startSec: 180,
        tag: 'Từ khóa kiểm soát',
        heading: 'Cẩn thận các từ định lượng và so sánh',
        bullets: [
          'Các từ cực đoan (only, exclusively, every, never) rất thường biến một câu tưởng đúng thành FALSE.',
          'So sánh hơn/nhất (more popular than, the earliest) phải có cả 2 đối tượng được so sánh trong bài.',
          'Quan hệ nhân quả (because, led to, resulted in) cần kiểm tra đúng chiều nguyên nhân → kết quả.',
        ],
        example: {
          label: 'Bẫy từ định lượng',
          text: 'Bài đọc: "Some researchers believe..."  vs  Đề: "All scientists agree..."',
          highlight: 'Đáp án: FALSE — "some" mâu thuẫn với "all".',
        },
      },
      {
        startSec: 380,
        tag: 'Chiến thuật định vị',
        heading: 'Các câu TFNG luôn xuất hiện theo đúng thứ tự bài đọc',
        bullets: [
          'Nếu tìm thấy câu 1 ở đoạn A và câu 3 ở đoạn C, đáp án câu 2 chắc chắn nằm trong khoảng đoạn A–C.',
          'Không dùng kiến thức nền bên ngoài để suy đoán — chỉ căn cứ 100% trên văn bản cho sẵn.',
          'Đọc trọn vẹn cả câu trước và câu sau câu chứa từ khóa để tránh bỏ sót từ nối chuyển ý (however, yet).',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Bảng đối chiếu logic TRUE / FALSE / NOT GIVEN',
        body: 'Phần lớn thí sinh chọn nhầm FALSE thay vì NOT GIVEN vì thói quen tự suy luận theo logic đời thường. Hãy luôn tự hỏi: "Nếu tôi đảo ngược câu hỏi này, bài đọc có chứng minh câu đảo ngược đó đúng không?"',
        tips: [
          'TRUE = Bài đọc xác nhận 100% mệnh đề câu hỏi (thường qua Paraphrase).',
          'FALSE = Bài đọc trực tiếp bác bỏ mệnh đề (có bằng chứng ngược chiều rõ ràng).',
          'NOT GIVEN = Không có bằng chứng khẳng định lẫn phủ định; có nhắc từ khóa nhưng thiếu mối quan hệ được hỏi.',
        ],
      },
      {
        heading: '2. 5 nhóm "từ bẫy" quyết định đáp án',
        body: 'Khi đọc câu hỏi TFNG, hãy gạch chân ngay 5 nhóm từ sau vì điểm mâu thuẫn thường nằm chính tại chúng:',
        tips: [
          'Định lượng: all, most, some, few, only, exclusively.',
          'Tần suất & Mức độ: always, rarely, mainly, slightly, dramatically.',
          'So sánh: more than, faster than, the first, superior to.',
          'Thời gian: before, after, since, originally, currently.',
          'Nhân quả: caused by, as a result of, intended to.',
        ],
      },
    ],
    vocab: [
      { term: 'contradict', phonetic: '/ˌkɒn.trəˈdɪkt/', meaning: 'Mâu thuẫn, phủ nhận trực tiếp', example: 'The findings directly contradict the original hypothesis.' },
      { term: 'exclusively', phonetic: '/ɪkˈskluː.sɪv.li/', meaning: 'Độc quyền, duy nhất chỉ dành cho', example: 'The facility is used exclusively for hydroponic trials.' },
      { term: 'qualifier', phonetic: '/ˈkwɒl.ɪ.faɪ.ər/', meaning: 'Từ hạn định / bổ nghĩa mức độ', example: 'Underline qualifiers like "mainly" or "solely" in TFNG.' },
      { term: 'hydroponics', phonetic: '/ˌhaɪ.drəˈpɒn.ɪks/', meaning: 'Kỹ thuật trồng cây thủy canh', example: 'Hydroponics reduces water consumption by up to 90 percent.' },
    ],
    quickCheck: {
      question: 'Bài đọc ghi: "Urban farms can grow leafy greens year-round using LED lighting." Câu hỏi: "Urban farms are cheaper to operate than rural farms." Đáp án là gì?',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      answerIndex: 2,
      explanation: 'Bài đọc chỉ nói về khả năng trồng quanh năm bằng đèn LED, hoàn toàn không đề cập hay so sánh chi phí vận hành → NOT GIVEN.',
    },
  },

  // 3. IELTS Foundation 5.5 - 6.5 — Lesson 3 (MIXED)
  '1e500001-0000-0000-0000-000000000003': {
    skill: 'WRITING',
    bandTarget: 'Band 6.0 – 7.0',
    summary:
      'Khung cấu trúc chuẩn 4 đoạn (Introduction – Body 1 – Body 2 – Conclusion) và kỹ thuật phát triển ý theo mô hình PEEL cho IELTS Writing Task 2.',
    objectives: [
      'Phân biệt 4 dạng đề phổ biến: Opinion, Discussion, Advantages/Disadvantages, Problem-Solution.',
      'Viết Mở bài trong 2 câu (Paraphrase + Thesis Statement trả lời thẳng đề bài).',
      'Xây dựng đoạn Thân bài mạch lạc đạt tiêu chí Coherence & Cohesion từ Band 6.5 trở lên.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Bố cục 4 đoạn chuẩn',
        heading: 'Cấu trúc vàng 270–300 từ cho IELTS Writing Task 2',
        bullets: [
          'Introduction (35–45 từ): 1 câu Paraphrase đề + 1 câu Thesis nêu rõ lập trường.',
          'Body 1 (95–110 từ): Luận điểm 1 phát triển sâu theo khung PEEL (Point – Explain – Example – Link).',
          'Body 2 (95–110 từ): Luận điểm 2 cân bằng hoặc phản biện mở rộng.',
          'Conclusion (30–40 từ): Khẳng định lại quan điểm bằng từ vựng khác, tuyệt đối không thêm ý mới.',
        ],
        example: {
          label: 'Thesis Statement đạt Band 7.0+',
          text: '"While remote work offers undeniable flexibility, I believe a hybrid model strikes the best balance between productivity and team cohesion."',
          highlight: 'Trả lời trực tiếp câu hỏi + định hướng sẵn nội dung 2 đoạn thân bài.',
        },
        narration:
          'A clear four-paragraph structure with a focused thesis statement immediately boosts both Task Response and Coherence scores.',
      },
      {
        startSec: 320,
        tag: 'Phát triển Thân bài · PEEL',
        heading: 'Biến 1 ý tưởng ngắn thành đoạn văn thuyết phục',
        bullets: [
          'Point (Topic Sentence): Nêu 1 ý chính duy nhất của đoạn văn.',
          'Explain: Giải thích TẠI SAO ý đó đúng (cơ chế nguyên nhân → hệ quả).',
          'Example: Minh họa bằng bối cảnh cụ thể, chân thực (tránh bịa số liệu thống kê phi lý).',
          'Link: Kết nối lại câu hỏi đề bài để giữ mạch xuyên suốt.',
        ],
        example: {
          label: 'Nâng cấp câu giải thích',
          text: 'Thay vì: "Remote work saves time." → Hãy viết: "Eliminating daily commutes frees up several hours each week, enabling employees to invest more energy in deep, uninterrupted work."',
          highlight: 'Dùng danh động từ chủ ngữ (Eliminating...) + mệnh đề phân từ (enabling...).',
        },
        narration:
          'Develop one clear central idea per body paragraph using Point, Explanation, Example, and Link.',
      },
      {
        startSec: 680,
        tag: '4 tiêu chí chấm điểm',
        heading: 'Giám khảo chấm Task 2 theo 4 trụ cột 25% mỗi phần',
        bullets: [
          'Task Response (TR): Trả lời đủ mọi vế câu hỏi, quan điểm nhất quán từ đầu đến cuối.',
          'Coherence & Cohesion (CC): Phân đoạn hợp lý, dùng phép nối tự nhiên (This trend, Consequently) thay vì lạm dụng Firstly/Secondly.',
          'Lexical Resource (LR): Dùng đúng Collocations học thuật thay vì nhồi nhét từ hiếm sai ngữ cảnh.',
          'Grammatical Range & Accuracy (GRA): Kết hợp câu phức, mệnh đề quan hệ, câu điều kiện và kiểm soát lỗi ngữ pháp.',
        ],
      },
      {
        startSec: 960,
        tag: 'Quản lý 40 phút',
        heading: 'Phân bổ thời gian thi thật: 5 – 30 – 5',
        bullets: [
          '5 phút đầu: Phân tích đề, gạch ý chính Body 1 & Body 2 và chọn 5–6 collocations chủ đề.',
          '30 phút viết: Tập trung diễn đạt rõ ràng, mạch lạc, không dừng quá lâu ở một từ đơn lẻ.',
          '5 phút cuối: Rà lỗi chia động từ, mạo từ (a/an/the), số nhiều và lỗi lặp từ.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Công thức viết Mở bài không mất quá 4 phút',
        body: 'Mở bài không cần hoa mỹ dài dòng. Chỉ cần đảm bảo 2 chức năng: giới thiệu lại chủ đề bằng ngôn ngữ của bạn và đưa ra câu luận điểm (Thesis Statement) trả lời trực diện yêu cầu đề.',
        tips: [
          'Dùng cấu trúc đồng nghĩa tự nhiên: "More and more people" → "An increasing number of individuals".',
          'Tránh mở bài học thuộc sáo rỗng kiểu "In this modern day and age, there is a heated debate...".',
          'Nếu đề hỏi "To what extent do you agree?", phải nêu rõ mức độ (completely agree / partly agree).',
        ],
      },
      {
        heading: '2. Checklist tự rà bài trước khi nộp chấm AI 5 Tab',
        body: 'Trước khi bấm nộp bài trên hệ thống IELTS HUST, hãy tự kiểm tra 4 tiêu chí sau để tối đa hóa Band điểm:',
        tips: [
          'Độ dài tối thiểu 250 từ (lý tưởng 270–310 từ).',
          'Mỗi đoạn thân bài có câu chủ đề rõ ràng ngay câu đầu tiên.',
          'Không dùng từ viết tắt thân mật (don\'t, can\'t, kids, a lot of).',
          'Kết bài khớp hoàn toàn với lập trường đã tuyên bố ở Mở bài.',
        ],
      },
    ],
    vocab: [
      { term: 'strike a balance', phonetic: '/straɪk ə ˈbæl.əns/', meaning: 'Đạt được sự cân bằng', example: 'Hybrid policies help firms strike a balance between autonomy and collaboration.' },
      { term: 'team cohesion', phonetic: '/tiːm kəʊˈhiː.ʒən/', meaning: 'Sự gắn kết đội nhóm', example: 'Prolonged isolation may gradually erode team cohesion.' },
      { term: 'undeniable', phonetic: '/ˌʌn.dɪˈnaɪ.ə.bəl/', meaning: 'Không thể phủ nhận', example: 'Flexible schedules bring undeniable benefits to working parents.' },
      { term: 'mitigate', phonetic: '/ˈmɪt.ɪ.ɡeɪt/', meaning: 'Giảm thiểu tác động xấu', example: 'Regular in-person workshops can mitigate communication gaps.' },
    ],
    quickCheck: {
      question: 'Trong đoạn Kết bài (Conclusion) của IELTS Writing Task 2, thí sinh TUYỆT ĐỐI nên tránh điều gì?',
      options: [
        'Tóm tắt lại 2 luận điểm chính đã trình bày',
        'Khẳng định lại quan điểm cá nhân',
        'Đưa thêm một luận điểm mới hoàn toàn chưa nhắc ở Thân bài',
        'Paraphrase lại câu Thesis Statement',
      ],
      answerIndex: 2,
      explanation: 'Đưa ý mới vào Kết bài làm giảm điểm Coherence & Cohesion và Task Response vì ý mới không được giải thích.',
    },
  },

  // 4. IELTS Foundation 5.5 - 6.5 — Lesson 4
  '1e500001-0000-0000-0000-000000000004': {
    skill: 'SPEAKING',
    bandTarget: 'Band 5.5 – 6.5',
    summary:
      'Kỹ thuật mở rộng câu trả lời IELTS Speaking Part 1 theo công thức A.R.E (Answer – Reason – Example) giúp nói trôi chảy, tự nhiên không bị cụt ý.',
    objectives: [
      'Loại bỏ thói quen trả lời 1 câu ngắn ("Yes, I do.") trong Speaking Part 1.',
      'Áp dụng công thức A.R.E để tạo câu trả lời chuẩn 2–4 câu (15–25 giây).',
      'Sử dụng cụm từ nối tự nhiên (To be honest, Especially when, Back in the day) tăng điểm Fluency.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Công thức A.R.E',
        heading: 'Mở rộng câu trả lời Part 1 tự nhiên trong 3 nhịp',
        bullets: [
          'A — Answer: Trả lời trực tiếp câu hỏi bằng cách paraphrase nhẹ đề bài.',
          'R — Reason: Giải thích lý do ngắn gọn (vì sao bạn thích/không thích/hay làm vậy).',
          'E — Example / Extra: Thêm ví dụ cụ thể hoặc so sánh quá khứ – hiện tại.',
        ],
        example: {
          label: 'Chủ đề Hometown (Band 6.5+)',
          text: '"I\'m originally from Nam Dinh, a peaceful coastal province in northern Vietnam. What I love most about it is the relaxed pace of life, especially compared to the hustle and bustle of Hanoi where I currently study."',
          highlight: '3 câu gọn gàng, giàu từ vựng tự nhiên (relaxed pace of life, hustle and bustle).',
        },
        narration:
          'Use the A-R-E framework—Answer, Reason, and Example—to extend every Speaking Part 1 response naturally.',
      },
      {
        startSec: 260,
        tag: 'Chống ngập ngừng',
        heading: 'Cụm từ câu giờ tự nhiên thay vì "ờm / à"',
        bullets: [
          'Dùng từ nối tự nhiên để mua 1–2 giây suy nghĩ: "Well, to be honest...", "That\'s an interesting question...".',
          'Tránh học thuộc lòng câu dài cứng nhắc — giám khảo nhận ra ngay qua ngữ điệu đơn điệu.',
          'Giữ tốc độ nói vừa phải, nhấn trọng âm vào các từ mang nghĩa (content words).',
        ],
        example: {
          label: 'Chuyển ý tự nhiên',
          text: '"To be honest, I didn\'t use to enjoy waking up early, but ever since starting university, I\'ve found morning study sessions far more productive."',
          highlight: 'Kết hợp thì quá khứ "didn\'t use to" + hiện tại hoàn thành "I\'ve found" ăn điểm ngữ pháp.',
        },
      },
      {
        startSec: 520,
        tag: 'Thu âm & Chấm AI',
        heading: 'Luyện tập cùng Whisper ASR và chấm Speaking 5 Tab',
        bullets: [
          'Bấm ghi âm trực tiếp trong bài Speaking Practice để Whisper ASR chuyển giọng nói thành văn bản.',
          'Xem lại tốc độ nói (WPM), phát âm các phụ âm cuối (-s, -ed, -t) và gợi ý nâng cấp từ vựng Band 7.5+.',
          'Nghe lại bản ghi âm của chính mình để phát hiện lỗi lặp từ hoặc ngắt nghỉ chưa hợp lý.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Độ dài lý tưởng của câu trả lời Speaking Part 1',
        body: 'Part 1 kéo dài 4–5 phút với khoảng 10–12 câu hỏi quen thuộc (Hometown, Work/Study, Daily Routine, Hobbies). Mỗi câu trả lời nên dài 2–4 câu: đủ để thể hiện vốn từ và ngữ pháp, nhưng không dài dòng lan man như Part 2.',
        tips: [
          'Đừng bao giờ dừng ở "Yes, I like coffee." → Thêm loại cà phê, thời điểm uống và lý do.',
          'Tận dụng cấu trúc so sánh "used to... but now..." để tự động đa dạng thì động từ.',
          'Phát âm rõ âm cuối (ending sounds) quan trọng hơn việc cố nói thật nhanh.',
        ],
      },
    ],
    vocab: [
      { term: 'hustle and bustle', phonetic: '/ˈhʌs.əl ənd ˈbʌs.əl/', meaning: 'Sự nhộn nhịp, hối hả', example: 'I sometimes miss the quiet countryside away from the hustle and bustle.' },
      { term: 'unwind', phonetic: '/ʌnˈwaɪnd/', meaning: 'Thư giãn sau giờ làm/học', example: 'Listening to podcasts helps me unwind before bed.' },
      { term: 'morning person', phonetic: '/ˈmɔː.nɪŋ ˈpɜː.sən/', meaning: 'Người tỉnh táo vào buổi sáng', example: 'I\'m definitely not a morning person, so I rely on coffee.' },
      { term: 'pace of life', phonetic: '/peɪs əv laɪf/', meaning: 'Nhịp sống', example: 'The pace of life in my hometown is remarkably calm.' },
    ],
    quickCheck: {
      question: 'Trong công thức A.R.E cho Speaking Part 1, thành phần nào giúp câu trả lời trở nên sinh động và cụ thể nhất?',
      options: ['Trả lời Yes/No ngắn gọn', 'Thêm Reason (Lý do) & Example (Ví dụ thực tế)', 'Đọc thuộc định nghĩa từ điển', 'Hỏi ngược lại giám khảo'],
      answerIndex: 1,
      explanation: 'Thêm lý do và ví dụ cụ thể giúp bạn đạt tiêu chí Fluency & Lexical Resource mà vẫn giữ phong cách trò chuyện tự nhiên.',
    },
  },

  // 5. IELTS Listening & Reading Intensive — Lesson 1
  '1e500001-0000-0000-0000-000000000005': {
    skill: 'LISTENING',
    bandTarget: 'Band 6.0 – 7.0',
    summary:
      'Nhận diện và vượt qua 4 kiểu bẫy gây nhiễu (Distractors) kinh điển trong hội thoại IELTS Listening Part 1, 2 và 3.',
    objectives: [
      'Nhận biết nhanh 4 dạng bẫy: Đổi ý đột ngột, Thông tin quá khứ vs hiện tại, Người này đề xuất – người kia bác bỏ, và Loại trừ lựa chọn.',
      'Ghi chú ký hiệu tốc ký (✓, ✗, →) khi làm bài Multiple Choice để không bị rối trí.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Bẫy 1 · Đổi kế hoạch',
        heading: 'Bẫy tự sửa & Thay đổi lịch trình',
        bullets: [
          'Tín hiệu: "actually", "on second thoughts", "let\'s make it...", "it was supposed to be...".',
          'Trong hội thoại 2 người, người A hay đưa ra con số cũ còn người B cập nhật con số mới.',
        ],
        example: {
          label: 'Hội thoại mẫu',
          text: 'A: "Is the workshop on Tuesday the 14th?" — B: "It was, but the lab is booked, so we\'ve shifted it to Thursday the 16th."',
          highlight: 'Đáp án: 16th / Thursday.',
        },
        narration:
          'In dialogue distractors, pay close attention when a second speaker updates or corrects a date, price, or location.',
      },
      {
        startSec: 210,
        tag: 'Bẫy 2 · Bác bỏ đề xuất',
        heading: 'Đồng ý giả (Partial Agreement) trong Multiple Choice',
        bullets: [
          'Người nói nhắc tới cả 3 đáp án A, B, C nhưng chỉ có 1 đáp án được CẢ HAI đồng thuận.',
          'Nghe kỹ từ chuyển hướng đứng ngay sau lời khen: "That sounds great, BUT...", "True, HOWEVER...".',
        ],
        example: {
          label: 'Cách đánh dấu loại trừ',
          text: 'A: "We could interview local residents." — B: "Good idea, though we don\'t have enough time for ethics approval."',
          highlight: 'Loại ngay phương án "interview local residents" dù có câu "Good idea".',
        },
      },
      {
        startSec: 440,
        tag: 'Bẫy 3 · Mốc thời gian',
        heading: 'Phân biệt Quá khứ – Hiện tại – Dự định tương lai',
        bullets: [
          'Đề hỏi "What is CURRENTLY available?" → Loại bỏ mọi thứ đi kèm "used to", "previously", "next month", "will be renovated".',
          'Nghe rõ trợ động từ (was / is / will be) trước danh từ mục tiêu.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Bảng tín hiệu nhận diện Distractors tốc độ cao',
        body: 'Trong các câu trắc nghiệm (Multiple Choice), gần như 100% phương án sai đều được nhắc tới trong băng ghi âm. Nhiệm vụ của bạn là phát hiện lý do phương án đó bị loại.',
        tips: [
          'Tín hiệu phủ định mềm: "I\'d rather...", "Not really...", "That\'s a bit too pricey".',
          'Tín hiệu quá khứ/tương lai: "formerly", "until recently", "scheduled for next year".',
          'Dùng bút gạch ngang phương án đã bị bác bỏ ngay khi nghe thấy để tập trung vào lựa chọn còn lại.',
        ],
      },
    ],
    vocab: [
      { term: 'on second thoughts', phonetic: '/ɒn ˈsek.ənd θɔːts/', meaning: 'Nghĩ lại thì (tín hiệu đổi ý)', example: 'On second thoughts, let\'s book the larger seminar room.' },
      { term: 'feasible', phonetic: '/ˈfiː.zə.bəl/', meaning: 'Khả thi', example: 'Conducting 200 surveys in a week is hardly feasible.' },
      { term: 'renovation', phonetic: '/ˌren.əˈveɪ.ʃən/', meaning: 'Việc tu sửa, cải tạo', example: 'The east wing is closed for renovation until May.' },
    ],
    quickCheck: {
      question: 'Trong hội thoại: "The gym used to be free, and next term it will cost £20, though right now students pay £12." Đề hỏi mức phí HIỆN TẠI là bao nhiêu?',
      options: ['Free', '£20', '£12', '£32'],
      answerIndex: 2,
      explanation: '"right now" chỉ mức phí hiện tại (£12); "used to" là quá khứ và "next term" là tương lai.',
    },
  },

  // 6. IELTS Listening & Reading Intensive — Lesson 2 (DOCUMENT)
  '1e500001-0000-0000-0000-000000000006': {
    skill: 'READING',
    bandTarget: 'Band 6.0 – 7.5',
    summary:
      'Quy trình làm bài Matching Headings chính xác, tránh bẫy "chọn tiêu đề vì thấy trùng 1 từ khóa chi tiết" trong đoạn văn.',
    objectives: [
      'Phân biệt Ý chính toàn đoạn (Main Idea) với Chi tiết ví dụ (Supporting Detail).',
      'Đọc nhanh câu chủ đề (1–2 câu đầu) và câu chuyển/kết đoạn để nắm trục nội dung.',
      'Loại bỏ các tiêu đề gây nhiễu chỉ mô tả 1 câu lẻ trong đoạn.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Sai lầm phổ biến',
        heading: 'Tại sao đọc tìm từ trùng nhau lại dễ sai Matching Headings?',
        bullets: [
          'Đề thi cố tình chèn 1 từ giống hệt Heading sai vào giữa đoạn văn (như một ví dụ phụ).',
          'Heading đúng phải bao quát được MỤC ĐÍCH của cả đoạn văn, không chỉ 1 chi tiết nhỏ.',
        ],
      },
      {
        startSec: 220,
        tag: 'Quy trình 3 bước',
        heading: 'Đọc đoạn trước — Đối chiếu danh sách tiêu đề sau',
        bullets: [
          'Bước 1: Đọc đoạn văn ngắn nhất trước và tự tóm tắt bằng 4–5 từ trong đầu.',
          'Bước 2: So bản tóm tắt của bạn với danh sách Headings để chọn đáp án khớp nghĩa nhất.',
          'Bước 3: Nếu phân vân 2 Headings, ghi cả 2 số rồi loại trừ dần sau khi làm các đoạn khác.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Kỹ thuật tìm câu chủ đề (Topic Sentence) trong đoạn học thuật',
        body: 'Khoảng 75% đoạn văn học thuật IELTS đặt ý chính ở câu 1 hoặc câu 2. Tuy nhiên, nếu thấy các từ chuyển ngoặt như "However", "Yet", "In contrast" xuất hiện ở câu 2 hoặc câu 3, ý chính thực sự nằm SAU từ chuyển ngoặt đó.',
        tips: [
          'Gạch chân danh từ cốt lõi trong danh sách Headings (VD: causes, economic impact, historical origins, criticism).',
          'Gạch bỏ Heading đã chắc chắn dùng rồi để thu hẹp không gian tìm kiếm.',
          'Nên làm Matching Headings ĐẦU TIÊN khi gặp bài đọc có dạng này vì nó giúp bạn nắm bản đồ cả bài cho các câu hỏi sau.',
        ],
      },
    ],
    vocab: [
      { term: 'gist', phonetic: '/dʒɪst/', meaning: 'Ý chính cốt lõi của đoạn văn', example: 'Skim the paragraph for the overall gist before checking headings.' },
      { term: 'drawback', phonetic: '/ˈdrɔː.bæk/', meaning: 'Nhược điểm, hạn chế', example: 'Paragraph C outlines the major drawbacks of desalination.' },
      { term: 'breakthrough', phonetic: '/ˈbreɪk.θruː/', meaning: 'Bước đột phá', example: 'A technological breakthrough lowered solar panel costs.' },
    ],
    quickCheck: {
      question: 'Khi làm Matching Headings, nên ưu tiên làm đoạn nào trước để tiết kiệm thời gian và tăng độ chính xác?',
      options: [
        'Đoạn dài nhất bài',
        'Đoạn ngắn nhất, rõ ý nhất để loại trừ dần các tiêu đề',
        'Đọc toàn bộ cả bài rồi mới nhìn đề',
        'Chọn tiêu đề có nhiều từ giống đoạn văn nhất',
      ],
      answerIndex: 1,
      explanation: 'Xử lý đoạn ngắn trước giúp chốt nhanh đáp án đúng và thu hẹp số tiêu đề còn lại cho các đoạn dài hơn.',
    },
  },

  // 7. Pre-Foundation — Bài 1: 44 âm IPA & Trọng âm
  '1e500003-0000-0000-0000-000000000001': {
    skill: 'SPEAKING',
    bandTarget: 'Band 0 – 4.5',
    summary:
      'Làm chủ bảng phiên âm quốc tế 44 âm IPA (20 nguyên âm + 24 phụ âm), phân biệt cặp âm dài/ngắn và quy tắc đánh trọng âm chuẩn cho người mới bắt đầu IELTS.',
    objectives: [
      'Phân biệt các cặp nguyên âm dễ nhầm với người Việt: /iː/ vs /ɪ/, /uː/ vs /ʊ/, /æ/ vs /e/.',
      'Phát âm rõ các phụ âm cuối /s/, /z/, /t/, /d/, /tʃ/, /ʃ/ — yếu tố nâng cấp ngay điểm Pronunciation.',
      'Nắm 4 quy tắc đánh trọng âm từ nhanh (đuôi -tion, -ic, danh từ/động từ 2 âm tiết).',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Nguyên âm chuẩn IPA',
        heading: 'Cặp nguyên âm dài – ngắn người Việt hay nhầm nhất',
        bullets: [
          '/iː/ (sheep, leave) căng khóe miệng kéo dài ≠ /ɪ/ (ship, live) ngắn và thả lỏng.',
          '/æ/ (bad, man) mở miệng rộng hơn /e/ (bed, men).',
          '/ɑː/ (heart, park) mở sâu cổ họng ≠ /ʌ/ (hut, cup) ngắn gọn.',
        ],
        example: {
          label: 'Cặp tối thiểu (Minimal Pairs) tự luyện',
          text: 'sheep /ʃiːp/ vs ship /ʃɪp/  |  seat /siːt/ vs sit /sɪt/  |  full /fʊl/ vs fool /fuːl/',
          highlight: 'Đọc rõ độ dài nguyên âm giúp cả người nghe lẫn hệ thống Whisper ASR nhận diện chính xác 100%.',
        },
        narration:
          'Practice minimal pairs like sheep and ship, seat and sit, to build crisp English vowel contrast.',
      },
      {
        startSec: 280,
        tag: 'Phụ âm cuối (Ending Sounds)',
        heading: 'Không nuốt âm cuối /s/, /t/, /d/, /k/',
        bullets: [
          'Tiếng Việt không bật hơi âm cuối nên người học hay đọc "rice", "right", "ride" giống hệt nhau.',
          'Âm /θ/ (think, three) đặt nhẹ đầu lưỡi giữa 2 hàm răng và thổi hơi.',
          'Đuôi -ed có 3 cách đọc: /ɪd/ (wanted), /t/ (worked), /d/ (played).',
        ],
        example: {
          label: 'Luyện âm cuối chuẩn',
          text: 'five books (/bʊks/)  |  worked hard (/wɜːkt/)  |  next week (/nekst/)',
          highlight: 'Chỉ cần bật rõ âm cuối, độ rõ ràng (intelligibility) đã tăng lên rõ rệt.',
        },
      },
      {
        startSec: 560,
        tag: 'Trọng âm từ (Word Stress)',
        heading: '3 quy tắc nhớ nhanh trọng âm trong IELTS',
        bullets: [
          'Từ có đuôi -tion, -sion, -ic: trọng âm rơi ngay TRƯỚC đuôi đó (eduˈcation, ecoˈnomic).',
          'Từ 2 âm tiết: Danh từ/Tính từ thường nhấn âm 1 (ˈPREsent), Động từ nhấn âm 2 (preˈSENT).',
          'Âm không nhấn thường đọc nhẹ thành âm /ə/ (schwa) để tạo nhịp điệu tự nhiên.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Lộ trình luyện 44 âm IPA trong 15 phút mỗi ngày',
        body: 'Bạn không cần học thuộc máy móc cả bảng trong 1 ngày. Hãy luyện theo từng cặp đối lập, tra phiên âm ngay trên "Từ điển AI" và thực hành Shadowing ở Phòng Luyện Nghe Chép & Nói Đuổi.',
        tips: [
          'Tuần 1: 12 nguyên âm đơn (đặc biệt cặp dài – ngắn).',
          'Tuần 2: 8 nguyên âm đôi (/eɪ/, /aɪ/, /ɔɪ/, /əʊ/, /aʊ/...).',
          'Tuần 3–4: 24 phụ âm, tập trung /θ/, /ð/, /ʃ/, /tʃ/, /dʒ/ và âm cuối.',
        ],
      },
    ],
    vocab: [
      { term: 'phoneme', phonetic: '/ˈfəʊ.niːm/', meaning: 'Âm vị (đơn vị âm thanh cơ bản)', example: 'English has 44 phonemes represented in the IPA chart.' },
      { term: 'syllable', phonetic: '/ˈsɪl.ə.bəl/', meaning: 'Âm tiết', example: 'The word "university" has five syllables.' },
      { term: 'intonation', phonetic: '/ˌɪn.təˈneɪ.ʃən/', meaning: 'Ngữ điệu lên xuống giọng', example: 'Rising intonation is commonly used in yes/no questions.' },
    ],
    quickCheck: {
      question: 'Trọng âm của từ "communication" rơi vào âm tiết nào?',
      options: ['Âm tiết 1 (COM-)', 'Âm tiết 2 (-mu-)', 'Âm tiết 4 (-CA-)', 'Âm tiết 5 (-tion)'],
      answerIndex: 2,
      explanation: 'Từ kết thúc bằng đuôi -tion luôn nhấn trọng âm vào âm tiết đứng ngay trước nó: com-mu-ni-CA-tion.',
    },
  },

  // 8. Pre-Foundation — Bài 2: Câu đơn, câu ghép & Skimming
  '1e500003-0000-0000-0000-000000000002': {
    skill: 'READING',
    bandTarget: 'Band 0 – 4.5',
    summary:
      'Xây nền ngữ pháp câu cốt lõi (S–V–O, liên từ FANBOYS, mệnh đề phụ thuộc) và kỹ thuật đọc lướt Skimming nắm ý chính bài đọc IELTS.',
    objectives: [
      'Viết đúng ngữ pháp câu đơn, câu ghép (and, but, so, yet) và câu phức cơ bản (because, although, when).',
      'Tránh lỗi "Run-on sentence" (ghép 2 mệnh đề chỉ bằng dấu phẩy).',
      'Đọc lướt Skimming 1 bài đọc 600 từ trong 2 phút để nắm chủ đề chính.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Ngữ pháp nền tảng',
        heading: '3 mẫu câu cốt lõi không thể sai ở trình độ Xây gốc',
        bullets: [
          'Câu đơn (Simple): 1 Chủ ngữ + 1 Động từ chính chia đúng thì & số ít/nhiều.',
          'Câu ghép (Compound): Mệnh đề 1 + dấu phẩy + FANBOYS (for, and, nor, but, or, yet, so) + Mệnh đề 2.',
          'Câu phức (Complex): Mệnh đề chính + liên từ phụ thuộc (because, although, if, while) + Mệnh đề phụ.',
        ],
        example: {
          label: 'Sửa lỗi Run-on kinh điển',
          text: 'Sai: "It rained heavily, we stayed at home." → Đúng: "It rained heavily, so we stayed at home." hoặc "Because it rained heavily, we stayed at home."',
          highlight: 'Không bao giờ dùng mỗi dấu phẩy để nối 2 mệnh đề độc lập.',
        },
        narration:
          'Master simple, compound, and complex sentences first to avoid comma splices and sentence fragments.',
      },
      {
        startSec: 340,
        tag: 'Kỹ thuật Skimming',
        heading: 'Đọc lướt lấy ý chính mà không dịch từng chữ',
        bullets: [
          'Bước 1: Đọc Tiêu đề (Title) + Tiêu đề phụ (Subtitle) để định hình chủ đề.',
          'Bước 2: Đọc câu đầu tiên của từng đoạn văn — nơi tác giả giới thiệu ý trọng tâm.',
          'Bước 3: Bỏ qua từ mới không ảnh hưởng ý chung; tập trung vào danh từ và động từ chính.',
        ],
      },
      {
        startSec: 660,
        tag: 'Kỹ thuật Scanning',
        heading: 'Quét mắt siêu tốc tìm số liệu, tên riêng & năm',
        bullets: [
          'Đưa mắt theo hình chữ Z để tìm con số, chữ viết hoa, phần trăm (%) trong bài.',
          'Khi thấy vị trí từ khóa, dừng lại đọc chậm và kỹ câu chứa từ khóa đó để chốt đáp án.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Quy tắc FANBOYS nối câu ghép chuẩn xác',
        body: 'Ghi nhớ 7 liên từ kết hợp F-A-N-B-O-Y-S (For, And, Nor, But, Or, Yet, So). Khi nối hai câu đầy đủ S+V, đặt dấu phẩy trước liên từ.',
        tips: [
          'Không dùng đồng thời cả "Although" và "but" trong cùng một câu (chỉ chọn 1 trong 2).',
          'Không dùng đồng thời cả "Because" và "so" trong cùng một câu.',
          'Kiểm tra sự hòa hợp chủ ngữ – động từ: "Learning English IS important" (không dùng ARE).',
        ],
      },
    ],
    vocab: [
      { term: 'skimming', phonetic: '/ˈskɪm.ɪŋ/', meaning: 'Đọc lướt lấy ý chính', example: 'Skimming helps you grasp the structure of a passage in two minutes.' },
      { term: 'scanning', phonetic: '/ˈskæn.ɪŋ/', meaning: 'Đọc quét tìm thông tin chi tiết', example: 'Use scanning to locate dates, names, and figures quickly.' },
      { term: 'conjunction', phonetic: '/kənˈdʒʌŋk.ʃən/', meaning: 'Liên từ nối câu', example: 'Coordinating conjunctions join two independent clauses.' },
    ],
    quickCheck: {
      question: 'Câu nào sau đây ĐÚNG ngữ pháp tiếng Anh?',
      options: [
        'Although the test was difficult, but she passed it.',
        'Because he studied hard, so he got Band 7.0.',
        'Although the test was difficult, she passed it.',
        'The test was difficult, she passed it.',
      ],
      answerIndex: 2,
      explanation: 'Trong tiếng Anh không dùng cặp "Although... but" hay "Because... so" và không nối 2 mệnh đề độc lập chỉ bằng dấu phẩy.',
    },
  },

  // 9. Pre-Foundation — Bài 3: Mở rộng câu trả lời Speaking Part 1
  '1e500003-0000-0000-0000-000000000003': {
    skill: 'SPEAKING',
    bandTarget: 'Band 4.0 – 5.5',
    summary:
      'Xây dựng phản xạ trả lời tự tin cho các chủ đề quen thuộc nhất trong Speaking Part 1: Study/Work, Hobbies, Food, Music và Weather.',
    objectives: [
      'Hình thành thói quen nói thành câu đầy đủ chủ ngữ – vị ngữ thay vì trả lời từ đơn lẻ.',
      'Nắm 5 cấu trúc mở rộng dễ áp dụng ngay cho người mới (because, especially, whenever, compared to, in the future).',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Phản xạ cơ bản',
        heading: 'Biến câu trả lời 3 từ thành câu trả lời hoàn chỉnh',
        bullets: [
          'Bước 1: Trả lời trực tiếp bằng câu trọn vẹn.',
          'Bước 2: Thêm "because..." để nêu 1 lý do đơn giản.',
          'Bước 3: Thêm "especially when..." hoặc "usually with my friends..." để hoàn thiện ý.',
        ],
        example: {
          label: 'Trước và Sau khi mở rộng',
          text: 'Cụt ý: "Yes, I like music."  →  Đầy đủ: "Yes, I really enjoy listening to acoustic music because it helps me relax after long classes, especially when I\'m commuting home on the bus."',
          highlight: 'Từ vựng rất quen thuộc nhưng câu nói dài, mượt và tự nhiên hơn hẳn.',
        },
        narration:
          'Even with simple vocabulary, adding a reason with because and a situation with especially when doubles your fluency.',
      },
      {
        startSec: 260,
        tag: '5 Chủ đề chắc chắn gặp',
        heading: 'Chuẩn bị ý tưởng nền cho 5 chủ đề cốt lõi Part 1',
        bullets: [
          'Work / Study: Chuyên ngành đang học tại HUST, môn yêu thích, kế hoạch sau tốt nghiệp.',
          'Hometown: Vị trí, đặc sản/khí hậu, điểm thay đổi gần đây.',
          'Daily Routine & Free Time: Thói quen buổi sáng, cách giải trí cuối tuần.',
        ],
      },
      {
        startSec: 500,
        tag: 'Luyện nói mỗi ngày',
        heading: 'Phương pháp ghi âm 3 phút/ngày',
        bullets: [
          'Chọn 3 câu hỏi Part 1 mỗi tối, bật Dictation & Shadowing hoặc Speaking Practice để thu âm.',
          'Nghe lại để tự sửa các lỗi bỏ quên động từ to-be hoặc chia sai thì quá khứ.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Bộ 5 cấu trúc "cứu cánh" cho mọi câu hỏi Part 1',
        body: 'Chỉ cần nhớ 5 khung mở rộng đơn giản sau, bạn sẽ không bao giờ bị bí ý dù gặp chủ đề lạ:',
        tips: [
          'Nêu lý do: "...mainly because it helps me..."',
          'Nêu tần suất: "...probably two or three times a week..."',
          'So sánh quá khứ: "I used to..., but recently I prefer..."',
          'Nêu ngoại lệ: "Generally yes, except when I\'m too busy with exams."',
        ],
      },
    ],
    vocab: [
      { term: 'commute', phonetic: '/kəˈmjuːt/', meaning: 'Đi lại hằng ngày (tới trường/chỗ làm)', example: 'It takes me about twenty minutes to commute to campus.' },
      { term: 'recharge my batteries', phonetic: '/ˌriːˈtʃɑːdʒ maɪ ˈbæt.ər.iz/', meaning: 'Nạp lại năng lượng, nghỉ ngơi', example: 'A short nap helps me recharge my batteries in the afternoon.' },
      { term: 'be keen on', phonetic: '/bi kiːn ɒn/', meaning: 'Rất thích, hứng thú với', example: 'I\'m quite keen on playing badminton with my classmates.' },
    ],
    quickCheck: {
      question: 'Cụm từ nào tự nhiên nhất để thay thế cho câu lặp "I very like..."?',
      options: ['I very much like', 'I\'m really keen on / I really enjoy', 'I am like', 'I liking'],
      answerIndex: 1,
      explanation: 'Trong tiếng Anh không nói "very like"; hãy dùng "really enjoy" hoặc "be really keen on".',
    },
  },

  // 10. IELTS Writing Mastery 6.5+ — Bài 1: Overview Task 1
  '1e500004-0000-0000-0000-000000000001': {
    skill: 'WRITING',
    bandTarget: 'Band 6.5 – 7.5',
    summary:
      'Bí quyết viết đoạn Overview sắc bén cho IELTS Writing Task 1 — yếu tố bắt buộc để vượt ngưỡng Band 6.0 và tiến tới 7.0+ ở tiêu chí Task Achievement.',
    objectives: [
      'Hiểu vì sao thiếu Overview rõ ràng khiến Task Achievement bị chặn tối đa ở Band 5.0.',
      'Nhận diện ngay 2 đặc điểm nổi bật nhất (Xu hướng chung + Giá trị cao nhất/thấp nhất) trong biểu đồ có thời gian và không có thời gian.',
      'Viết đoạn Overview 2 câu hoàn chỉnh KHÔNG chèn số liệu chi tiết.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Quy tắc sống còn',
        heading: 'Overview là trái tim của bài Writing Task 1',
        bullets: [
          'Đặt đoạn Overview ngay sau câu Introduction (đoạn 2) để giám khảo nhìn thấy lập tức.',
          'Bắt đầu rõ ràng bằng: "Overall, it is evident that..." hoặc "Looking at the chart as a whole...".',
          'Tuyệt đối KHÔNG đưa con số phần trăm hay năm chi tiết vào Overview — chỉ nêu bức tranh toàn cảnh.',
        ],
        example: {
          label: 'Overview Band 7.5+ (Line Graph)',
          text: '"Overall, renewable energy consumption witnessed a steady upward trajectory across all four nations, whereas reliance on coal declined markedly. Notably, Germany consistently recorded the highest adoption rate throughout the period."',
          highlight: 'Nêu đủ 2 điểm lớn: Xu hướng tăng/giảm + Đối tượng nổi bật nhất.',
        },
        narration:
          'Your Task 1 overview must summarize the main trends and standout features without citing specific figures.',
      },
      {
        startSec: 340,
        tag: '2 Loại biểu đồ chính',
        heading: 'Chọn ý cho Overview theo dạng Dynamic vs Static',
        bullets: [
          'Biểu đồ có thời gian (Dynamic: Line, Bar, Table nhiều năm): Xu hướng tăng/giảm chung + Sự thay đổi vị trí dẫn đầu.',
          'Biểu đồ tĩnh (Static: Pie, Bar 1 năm): Nhóm chiếm tỷ trọng cao nhất vs thấp nhất + Sự chênh lệch nổi bật.',
        ],
      },
      {
        startSec: 680,
        tag: 'Từ vựng mô tả xu hướng',
        heading: 'Đa dạng hóa động từ & trạng từ tăng giảm',
        bullets: [
          'Tăng mạnh: surge, soar, rocket, climb sharply, experience a steep rise.',
          'Giảm dần: decline gradually, dip slightly, plummet (giảm lao dốc).',
          'Ổn định / Dao động: plateau, remain relatively stable, fluctuate moderately.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Công thức 2 câu cho mọi đoạn Overview Task 1',
        body: 'Câu 1 tổng hợp xu hướng chủ đạo (cái gì tăng, cái gì giảm); Câu 2 chỉ ra điểm nổi bật nhất (đối tượng cao nhất, thấp nhất hoặc có bước nhảy mạnh nhất).',
        tips: [
          'Không dùng "In conclusion" ở cuối Task 1 nếu đã có Overview ở đoạn 2.',
          'Luôn kiểm tra thì động từ khớp với mốc thời gian trên trục hoành (quá khứ dùng Past Simple, dự báo dùng "is projected to").',
        ],
      },
    ],
    vocab: [
      { term: 'upward trajectory', phonetic: '/ˈʌp.wəd trəˈdʒek.tər.i/', meaning: 'Đà tăng trưởng đi lên', example: 'Solar adoption followed a clear upward trajectory after 2015.' },
      { term: 'plateau', phonetic: '/ˈplæt.əʊ/', meaning: 'Chững lại, đi ngang', example: 'Car sales plateaued at roughly 40,000 units per year.' },
      { term: 'outstrip', phonetic: '/ˌaʊtˈstrɪp/', meaning: 'Vượt xa hơn', example: 'Online retail quickly outstripped traditional brick-and-mortar stores.' },
      { term: 'markedly', phonetic: '/ˈmɑː.kɪd.li/', meaning: 'Một cách rõ rệt', example: 'Coal usage fell markedly over the two-decade span.' },
    ],
    quickCheck: {
      question: 'Đặc điểm nào sau đây ĐÚNG với một đoạn Overview đạt Band 7.0+ trong Writing Task 1?',
      options: [
        'Liệt kê chi tiết số liệu của từng năm',
        'Tóm tắt xu hướng chính và đặc điểm nổi bật nhất mà không đưa số liệu chi tiết',
        'Đưa ra ý kiến cá nhân giải thích nguyên nhân số liệu tăng',
        'Chỉ cần viết 1 câu nhắc lại tiêu đề biểu đồ',
      ],
      answerIndex: 1,
      explanation: 'Overview phải nêu rõ xu hướng/đặc điểm nổi bật tổng thể, không liệt kê số liệu lẻ và không suy đoán nguyên nhân ngoài biểu đồ.',
    },
  },

  // 11. IELTS Writing Mastery 6.5+ — Bài 2: So sánh số liệu & Maps (DOCUMENT)
  '1e500004-0000-0000-0000-000000000002': {
    skill: 'WRITING',
    bandTarget: 'Band 6.5 – 7.5',
    summary:
      'Cẩm nang các cấu trúc so sánh số liệu linh hoạt (gấp đôi, cao hơn, chiếm tỷ lệ) và bộ từ vựng mô tả sự thay đổi địa lý trong dạng bài Maps.',
    objectives: [
      'Nắm 5 cấu trúc so sánh số liệu đạt Band 7.0+ thay vì lặp lại "higher than".',
      'Sử dụng thành thạo thể bị động (Passive Voice) và giới từ phương hướng (to the north of, in the southeast corner) cho bài Maps.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'So sánh số liệu',
        heading: '5 cấu trúc so sánh giúp bài Task 1 sắc sảo hơn hẳn',
        bullets: [
          'So sánh gấp bội: "was twice as high as...", "nearly threefold higher than...".',
          'So sánh bằng mệnh đề đối lập: "while / whereas X accounted for 45%, Y stood at only 15%."',
          'Nhấn mạnh vị trí: "followed closely by...", "trailing far behind at...".',
        ],
      },
      {
        startSec: 260,
        tag: 'Mô tả Bản đồ (Maps)',
        heading: 'Bộ động từ vàng miêu tả quy hoạch & đổi mới đô thị',
        bullets: [
          'Phá bỏ & Thay thế: demolished / knocked down to make way for; replaced by.',
          'Mở rộng & Cải tạo: expanded, modernized, converted into, relocated to.',
          'Giữ nguyên: remained unchanged / intact.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Nhóm động từ mô tả Maps theo 4 hành động',
        body: 'Bài Maps đánh giá cao khả năng sử dụng thể bị động và từ chỉ phương hướng chính xác. Chia bản đồ thành 2 khu vực (Bắc/Nam hoặc Đông/Tây) cho Body 1 và Body 2 để người đọc dễ hình dung.',
        tips: [
          'Xây mới: was constructed / erected / established in the northern section.',
          'Thay thế: the old factory was demolished to make way for a residential complex.',
          'Chuyển đổi công năng: the farmland was converted into a public golf course.',
          'Di dời: the entrance was relocated from the west side to the south.',
        ],
      },
      {
        heading: '2. Phân biệt "in the north of" vs "to the north of"',
        body: 'Đây là lỗi giới từ rất thường gặp khi tả bản đồ:',
        tips: [
          '"in the north of the town" = nằm ở phía Bắc BÊN TRONG thị trấn.',
          '"to the north of the river" = nằm ở phía Bắc BÊN NGOÀI (phía trên) con sông.',
          '"adjacent to / opposite / running along" = liền kề / đối diện / chạy dọc theo.',
        ],
      },
    ],
    vocab: [
      { term: 'make way for', phonetic: '/meɪk weɪ fɔːr/', meaning: 'Nhường chỗ cho (công trình mới)', example: 'Several warehouses were cleared to make way for a modern marina.' },
      { term: 'convert into', phonetic: '/kənˈvɜːt ˈɪn.tuː/', meaning: 'Chuyển đổi công năng thành', example: 'The historic station was converted into an art gallery.' },
      { term: 'adjacent to', phonetic: '/əˈdʒeɪ.sənt tuː/', meaning: 'Nằm liền kề với', example: 'A new car park was built adjacent to the main entrance.' },
      { term: 'account for', phonetic: '/əˈkaʊnt fɔːr/', meaning: 'Chiếm (tỷ trọng bao nhiêu %)', example: 'Transport accounted for nearly a third of total emissions.' },
    ],
    quickCheck: {
      question: 'Cụm từ nào diễn đạt chính xác việc "nhà máy cũ bị phá dỡ để xây công viên"?',
      options: [
        'The old factory demolished to build a park.',
        'The old factory was demolished to make way for a park.',
        'The old factory was remained unchanged into a park.',
        'A park was demolished for the old factory.',
      ],
      answerIndex: 1,
      explanation: 'Công trình chịu tác động phá dỡ phải dùng thể bị động "was demolished" kết hợp cụm "to make way for".',
    },
  },

  // 12. IELTS Writing Mastery 6.5+ — Bài 3: Lập dàn ý Task 2 trong 5 phút bằng PEEL
  '1e500004-0000-0000-0000-000000000003': {
    skill: 'WRITING',
    bandTarget: 'Band 6.5 – 7.5+',
    summary:
      'Kỹ thuật lập dàn ý siêu tốc trong 5 phút bằng mô hình PEEL giúp bài luận Writing Task 2 không bao giờ bị lạc đề, lặp ý hay thiếu chiều sâu.',
    objectives: [
      'Phân rã đề bài thành 3 phần: Chủ đề rộng – Khía cạnh hẹp – Yêu cầu câu hỏi.',
      'Triển khai khung PEEL hoàn chỉnh cho mỗi đoạn thân bài trước khi bắt đầu gõ chữ.',
      'Biết cách đưa ví dụ thực tế ngắn gọn nhưng giàu sức nặng lập luận.',
    ],
    slides: [
      {
        startSec: 0,
        tag: '5 Phút Lập Dàn Ý',
        heading: 'Tại sao lập dàn ý 5 phút lại giúp viết nhanh hơn?',
        bullets: [
          'Viết thẳng không dàn ý dễ dẫn đến bí từ giữa chừng, ý chồng chéo và mất thời gian xóa sửa.',
          'Một dàn ý tốt chỉ cần 6–8 gạch đầu dòng bằng cụm từ khóa (không viết cả câu).',
          'Xác định sẵn 2 luận điểm khác biệt rõ ràng cho Body 1 và Body 2.',
        ],
        narration:
          'Spending five minutes planning your PEEL outline prevents writer block and guarantees a coherent Band 7 essay.',
      },
      {
        startSec: 360,
        tag: 'Mô hình PEEL',
        heading: 'Giải phẫu 1 đoạn văn Band 7.5 theo 4 tầng PEEL',
        bullets: [
          'P (Point): Câu chủ đề khái quát 1 ý chính.',
          'E (Explain): Phân tích chuỗi nhân quả ("This is primarily because... Consequently...").',
          'E (Example): Dẫn chứng cụ thể minh họa cơ chế vừa giải thích.',
          'L (Link): Chốt lại ý nghĩa đối với câu hỏi đề bài.',
        ],
        example: {
          label: 'Ví dụ PEEL (Chủ đề Giáo dục trực tuyến)',
          text: 'P: Online platforms democratize higher education. → E: Students in remote areas can access lectures from top universities without relocation costs. → E: Platforms like Coursera enable learners worldwide to earn recognized certificates. → L: Thus, digital learning narrows socioeconomic gaps.',
          highlight: 'Mỗi câu đảm nhiệm đúng 1 vai trò logic, không câu nào thừa.',
        },
      },
      {
        startSec: 760,
        tag: 'Tránh lỗi lạc đề',
        heading: 'Kiểm tra "Độ khớp đề" trước khi viết',
        bullets: [
          'Nếu đề hỏi "Discuss BOTH views and give your opinion": Body 1 nêu View A, Body 2 nêu View B + khẳng định rõ quan điểm của bạn.',
          'Tránh liệt kê 4–5 ý hời hợt trong 1 đoạn; 1–2 ý giải thích sâu luôn đạt điểm cao hơn.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Ma trận Brainstorm nhanh theo 5 góc nhìn',
        body: 'Khi gặp đề khó chưa nghĩ ra ý, hãy quét nhanh qua 5 lăng kính sau để tìm luận điểm ngay lập tức:',
        tips: [
          'Kinh tế (Economic): chi phí, năng suất, việc làm, ngân sách.',
          'Xã hội (Social): bình đẳng, kết nối cộng đồng, an toàn.',
          'Sức khỏe & Tâm lý (Health): áp lực, cân bằng cuộc sống, lối sống tĩnh tại.',
          'Công nghệ & Giáo dục (Tech/Edu): tiếp cận tri thức, kỹ năng tương lai.',
          'Môi trường (Environmental): khí thải, tài nguyên bền vững.',
        ],
      },
    ],
    vocab: [
      { term: 'democratize', phonetic: '/dɪˈmɒk.rə.taɪz/', meaning: 'Phổ cập hóa (ai cũng tiếp cận được)', example: 'Open-access courses have democratized university-level education.' },
      { term: 'socioeconomic', phonetic: '/ˌsəʊ.si.əʊˌiː.kəˈnɒm.ɪk/', meaning: 'Kinh tế – xã hội', example: 'Scholarships help bridge socioeconomic disparities.' },
      { term: 'consequently', phonetic: '/ˈkɒn.sɪ.kwənt.li/', meaning: 'Hệ quả là', example: 'Tuition has risen sharply; consequently, student debt is growing.' },
    ],
    quickCheck: {
      question: 'Trong đoạn thân bài IELTS Writing Task 2, chiến lược nào mang lại điểm Task Response cao hơn?',
      options: [
        'Liệt kê thật nhiều (5–6) ý tưởng ngắn trong một đoạn',
        'Chọn 1–2 luận điểm rõ ràng và giải thích sâu theo khung PEEL kèm ví dụ cụ thể',
        'Dùng thật nhiều từ vựng hiếm dù chưa chắc nghĩa',
        'Viết càng dài càng tốt trên 500 từ',
      ],
      answerIndex: 1,
      explanation: 'Giám khảo IELTS đánh giá cao sự phát triển ý sâu sắc, có giải thích và dẫn chứng (fully extended & supported ideas).',
    },
  },

  // 13. Speaking Fluency Lab — Bài 1: Part 2 Cue Card 2 phút
  '1e500005-0000-0000-0000-000000000001': {
    skill: 'SPEAKING',
    bandTarget: 'Band 6.5 – 7.5',
    summary:
      'Chiến thuật tận dụng 1 phút chuẩn bị và khung kể chuyện PPF (Past – Present – Future) để nói trọn vẹn 2 phút Part 2 Cue Card không bị đứng hình.',
    objectives: [
      'Ghi chú siêu tốc 4 nhánh từ khóa trong đúng 60 giây chuẩn bị.',
      'Áp dụng cấu trúc mở bài – bối cảnh – cao trào – cảm xúc/tương lai để nói mượt đủ 2 phút.',
      'Gắn tự nhiên các thành ngữ và từ nối kể chuyện (Looking back, What struck me most was...).',
    ],
    slides: [
      {
        startSec: 0,
        tag: '60 giây chuẩn bị',
        heading: 'Ghi từ khóa theo 4 ô — Đừng viết cả câu!',
        bullets: [
          'Chia giấy nháp thành 4 góc theo 4 gợi ý trên Cue Card: Who/What · When/Where · Details/Story · Why/Feelings.',
          'Ghi sẵn 3–4 cụm từ vựng đắt giá (collocations) để chủ động chèn vào lúc nói.',
          'Dành 5 giây cuối nhẩm câu mở đầu thật mượt để tạo đà tự tin.',
        ],
        narration:
          'During your one-minute preparation, jot down vivid keywords and three Band 7 collocations instead of full sentences.',
      },
      {
        startSec: 300,
        tag: 'Khung kể chuyện PPF',
        heading: 'Bí quyết kéo dài bài nói tự nhiên đủ 2 phút',
        bullets: [
          'Past (Bối cảnh): Kể lại hoàn cảnh dẫn đến sự kiện / người / đồ vật đó.',
          'Present (Chi tiết & Cao trào): Mô tả cụ thể điều gì đã xảy ra, cảm xúc lúc đó ra sao (chiếm 50% thời lượng).',
          'Future / Reflection (Suy ngẫm): Bài học rút ra hoặc mong muốn trong tương lai.',
        ],
        example: {
          label: 'Mở bài Part 2 ấn tượng',
          text: '"I\'d like to talk about a memorable technical project I built during my junior year at university, which completely reshaped how I approach problem-solving."',
          highlight: 'Dùng mệnh đề quan hệ không xác định ", which completely reshaped..." ngay câu đầu!',
        },
      },
      {
        startSec: 600,
        tag: 'Giữ nhịp Fluency',
        heading: 'Xử lý tình huống khi nói đến 1 phút 30 giây đã hết ý',
        bullets: [
          'Mở rộng bằng cảm nhận cá nhân: "Looking back on that experience, I realize how valuable it was..."',
          'So sánh với hiện tại hoặc liên hệ tương lai: "If I ever get the chance again, I would definitely..."',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Nguyên tắc "Nhóm 4 chủ đề lớn" (Story Recycling)',
        body: 'Hàng trăm đề Part 2 thực chất chỉ xoay quanh 4 trục lớn: Con người (Person), Địa điểm (Place), Sự kiện/Trải nghiệm (Event), Đồ vật/Sản phẩm (Object). Bạn có thể chuẩn bị sẵn 6–8 câu chuyện thật giàu chi tiết để linh hoạt xoay cho mọi đề.',
        tips: [
          'Luôn bám vào câu chuyện thật của chính bạn — cảm xúc thật giúp ngữ điệu tự nhiên hơn nhiều.',
          'Không cần nói theo đúng thứ tự gạch đầu dòng trên thẻ, miễn là bao quát trọn vẹn câu chuyện.',
        ],
      },
    ],
    vocab: [
      { term: 'memorable', phonetic: '/ˈmem.ər.ə.bəl/', meaning: 'Đáng nhớ, khó quên', example: 'It was by far the most memorable trip of my student life.' },
      { term: 'what struck me most', phonetic: '/wɒt strʌk mi məʊst/', meaning: 'Điều gây ấn tượng mạnh nhất với tôi', example: 'What struck me most was the warmth of the local hosts.' },
      { term: 'looking back', phonetic: '/ˈlʊk.ɪŋ bæk/', meaning: 'Nhìn lại (quá khứ)', example: 'Looking back, that setback taught me real resilience.' },
    ],
    quickCheck: {
      question: 'Trong 1 phút chuẩn bị của Speaking Part 2, cách ghi chú nào hiệu quả nhất?',
      options: [
        'Cố gắng viết trọn vẹn thành đoạn văn để đọc lại',
        'Ghi các cụm từ khóa ngắn + 3–4 collocations đắt giá theo cấu trúc bối cảnh → chi tiết → cảm xúc',
        'Không cần ghi chú gì cả',
        'Chỉ chép lại đề bài từ Cue Card',
      ],
      answerIndex: 1,
      explanation: 'Ghi từ khóa ngắn giúp bạn giữ giao tiếp mắt tự nhiên và chủ động dùng được từ vựng mục tiêu mà không bị đọc vẹt.',
    },
  },

  // 14. Speaking Fluency Lab — Bài 2: Part 3 Tư duy phản biện
  '1e500005-0000-0000-0000-000000000002': {
    skill: 'SPEAKING',
    bandTarget: 'Band 7.0 – 8.0',
    summary:
      'Chuyển từ tư duy kể chuyện cá nhân (Part 1–2) sang phân tích xã hội đa chiều (Part 3) với cụm liên từ học thuật và lập luận 2 mặt.',
    objectives: [
      'Trả lời câu hỏi trừu tượng Part 3 theo góc nhìn cộng đồng/xã hội thay vì chỉ nói "I think...".',
      'Áp dụng khung phân tích 2 chiều (On the one hand... On the other hand...) và câu điều kiện giả định.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Tư duy Part 3',
        heading: 'Khác biệt lớn nhất giữa Part 1 và Part 3',
        bullets: [
          'Part 1 hỏi về BẠN ("Do you like...?") → Part 3 hỏi về XÃ HỘI ("How has technology changed how people learn?").',
          'Độ dài lý tưởng: 4–6 câu (30–45 giây), có lập luận, hệ quả và ví dụ vĩ mô.',
        ],
        narration:
          'In Speaking Part 3, shift from personal stories to broader societal analysis using balanced arguments.',
      },
      {
        startSec: 340,
        tag: 'Công thức 2 chiều',
        heading: 'Lập luận cân bằng đạt Band 7.5+ Fluency & Coherence',
        bullets: [
          'Mở góc nhìn: "It really depends on the context..." / "Broadly speaking, there are two sides to this..."',
          'Mặt tích cực: "On the one hand, AI tools streamline..."',
          'Mặt hạn chế / Điều kiện: "Having said that, if students rely too heavily on them..."',
        ],
        example: {
          label: 'Câu trả lời mẫu Band 7.5+',
          text: '"Broadly speaking, AI has made personalized learning far more accessible. On the one hand, learners receive instant feedback on their writing and pronunciation. Having said that, human teachers remain irreplaceable when it comes to emotional motivation and nuanced mentoring."',
          highlight: 'Sử dụng tự nhiên "Broadly speaking", "Having said that", "irreplaceable".',
        },
      },
      {
        startSec: 700,
        tag: 'Ngữ pháp nâng Band',
        heading: 'Chèn câu điều kiện loại 2 & phỏng đoán tương lai',
        bullets: [
          'Dùng câu điều kiện: "Were schools to integrate AI ethically, students would..."',
          'Phỏng đoán tương lai: "In all likelihood...", "It\'s quite conceivable that...".',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. 4 dạng câu hỏi Part 3 thường gặp nhất',
        body: 'Giám khảo thường khai thác 4 kiểu câu hỏi sau để đo khả năng lập luận ngôn ngữ bậc cao:',
        tips: [
          'So sánh Quá khứ vs Hiện tại (How has X changed over the past 20 years?).',
          'Dự đoán Tương lai (Do you think X will disappear in the future?).',
          'Nguyên nhân & Giải pháp (Why do people prefer X? What should governments do?).',
          'Đánh giá Ưu / Nhược điểm (Is it a positive or negative development?).',
        ],
      },
    ],
    vocab: [
      { term: 'having said that', phonetic: '/ˈhæv.ɪŋ sed ðæt/', meaning: 'Tuy nhiên, nói đi cũng phải nói lại', example: 'Remote work cuts commuting costs. Having said that, it can blur work-life boundaries.' },
      { term: 'irreplaceable', phonetic: '/ˌɪr.ɪˈpleɪ.sə.bəl/', meaning: 'Không thể thay thế', example: 'Face-to-face mentorship remains irreplaceable for young learners.' },
      { term: 'double-edged sword', phonetic: '/ˌdʌb.əl.edʒd ˈsɔːd/', meaning: 'Con dao hai lưỡi', example: 'Social media is a double-edged sword for teenagers.' },
    ],
    quickCheck: {
      question: 'Trong IELTS Speaking Part 3, khi câu hỏi quá khó và cần thêm 2 giây suy nghĩ, cách xử lý nào tốt nhất?',
      options: [
        'Im lặng hoàn toàn 10 giây không nói gì',
        'Dùng cụm câu giờ tự nhiên như "That\'s a tricky question; I haven\'t really thought about it before, but I suppose..."',
        'Nói "I don\'t know" và dừng lại',
        'Chuyển sang kể câu chuyện cá nhân không liên quan',
      ],
      answerIndex: 1,
      explanation: 'Các cụm dẫn nhập tự nhiên giúp duy trì mạch trôi chảy (Fluency) giống người bản xứ khi xử lý câu hỏi phức tạp.',
    },
  },

  // 15. Academic Reading 7.0-8.0+ — Bài 1: 5 bẫy TFNG nâng cao
  '1e500006-0000-0000-0000-000000000001': {
    skill: 'READING',
    bandTarget: 'Band 7.0 – 8.0+',
    summary:
      'Phân tích chuyên sâu 5 cái bẫy tinh vi nhất của dạng True/False/Not Given và Yes/No/Not Given ở Passage 2 & Passage 3 trình độ 7.0 – 8.0+.',
    objectives: [
      'Nhận diện 5 bẫy nâng cao: Đảo chiều nhân quả, Đánh tráo chủ thể, Phủ định kép/ẩn, So sánh thiếu vế, và Phỏng đoán vs Sự thật.',
      'Phân biệt sắc thái quan điểm tác giả (Claims / Assumptions) trong dạng Yes/No/Not Given.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Bẫy 1 & 2',
        heading: 'Đánh tráo Chủ thể & Đảo ngược Nhân – Quả',
        bullets: [
          'Bẫy Chủ thể: Bài đọc nói "Nhóm A phát hiện ra X", đề hỏi "Nhóm B phát hiện ra X" → FALSE.',
          'Bẫy Nhân – Quả: Bài đọc nói "A dẫn đến B", đề hỏi "B gây ra A" → FALSE (đảo chiều).',
        ],
        narration:
          'At Band 7 and above, TFNG distractors frequently swap cause and effect or attribute a claim to the wrong researcher.',
      },
      {
        startSec: 360,
        tag: 'Bẫy 3 & 4',
        heading: 'Phủ định ẩn (Implicit Negation) & Từ hạn định C1',
        bullets: [
          'Phủ định ẩn không dùng "not": dùng "rarely", "hardly", "fail to", "little evidence", "skeptical of", "far from".',
          'Ví dụ: "There is little evidence that X works" nghĩa là gần như KHÔNG có bằng chứng (khác hẳn "a little evidence").',
        ],
        example: {
          label: 'Bẫy "little" vs "a little"',
          text: 'Bài đọc: "Little research has been conducted..." → Đề: "Extensive studies have examined..."',
          highlight: 'Đáp án: FALSE — "little" mang nghĩa phủ định (rất ít, hầu như không có).',
        },
      },
      {
        startSec: 720,
        tag: 'Bẫy 5 · YNNG',
        heading: 'Phân biệt Sự thật (Fact) vs Ý kiến tác giả (Writer\'s View)',
        bullets: [
          'Trong Yes/No/Not Given, cần kiểm tra xem câu nói đó là quan điểm của TÁC GIẢ hay chỉ là tác giả đang trích dẫn lại ý kiến của người khác để phản bác.',
          'Chú ý các động từ thể hiện thái độ: argue, claim, dismiss, overestimate, rightly point out.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Kỹ thuật gạch chân "Cụm xác minh" (Verification Target)',
        body: 'Trong một câu hỏi dài 18–20 từ ở Passage 3, chỉ có khoảng 3–4 từ là phần quyết định câu đó đúng hay sai (thường là động từ thái độ, từ so sánh hoặc mệnh đề lý do). Hãy tách câu thành Phần nền (để định vị) và Phần xác minh (để phán xét).',
        tips: [
          'Đừng thấy phần nền khớp 100% mà vội khoanh TRUE — hãy kiểm tra kỹ phần xác minh ở cuối câu.',
          'Với cặp câu đối lập: chú ý các tiền tố phủ định ẩn (un-, dis-, mis-, counter-).',
        ],
      },
    ],
    vocab: [
      { term: 'skeptical', phonetic: '/ˈskep.tɪ.kəl/', meaning: 'Hoài nghi, chưa tin vào giả thuyết', example: 'Many neuroscientists remain skeptical about brain-training apps.' },
      { term: 'attributable to', phonetic: '/əˈtrɪb.jʊ.tə.bəl tuː/', meaning: 'Do nguyên nhân từ', example: 'The drop in yield was largely attributable to soil salinity.' },
      { term: 'dismiss', phonetic: '/dɪˈsmɪs/', meaning: 'Bác bỏ (một ý tưởng/giả thuyết)', example: 'The author dismisses the notion that automation eliminates all jobs.' },
    ],
    quickCheck: {
      question: 'Bài đọc viết: "Critics have been quick to dismiss the theory, yet recent trials lend weight to it." Quan điểm của tác giả đối với giả thuyết này là gì?',
      options: ['Bác bỏ hoàn toàn', 'Ủng hộ / thấy có cơ sở mới ủng hộ giả thuyết', 'Không đề cập', 'Cho rằng thử nghiệm gần đây thất bại'],
      answerIndex: 1,
      explanation: 'Từ chuyển hướng "yet" + cụm "lend weight to it" (củng cố sức nặng cho giả thuyết) cho thấy bằng chứng mới ủng hộ giả thuyết.',
    },
  },

  // 16. Academic Reading 7.0-8.0+ — Bài 2: Matching Headings & Paraphrase C1 (DOCUMENT)
  '1e500006-0000-0000-0000-000000000002': {
    skill: 'READING',
    bandTarget: 'Band 7.0 – 8.0+',
    summary:
      'Làm chủ kỹ thuật giải mã Paraphrase học thuật trình độ C1–C2 (danh từ hóa, hoán đổi chủ động – bị động, từ trừu tượng) cho Matching Headings & Summary Completion.',
    objectives: [
      'Nhận diện nhanh phép Danh từ hóa (Nominalization) biến mệnh đề bài đọc thành cụm danh từ ngắn trong tiêu đề.',
      'Giải quyết các đoạn văn không có câu chủ đề rõ ràng bằng kỹ thuật tổng hợp từ khóa lặp (Lexical Chains).',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Paraphrase C1',
        heading: 'Giải mã phép Danh từ hóa trong tiêu đề học thuật',
        bullets: [
          'Bài đọc mô tả cụ thể: "People began moving from villages to cities in search of factory jobs."',
          'Heading C1 tóm gọn: "The drivers behind rapid urbanization."',
          'Luyện nối ý cụ thể (ví dụ trong đoạn) lên khái niệm bao quát (tên nhóm trừu tượng trong Heading).',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Kỹ thuật Lexical Chain (Chuỗi từ vựng lặp) cho đoạn văn khó',
        body: 'Ở Band 7.5–8.0+, nhiều đoạn văn không có 1 câu chủ đề duy nhất. Thay vào đó, ý chính hiện lên qua chuỗi các từ thuộc cùng một trường nghĩa xuất hiện xuyên suốt đoạn.',
        tips: [
          'Ví dụ thấy chuỗi: "funding, budget, investment, revenue, financial viability" → Ý chính chắc chắn xoay quanh yếu tố Tài chính (Financial aspect).',
          'Nếu nửa đầu đoạn khen và nửa sau dùng "Nevertheless" để chê → Tìm Heading có sắc thái hai mặt hoặc cảnh báo (reservations, limitations, mixed outcomes).',
        ],
      },
      {
        heading: '2. Bảng chuyển đổi từ vựng cụ thể → khái niệm trừu tượng hay gặp',
        body: 'Ghi nhớ nhóm từ trừu tượng xuất hiện dày đặc trong danh sách Headings:',
        tips: [
          'unexpected outcome / unforeseen consequence = kết quả bất ngờ ngoài dự tính.',
          'a shift in perspective / paradigm shift = sự thay đổi cách nhìn nhận.',
          'practical applications = ứng dụng thực tiễn (trong y học, công nghiệp...).',
          'methodological flaws = lỗ hổng trong phương pháp nghiên cứu.',
        ],
      },
    ],
    vocab: [
      { term: 'paradigm shift', phonetic: '/ˈpær.ə.daɪm ʃɪft/', meaning: 'Sự thay đổi hoàn toàn hệ tư duy', example: 'Quantum computing could trigger a paradigm shift in cryptography.' },
      { term: 'unforeseen', phonetic: '/ˌʌn.fɔːˈsiːn/', meaning: 'Không lường trước được', example: 'Introducing non-native species often produces unforeseen ecological consequences.' },
      { term: 'viable', phonetic: '/ˈvaɪ.ə.bəl/', meaning: 'Khả thi, có thể duy trì lâu dài', example: 'Battery storage is now a commercially viable alternative.' },
    ],
    quickCheck: {
      question: 'Một đoạn văn lần lượt nhắc tới "sample size was too small", "lack of control group", và "measurement bias". Tiêu đề C1 nào khớp nhất?',
      options: ['Historical background', 'Methodological flaws in the study', 'Financial incentives', 'Public reaction'],
      answerIndex: 1,
      explanation: 'Cả 3 chi tiết (cỡ mẫu nhỏ, thiếu nhóm đối chứng, sai lệch đo) đều thuộc nhóm khái niệm trừu tượng "methodological flaws" (lỗ hổng phương pháp).',
    },
  },

  // 17. Listening 7.5+ — Bài 1: Distractors Section 3
  '1e500007-0000-0000-0000-000000000001': {
    skill: 'LISTENING',
    bandTarget: 'Band 7.5+',
    summary:
      'Làm chủ IELTS Listening Section 3 (thảo luận học thuật giữa 2 sinh viên và giảng viên): theo kịp tốc độ tranh luận, bắt chính xác thái độ đồng thuận và bẫy sửa ý.',
    objectives: [
      'Phân biệt vai trò và giọng nói của từng nhân vật ngay từ 15 giây giới thiệu đầu tiên.',
      'Nhận biết các tín hiệu phản bác tinh tế kiểu học thuật ("Fair point, though...", "I wouldn\'t go that far...").',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Bản chất Section 3',
        heading: 'Đọc câu hỏi để biết BẠN CẦN NGHE AI đồng ý với AI',
        bullets: [
          'Đề hỏi "What do BOTH students agree on?" → Chỉ chọn phương án CẢ HAI cùng xác nhận.',
          'Đề hỏi "What does the TUTOR suggest?" → Bỏ qua ý kiến của sinh viên nếu giảng viên không tán thành.',
        ],
        narration:
          'In Section 3 academic discussions, always verify whose opinion the question asks for—the tutor, one student, or both.',
      },
      {
        startSec: 320,
        tag: 'Tín hiệu đồng ý / bác bỏ C1',
        heading: 'Giải mã sắc thái ngữ điệu & từ nối học thuật',
        bullets: [
          'Đồng thuận thật: "Spot on", "I\'m with you on that", "You\'ve got a point there".',
          'Bác bỏ lịch sự: "That\'s all very well, but...", "I see where you\'re coming from, however...".',
        ],
        example: {
          label: 'Bẫy bác bỏ lịch sự',
          text: 'Student A: "Should we include the 1990 dataset?" — Tutor: "I see why it\'s tempting, yet it would make the scope far too broad."',
          highlight: 'Giảng viên từ chối khéo → KHÔNG đưa tập dữ liệu 1990 vào.',
        },
      },
      {
        startSec: 650,
        tag: 'Quản lý nhịp đọc',
        heading: 'Đọc trước thân câu hỏi (Stem) trước khi đọc A/B/C',
        bullets: [
          'Trong thời gian nghỉ, gạch chân từ khóa của phần câu hỏi chính trước để không bị lạc câu.',
          'Rút gọn mỗi đáp án A/B/C thành 2–3 từ khóa khác biệt nhau nhất.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Chiến thuật xử lý câu hỏi Matching (Phân công / Đánh giá)',
        body: 'Trong Section 3, dạng nối ý (VD: nối từng phần dự án với quyết định Keep / Revise / Omit) diễn ra rất nhanh. Hãy tập trung 100% vào danh sách bên trái (theo đúng thứ tự băng đọc) và ghi chữ cái A/B/C tương ứng.',
        tips: [
          'Các lựa chọn A/B/C trong hộp thường bị paraphrase rất mạnh.',
          'Ghi nháp ký hiệu ngắn ngay cạnh từng mục khi nghe, đừng chờ cuối đoạn mới nhớ lại.',
        ],
      },
    ],
    vocab: [
      { term: 'scope', phonetic: '/skəʊp/', meaning: 'Phạm vi nghiên cứu', example: 'You need to narrow down the scope of your literature review.' },
      { term: 'spot on', phonetic: '/ˌspɒt ˈɒn/', meaning: 'Hoàn toàn chính xác', example: 'Your analysis of the questionnaire bias is spot on.' },
      { term: 'overhaul', phonetic: '/ˈəʊ.və.hɔːl/', meaning: 'Sửa đổi toàn diện', example: 'The methodology section requires a complete overhaul.' },
    ],
    quickCheck: {
      question: 'Trong hội thoại Section 3, cụm "I see where you\'re coming from, though..." thường báo hiệu điều gì?',
      options: [
        'Người nói đồng ý hoàn toàn 100%',
        'Người nói sắp đưa ra lý do phản bác hoặc điều chỉnh ý kiến trước đó',
        'Hội thoại đã kết thúc',
        'Người nói không hiểu câu hỏi',
      ],
      answerIndex: 1,
      explanation: 'Đây là cấu trúc phản bác lịch sự rất phổ biến trong môi trường học thuật Anh – Úc.',
    },
  },

  // 18. Listening 7.5+ — Bài 2: Signposting Section 4
  '1e500007-0000-0000-0000-000000000002': {
    skill: 'LISTENING',
    bandTarget: 'Band 7.5 – 8.5',
    summary:
      'Sử dụng bản đồ từ chỉ dẫn (Signposting Language) để theo sát bài giảng đại học kéo dài không ngắt quãng trong IELTS Listening Section 4.',
    objectives: [
      'Nhận diện 5 nhóm Signposting: Mở mục mới, Liệt kê, Đưa ví dụ, Chuyển hướng đối lập, và Nhấn mạnh kết luận.',
      'Giữ vững nhịp điền từ xuyên suốt 10 câu liên tiếp mà không bị "rơi nhịp" ở giữa bài.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Đặc thù Section 4',
        heading: '10 câu liên tiếp không nghỉ giữa chừng',
        bullets: [
          'Section 4 là bài giảng học thuật 1 người nói — KHÔNG có khoảng dừng giữa câu 35 và 36.',
          'Các tiêu đề phụ (Subheadings) in đậm trên tờ đề chính là "biển chỉ đường" khớp với lời giảng.',
        ],
        narration:
          'Section 4 has no mid-section break, so use bold subheadings and signposting phrases to track the lecturer effortlessly.',
      },
      {
        startSec: 360,
        tag: '5 Nhóm Signposting',
        heading: 'Bắt tín hiệu chuyển mục ngay khi giảng viên mở lời',
        bullets: [
          'Chuyển mục mới: "Turning now to...", "Let\'s move on to consider...", "Another key factor is...".',
          'Nhấn mạnh đáp án: "Crucially...", "What is particularly striking is...", "This is known as...".',
          'Đưa ví dụ: "Take the case of...", "To illustrate this...".',
        ],
        example: {
          label: 'Dấu hiệu chuyển sang câu tiếp theo',
          text: '"Having examined the environmental benefits, I\'d now like to turn to the economic challenges..."',
          highlight: 'Mắt bạn phải lập tức nhảy xuống mục "Economic challenges" trên đề thi.',
        },
      },
      {
        startSec: 740,
        tag: 'Chính xác tuyệt đối',
        heading: 'Nghe chuẩn chính tả thuật ngữ & âm nối (Connected Speech)',
        bullets: [
          'Đáp án Section 4 chủ yếu là Danh từ học thuật phổ thông (erosion, migration, nutrition, insulation).',
          'Chú ý cấu trúc bị động và đảo ngữ trong bài giảng — đáp án có thể xuất hiện TRƯỚC từ khóa trên đề.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Xử lý trường hợp lỡ mất 1 câu giữa Section 4',
        body: 'Sai lầm lớn nhất ở Section 4 là tiếc 1 câu bị lỡ và dừng lại cố nhớ, dẫn tới mất luôn 3–4 câu phía sau theo hiệu ứng domino.',
        tips: [
          'Luôn nhìn trước 2 câu (câu hiện tại + câu kế tiếp).',
          'Nếu nghe thấy từ khóa hoặc tiêu đề của câu kế tiếp → Bỏ qua câu cũ ngay lập tức, bám theo mạch bài giảng rồi đoán logic sau.',
        ],
      },
    ],
    vocab: [
      { term: 'signposting', phonetic: '/ˈsaɪn.pəʊs.tɪŋ/', meaning: 'Ngôn ngữ chỉ dẫn bố cục bài nói', example: 'Good lecturers use clear signposting to transition between topics.' },
      { term: 'erosion', phonetic: '/ɪˈrəʊ.ʒən/', meaning: 'Sự xói mòn', example: 'Coastal erosion threatens several historic settlements.' },
      { term: 'insulation', phonetic: '/ˌɪn.sjʊˈleɪ.ʃən/', meaning: 'Vật liệu / lớp cách nhiệt', example: 'Improved thermal insulation cuts heating demand dramatically.' },
    ],
    quickCheck: {
      question: 'Khi nghe giảng viên nói "Having looked at the causes, let\'s now turn to long-term consequences", bạn nên làm gì?',
      options: [
        'Quay lại kiểm tra mục Causes',
        'Di chuyển mắt ngay xuống tiêu đề phụ Consequences trên tờ đề',
        'Dừng ghi chép để chờ hết bài',
        'Ghi cụm từ "long-term" vào đáp án',
      ],
      answerIndex: 1,
      explanation: '"let\'s now turn to..." là tín hiệu signposting chuyển hẳn sang mục tiếp theo của bài giảng.',
    },
  },

  // 19. Intensive 7.5-8.5+ — Bài 1: Listening Band 8.0+
  '1e500008-0000-0000-0000-000000000001': {
    skill: 'LISTENING',
    bandTarget: 'Band 8.0 – 8.5+',
    summary:
      'Chiến lược đạt 36–39/40 câu đúng trong IELTS Listening: phân bổ thời gian đọc trước siêu tối ưu và chinh phục câu Multiple Choice dài ở Part 2 & Part 3.',
    objectives: [
      'Tận dụng trọn vẹn thời gian dư sau Part 1 để đọc trước toàn bộ câu Multiple Choice dài ở Part 3.',
      'Giữ sai số dưới 2 câu ở Part 1 & Part 4, tập trung năng lượng đỉnh cao cho Part 3.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Chiến lược 8.0+',
        heading: 'Bản đồ phân bổ 30 phút cho mục tiêu 37/40 câu',
        bullets: [
          'Part 1 & Part 2: Mục tiêu tối thiểu 19/20 — dùng thời gian kiểm tra cuối Part 1 (30s) để đọc trước Part 3!',
          'Part 3: Rút gọn thân câu hỏi & các lựa chọn A/B/C thành động từ + danh từ cốt lõi.',
          'Part 4: Theo sát tiêu đề phụ, đảm bảo 9–10/10 câu điền từ chuẩn chính tả.',
        ],
        narration:
          'To consistently score Band 8.0 or higher in Listening, invest spare check time from Part 1 into pre-reading long Part 3 multiple-choice stems.',
      },
      {
        startSec: 320,
        tag: 'Bẫy cấp độ 8.0+',
        heading: 'Vượt qua bẫy Paraphrase trừu tượng trong Multiple Choice',
        bullets: [
          'Đáp án đúng ở Band 8.0+ thường tóm tắt cả một ví dụ cụ thể bằng 1 khái niệm trừu tượng.',
          'Ví dụ Audio: "Only three out of twenty respondents returned the form." → Đáp án: "A low response rate."',
        ],
      },
      {
        startSec: 620,
        tag: 'Rèn độ bền tập trung',
        heading: 'Kết hợp Camera AI giám sát tập trung khi giải Full Test',
        bullets: [
          'Đo lường chỉ số Ascore trong 30 phút làm Listening để phát hiện phút thứ bao nhiêu bạn hay mất tập trung (thường là phút 18–24 ở Part 3).',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Phân tích lỗi sai để bứt phá từ 7.0 lên 8.5',
        body: 'Ở ngưỡng 7.0+, thí sinh không thiếu khả năng nghe mà thường mất điểm vì 3 lý do: đọc đề Part 3 không kịp, quên -s/-ed ở Part 4, hoặc chủ quan ở Part 1.',
        tips: [
          'Lập sổ theo dõi lỗi sai theo dạng bài ngay trên trang "Tiến độ & Lịch sử" của hệ thống.',
          'Luyện Dictation tốc độ 1.15x – 1.25x ở Phòng Practice Lab để bài thi thật 1.0x trở nên chậm rãi rõ nét.',
        ],
      },
    ],
    vocab: [
      { term: 'response rate', phonetic: '/rɪˈspɒns reɪt/', meaning: 'Tỷ lệ phản hồi (khảo sát)', example: 'Online incentives significantly improved the survey response rate.' },
      { term: 'discrepancy', phonetic: '/dɪˈskrep.ən.si/', meaning: 'Sự sai lệch, không khớp nhau', example: 'There was a minor discrepancy between the two lab measurements.' },
      { term: 'corroborate', phonetic: '/kəˈrɒb.ə.reɪt/', meaning: 'Củng cố, xác nhận thêm (bằng chứng)', example: 'Satellite imagery corroborated the field team\'s report.' },
    ],
    quickCheck: {
      question: 'Mẹo quản lý thời gian hiệu quả nhất để không bị ngợp ở Part 3 Multiple Choice là gì?',
      options: [
        'Bỏ qua không đọc câu hỏi trước',
        'Dùng 30 giây kiểm tra cuối Part 1 (sau khi đã chắc đáp án) để đọc trước câu hỏi dài của Part 3',
        'Dịch toàn bộ A/B/C sang tiếng Việt',
        'Chờ nghe xong cả đoạn mới đọc các lựa chọn',
      ],
      answerIndex: 1,
      explanation: 'Part 1 thường dễ kiểm tra nhanh trong 10 giây; tận dụng 20 giây dư để đọc trước Part 3 tạo lợi thế cực lớn.',
    },
  },

  // 20. Intensive 7.5-8.5+ — Bài 2: Reading Passage 3 Band 8.0+ (DOCUMENT)
  '1e500008-0000-0000-0000-000000000002': {
    skill: 'READING',
    bandTarget: 'Band 8.0 – 8.5+',
    summary:
      'Tư duy đọc suy luận (Inference) và phân tích cấu trúc lập luận học thuật cho Reading Passage 3 — nơi quyết định mốc Band 8.0+.',
    objectives: [
      'Phân bổ thời gian vàng 15 – 20 – 25 phút để dành trọn 25 phút cho Passage 3.',
      'Đọc hiểu hàm ý tác giả, giọng điệu (skeptical, cautious, enthusiastic) và câu hỏi suy luận.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Quản lý 60 phút',
        heading: 'Công thức 15 – 20 – 25 cho Reading Band 8.0+',
        bullets: [
          'Passage 1 (15 phút): Văn bản thực tế, dễ tìm từ khóa → chốt nhanh 12–13/13.',
          'Passage 2 (20 phút): Cân bằng tốc độ và độ chính xác.',
          'Passage 3 (25 phút): Văn bản nghị luận học thuật sâu, cần đọc kỹ sắc thái và lập luận.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Kỹ thuật trả lời câu hỏi suy luận (Inference & Attitude)',
        body: 'Khác với Passage 1, đáp án ở Passage 3 thường không viết thẳng ra mà đòi hỏi bạn đọc hiểu lập luận giữa hai câu liền kề và nhận ra thái độ của tác giả.',
        tips: [
          'Đọc kỹ câu có trích dẫn chuyên gia: xác định tác giả đang ĐỒNG TÌNH hay PHẢN BIỆN chuyên gia đó.',
          'Với câu hỏi "What is the writer\'s main purpose in paragraph 4?", hãy nhìn vào chức năng của đoạn (đưa bằng chứng phản bác, giải thích cơ chế, hay đề xuất giải pháp).',
          'Trong Multiple Choice Passage 3, loại bỏ trước các đáp án quá cực đoan ("completely impossible", "the sole reason").',
        ],
      },
    ],
    vocab: [
      { term: 'nuanced', phonetic: '/ˈnjuː.ɑːnst/', meaning: 'Tinh tế, nhiều sắc thái', example: 'The article presents a nuanced evaluation of urban density.' },
      { term: 'cautious optimism', phonetic: '/ˈkɔː.ʃəs ˈɒp.tɪ.mɪ.zəm/', meaning: 'Sự lạc quan thận trọng', example: 'The researcher expressed cautious optimism regarding clinical trials.' },
      { term: 'undermine', phonetic: '/ˌʌn.dəˈmaɪn/', meaning: 'Làm suy yếu (lập luận/niềm tin)', example: 'Selective reporting can undermine scientific credibility.' },
    ],
    quickCheck: {
      question: 'Phân bổ thời gian nào tối ưu nhất cho bài thi IELTS Academic Reading 60 phút mục tiêu Band 8.0+?',
      options: ['20 – 20 – 20 phút đều nhau', '25 – 20 – 15 phút', '15 – 20 – 25 phút (ưu tiên thời gian cho Passage 3 khó nhất)', 'Làm Passage 3 trong 10 phút cuối'],
      answerIndex: 2,
      explanation: 'Passage 3 có mật độ từ vựng C1–C2 và câu suy luận cao nhất nên cần 25 phút để phân tích chính xác.',
    },
  },

  // 21. Intensive 7.5-8.5+ — Bài 3: Collocations & Đảo ngữ Writing 7.5+
  '1e500008-0000-0000-0000-000000000003': {
    skill: 'WRITING',
    bandTarget: 'Band 7.5 – 8.5',
    summary:
      'Nâng cấp điểm Lexical Resource và Grammatical Range từ Band 6.5 lên 7.5–8.0+ bằng Collocations chuẩn xác, Đảo ngữ tự nhiên và Mệnh đề phân từ.',
    objectives: [
      'Thay thế tổ hợp từ cơ bản bằng Collocations học thuật chính xác theo ngữ cảnh.',
      'Ứng dụng khéo léo 3 cấu trúc ngữ pháp Band 8.0: Đảo ngữ (Not only... but also), Câu điều kiện đảo (Were... to), và Mệnh đề phân từ (Having + V3).',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Lexical Resource 7.5+',
        heading: 'Độ chính xác của Collocation quan trọng hơn từ "khó"',
        bullets: [
          'Thay vì "big problem" → "a pressing issue / a formidable challenge".',
          'Thay vì "do a bad effect" (Sai collocation!) → "exert a detrimental impact on / pose a threat to".',
          'Thay vì "stop climate change" → "curb carbon emissions / mitigate climate risks".',
        ],
        example: {
          label: 'Nâng cấp câu Band 6.0 → Band 8.0',
          text: '6.0: "Governments should spend more money on public transport to stop traffic jams."  →  8.0: "Municipal authorities ought to allocate greater funding to public transit networks in order to alleviate chronic traffic congestion."',
          highlight: 'Tự nhiên, trang trọng và chuẩn xác 100% về Collocation.',
        },
        narration:
          'Band 8 writing relies on precise academic collocations like alleviate congestion and allocate funding, rather than forced rare words.',
      },
      {
        startSec: 380,
        tag: 'Grammatical Range 8.0',
        heading: '3 cấu trúc ngữ pháp ăn điểm cao không gây cứng nhắc',
        bullets: [
          'Đảo ngữ nhấn mạnh: "Not only does public transit reduce emissions, but it also revitalizes urban centers."',
          'Đảo ngữ câu điều kiện: "Were governments to subsidize clean energy, adoption would accelerate."',
          'Mệnh đề phân từ: "Faced with rising housing costs, young professionals increasingly favor suburban hubs."',
        ],
      },
      {
        startSec: 760,
        tag: 'Kiểm soát độ chính xác',
        heading: 'Nguyên tắc "1–2 cấu trúc đắt giá / bài luận"',
        bullets: [
          'Không lạm dụng đảo ngữ ở mọi câu — chỉ dùng 1–2 lần tại vị trí nhấn mạnh lập luận.',
          'Sử dụng Tab "Nâng cấp Band 7.5+" và "Bài mẫu 8.0+" trên hệ thống IELTS HUST sau khi nộp bài để đối chiếu trực tiếp từng câu của bạn.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Bộ 10 cặp Collocations đa dụng cho mọi chủ đề Task 2',
        body: 'Đây là những cụm từ học thuật an toàn, tự nhiên, có thể áp dụng linh hoạt trong Giáo dục, Công nghệ, Môi trường và Chính sách công:',
        tips: [
          'allocate funding / resources to (phân bổ ngân sách/nguồn lực cho)',
          'alleviate / mitigate the adverse effects of (giảm nhẹ tác động tiêu cực của)',
          'foster innovation / social mobility (thúc đẩy đổi mới / dịch chuyển xã hội)',
          'impose stringent regulations on (áp đặt quy định nghiêm ngặt lên)',
          'bridge the digital divide (thu hẹp khoảng cách số)',
        ],
      },
    ],
    vocab: [
      { term: 'alleviate', phonetic: '/əˈliː.vi.eɪt/', meaning: 'Làm dịu đi, giảm bớt (tắc nghẽn/nghèo đói)', example: 'Expanded metro lines help alleviate peak-hour congestion.' },
      { term: 'detrimental', phonetic: '/ˌdet.rɪˈmen.təl/', meaning: 'Gây hại, bất lợi', example: 'Chronic sleep deprivation has a detrimental effect on memory.' },
      { term: 'stringent', phonetic: '/ˈstrɪn.dʒənt/', meaning: 'Nghiêm ngặt, chặt chẽ', example: 'Factories must comply with stringent emission standards.' },
    ],
    quickCheck: {
      question: 'Câu đảo ngữ nào sau đây ĐÚNG ngữ pháp hoàn toàn?',
      options: [
        'Not only public transport reduces emissions, but it also saves money.',
        'Not only does public transport reduce emissions, but it also saves money.',
        'Not only does public transport reduces emissions, but it also saves money.',
        'Not only public transport does reduce emissions, but it also saves money.',
      ],
      answerIndex: 1,
      explanation: 'Sau "Not only" đầu câu phải đảo trợ động từ "does" lên trước chủ ngữ và động từ chính "reduce" giữ nguyên mẫu.',
    },
  },

  // 22. Intensive 7.5-8.5+ — Bài 4: Phản xạ Speaking tự nhiên như bản xứ
  '1e500008-0000-0000-0000-000000000004': {
    skill: 'SPEAKING',
    bandTarget: 'Band 7.5 – 8.5+',
    summary:
      'Hoàn thiện ngữ điệu (Intonation), nối âm tự nhiên (Connected Speech) và cách dùng Idiomatic Language tinh tế để chạm mốc Band 8.0+ IELTS Speaking.',
    objectives: [
      'Làm chủ nhịp điệu câu (Sentence Stress) và nối âm tự nhiên thay vì đọc tách rời từng từ.',
      'Dùng thành ngữ & cụm động từ (Phrasal Verbs) tự nhiên, đúng văn cảnh thay vì nhồi nhét cliché.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Pronunciation 8.0+',
        heading: 'Nhịp điệu (Rhythm) & Ngữ điệu truyền cảm xúc',
        bullets: [
          'Nhấn mạnh vào Content Words (Danh từ, Động từ chính, Tính từ) và lướt nhẹ Function Words (a, the, of, to).',
          'Thay đổi cao độ giọng khi liệt kê, nhấn mạnh sự ngạc nhiên hoặc chốt quan điểm.',
          'Nối phụ âm cuối với nguyên âm đầu từ sau: "an_interesting_idea", "check_it_out".',
        ],
        narration:
          'Native-like delivery comes from sentence stress, natural linking, and expressive intonation rather than speaking rapidly.',
      },
      {
        startSec: 320,
        tag: 'Idiomatic Language tự nhiên',
        heading: 'Chọn Phrasal Verbs & Collocations thay vì thành ngữ sáo rỗng',
        bullets: [
          'Giám khảo rất chuộng cụm động từ tự nhiên: "keep up with", "wind down", "brush up on", "weigh up the pros and cons".',
          'Tránh các câu học thuộc bị lạm dụng như "every coin has two sides" hay "raining cats and dogs".',
        ],
        example: {
          label: 'Cách diễn đạt Band 8.0+ tự nhiên',
          text: '"When choosing a career path, graduates need to weigh up long-term growth against immediate salary, rather than jumping on the latest bandwagon."',
          highlight: 'Dùng mượt "weigh up... against..." và "jump on the bandwagon".',
        },
      },
      {
        startSec: 640,
        tag: 'Thực hành Shadowing',
        heading: 'Chu trình Shadowing 10 phút nâng phản xạ ngay tức thì',
        bullets: [
          'Mở Phòng Luyện Dictation & Shadowing → chọn bài nói Band 8.0+ → bật chế độ nhại theo trễ 0.5 giây.',
          'Bắt chước đúng chỗ lên giọng, ngắt hơi và tốc độ nhả chữ của người đọc.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Phân biệt Band 7.0 vs Band 8.0 ở 4 tiêu chí Speaking',
        body: 'Bước nhảy từ 7.0 lên 8.0 nằm ở độ tự nhiên (effortless flow): rất hiếm khi phải dừng lại tìm từ vựng, chủ động tự sửa lỗi mượt mà nếu lỡ nói vấp và duy trì độ rõ ràng phát âm xuyên suốt 14 phút thi.',
        tips: [
          'Ưu tiên độ mạch lạc và biểu cảm thay vì cố nhồi từ học thuật nặng nề của bài Writing.',
          'Luyện phỏng vấn giả lập 3 phần liên tiếp với bài Speaking Practice trên hệ thống.',
        ],
      },
    ],
    vocab: [
      { term: 'weigh up', phonetic: '/weɪ ʌp/', meaning: 'Cân nhắc thiệt hơn', example: 'We need to weigh up the benefits and risks before deciding.' },
      { term: 'brush up on', phonetic: '/brʌʃ ʌp ɒn/', meaning: 'Ôn lại cho thành thạo', example: 'I\'m brushing up on my academic vocabulary before the exam.' },
      { term: 'jump on the bandwagon', phonetic: '/dʒʌmp ɒn ðə ˈbændˌwæɡ.ən/', meaning: 'Chạy theo trào lưu đám đông', example: 'Many startups jumped on the AI bandwagon without a clear product.' },
    ],
    quickCheck: {
      question: 'Yếu tố nào giúp điểm Pronunciation bứt phá lên Band 8.0 trong IELTS Speaking?',
      options: [
        'Nói càng nhanh càng tốt để chứng tỏ sự trôi chảy',
        'Kiểm soát tốt trọng âm câu, ngữ điệu tự nhiên, nối âm mượt và phát âm rõ ràng xuyên suốt bài nói',
        'Dùng giọng Anh cổ điển thật cứng',
        'Chèn thật nhiều thành ngữ hiếm vào mọi câu',
      ],
      answerIndex: 1,
      explanation: 'Band 8.0 Pronunciation đánh giá việc sử dụng linh hoạt các đặc trưng phát âm (stress, intonation, chunking, linking) giúp người nghe tiếp nhận hoàn toàn dễ dàng.',
    },
  },
}

/** Fallback thông minh cho bài học mới do giảng viên tự tạo */
export function getLessonCurriculum(
  lessonId: string,
  lessonTitle: string,
  courseTitle?: string,
): LessonCurriculum {
  const exact = CURRICULUM_BY_ID[lessonId] ?? EXTRA_CURRICULUM_BY_ID[lessonId]
  if (exact) {
    return exact.references && exact.references.length > 0
      ? exact
      : { ...exact, references: OFFICIAL_REFERENCES_BY_SKILL[exact.skill] }
  }

  const text = `${lessonTitle} ${courseTitle ?? ''}`.toLowerCase()
  const skill: LessonCurriculum['skill'] = text.includes('writing') || text.includes('task')
    ? 'WRITING'
    : text.includes('speaking') || text.includes('ipa') || text.includes('cue')
      ? 'SPEAKING'
      : text.includes('reading') || text.includes('heading') || text.includes('tfng')
        ? 'READING'
        : 'LISTENING'

  return {
    skill,
    bandTarget: 'Band 6.0 – 7.5',
    references: OFFICIAL_REFERENCES_BY_SKILL[skill],
    summary: `Nội dung trọng tâm, chiến thuật làm bài và bộ từ vựng học thuật cho chủ đề "${lessonTitle}".`,
    objectives: [
      `Nắm vững phương pháp tiếp cận và tiêu chí đánh giá IELTS cho bài "${lessonTitle}".`,
      'Nhận diện các bẫy thường gặp và luyện tập cách xử lý trong thời gian chuẩn phòng thi.',
      'Ứng dụng trực tiếp bộ từ vựng cốt lõi vào bài luyện tập đính kèm ngay bên dưới.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Tổng quan bài học',
        heading: lessonTitle,
        bullets: [
          'Đọc kỹ mục tiêu bài học và xác định tiêu chí chấm điểm IELTS liên quan.',
          'Ghi chú lại các cấu trúc và từ khóa trọng tâm bằng công cụ Notes ở thanh bên phải.',
        ],
      },
      {
        startSec: 180,
        tag: 'Chiến thuật thực chiến',
        heading: 'Quy trình xử lý dạng bài trong phòng thi',
        bullets: [
          'Bước 1: Phân tích đề bài và gạch chân từ khóa cốt lõi.',
          'Bước 2: Áp dụng chiến thuật loại trừ bẫy và đối chiếu Paraphrase.',
          'Bước 3: Rà soát lại đáp án, ngữ pháp và giới hạn từ trước khi chuyển câu.',
        ],
      },
      {
        startSec: 400,
        tag: 'Thực hành củng cố',
        heading: 'Chuyển sang bài luyện tập & nhận phản hồi AI',
        bullets: [
          'Hoàn thành bài luyện tập gắn với bài học để đo Band điểm ước lượng.',
          'Tra cứu các từ mới trực tiếp qua trợ lý Từ điển AI ở góc dưới màn hình.',
        ],
      },
    ],
    studySections: [
      {
        heading: `1. Trọng tâm kiến thức — ${lessonTitle}`,
        body: 'Ghi nhớ quy trình làm bài từng bước và thực hành đều đặn trên hệ thống luyện thi IELTS HUST để hình thành phản xạ học thuật chuẩn xác.',
        tips: [
          'Bật Camera AI giám sát tập trung khi xem bài giảng để theo dõi chỉ số Ascore.',
          'Sử dụng tính năng Lưu ghi chú theo mốc thời gian để ôn tập nhanh trước ngày thi.',
        ],
      },
    ],
    vocab: [
      { term: 'paraphrase', phonetic: '/ˈpær.ə.freɪz/', meaning: 'Diễn đạt lại bằng từ đồng nghĩa', example: 'Paraphrasing accurately is essential across all four IELTS skills.' },
      { term: 'coherence', phonetic: '/kəʊˈhɪə.rəns/', meaning: 'Tính mạch lạc, logic', example: 'Clear topic sentences dramatically improve paragraph coherence.' },
    ],
    quickCheck: {
      question: 'Bước quan trọng nhất cần làm ngay sau khi hoàn thành bài giảng lý thuyết này là gì?',
      options: [
        'Bỏ qua bài tập thực hành',
        'Làm bài luyện tập đính kèm và xem phản hồi chi tiết để củng cố kiến thức',
        'Chỉ đọc lướt tiêu đề',
        'Không cần ghi chú lại từ vựng',
      ],
      answerIndex: 1,
      explanation: 'Thực hành ngay sau khi học lý thuyết giúp chuyển hóa kiến thức ngắn hạn thành phản xạ phòng thi.',
    },
  }
}

/** Mở cửa sổ tài liệu giáo trình đẹp chuẩn in ấn & cho phép Lưu thành file PDF ngay (100% offline) */
export function openPrintableStudyGuide(
  lessonTitle: string,
  courseTitle: string,
  curriculum: LessonCurriculum,
) {
  const escapeHtml = (s: string) =>
    s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')

  const html = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(lessonTitle)} — Giáo trình IELTS HUST</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: "Segoe UI", system-ui, sans-serif; color: #0f172a; line-height: 1.65; margin: 0; padding: 32px; background: #f8fafc; }
    .sheet { max-width: 820px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 36px 40px; box-shadow: 0 10px 30px rgba(15,23,42,.06); }
    .topbar { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #2563eb; padding-bottom: 14px; margin-bottom: 24px; }
    .brand { font-weight: 800; color: #1d4ed8; font-size: 15px; letter-spacing: .04em; }
    .badge { display: inline-block; background: #eff6ff; color: #1d4ed8; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; }
    h1 { font-size: 24px; margin: 0 0 8px; color: #0f172a; }
    .sub { color: #475569; margin: 0 0 22px; font-size: 14px; }
    h2 { font-size: 16px; color: #1d4ed8; margin: 24px 0 10px; border-left: 4px solid #2563eb; padding-left: 10px; }
    ul { margin: 8px 0 0; padding-left: 20px; }
    li { margin-bottom: 6px; font-size: 14px; }
    .slide-box { border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 18px; margin-bottom: 12px; background: #f8fafc; }
    .slide-tag { font-size: 11px; font-weight: 700; text-transform: uppercase; color: #0d9488; }
    .example { margin-top: 10px; padding: 10px 14px; border-radius: 8px; background: #eff6ff; border-left: 3px solid #2563eb; font-size: 13px; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 13px; }
    th, td { border: 1px solid #e2e8f0; padding: 8px 10px; text-align: left; }
    th { background: #eff6ff; color: #1e3a8a; }
    .print-bar { max-width: 820px; margin: 0 auto 16px; display: flex; justify-content: flex-end; gap: 10px; }
    .btn { background: #2563eb; color: #fff; border: 0; border-radius: 10px; padding: 9px 16px; font-weight: 600; cursor: pointer; font-size: 13px; }
    @media print { body { background: #fff; padding: 0; } .print-bar { display: none; } .sheet { border: 0; box-shadow: none; padding: 0; } }
  </style>
</head>
<body>
  <div class="print-bar">
    <button class="btn" onclick="window.print()">In / Lưu tài liệu PDF</button>
  </div>
  <div class="sheet">
    <div class="topbar">
      <div class="brand">IELTS HUST · GIÁO TRÌNH HỌC TẬP</div>
      <div class="badge">${escapeHtml(curriculum.skill)} · ${escapeHtml(curriculum.bandTarget)}</div>
    </div>
    <p style="font-size:12px;color:#64748b;margin:0 0 4px;">Khóa học: ${escapeHtml(courseTitle)}</p>
    <h1>${escapeHtml(lessonTitle)}</h1>
    <p class="sub">${escapeHtml(curriculum.summary)}</p>

    <h2>Mục tiêu bài học</h2>
    <ul>${curriculum.objectives.map((o) => `<li>${escapeHtml(o)}</li>`).join('')}</ul>

    <h2>Nội dung trọng tâm & Slide bài giảng</h2>
    ${curriculum.slides
      .map(
        (s, idx) => `<div class="slide-box">
          <div class="slide-tag">Phần ${idx + 1} · ${escapeHtml(s.tag)}</div>
          <div style="font-weight:700;font-size:15px;margin:4px 0 6px;">${escapeHtml(s.heading)}</div>
          <ul>${s.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
          ${
            s.example
              ? `<div class="example"><strong>${escapeHtml(s.example.label)}:</strong> ${escapeHtml(s.example.text)}${
                  s.example.highlight ? `<br/><em>→ ${escapeHtml(s.example.highlight)}</em>` : ''
                }</div>`
              : ''
          }
        </div>`,
      )
      .join('')}

    ${curriculum.studySections
      .map(
        (sec) => `<h2>${escapeHtml(sec.heading)}</h2>
        <p style="font-size:14px;margin:0 0 8px;">${escapeHtml(sec.body)}</p>
        <ul>${sec.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>`,
      )
      .join('')}

    <h2>Từ vựng & Collocations trọng tâm</h2>
    <table>
      <thead><tr><th>Từ / Cụm từ</th><th>Phiên âm</th><th>Nghĩa</th><th>Ví dụ IELTS</th></tr></thead>
      <tbody>
        ${curriculum.vocab
          .map(
            (v) =>
              `<tr><td><strong>${escapeHtml(v.term)}</strong></td><td>${escapeHtml(v.phonetic)}</td><td>${escapeHtml(v.meaning)}</td><td>${escapeHtml(v.example)}</td></tr>`,
          )
          .join('')}
      </tbody>
    </table>

    ${
      curriculum.references && curriculum.references.length > 0
        ? `<h2>Tài liệu chính thống & Giáo trình tham khảo chuẩn IELTS</h2>
    <ul>
      ${curriculum.references
        .map(
          (r) =>
            `<li><strong>${escapeHtml(r.title)}</strong> (${escapeHtml(r.source)}): ${escapeHtml(r.note)}${
              r.url ? ` — <a href="${escapeHtml(r.url)}" target="_blank">${escapeHtml(r.url)}</a>` : ''
            }</li>`,
        )
        .join('')}
    </ul>`
        : ''
    }
  </div>
</body>
</html>`

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  window.open(url, '_blank', 'noopener,noreferrer')
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
