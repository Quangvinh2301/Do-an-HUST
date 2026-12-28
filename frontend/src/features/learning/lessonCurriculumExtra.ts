import type { LessonCurriculum, StudyReference } from './lessonCurriculum'

export const OFFICIAL_REFERENCES_BY_SKILL: Record<
  LessonCurriculum['skill'],
  StudyReference[]
> = {
  LISTENING: [
    {
      title: 'Bộ tài liệu luyện thi IELTS miễn phí chính thức',
      source: 'IDP Vietnam',
      url: 'https://www.idp.com/vietnam/ielts/prepare-for-ielts/material/',
      note: 'Đề mẫu Listening chuẩn Academic & General kèm đáp án chính thống từ đơn vị tổ chức thi.',
    },
    {
      title: 'Trọn bộ tài liệu tiếp sức IELTS thi trên máy tính',
      source: 'British Council Vietnam',
      url: 'https://www.britishcouncil.vn/thi/ielts/chuan-bi/blog/tron-bo-tai-lieu-tiep-suc-ielts-thi-may-tinh',
      note: 'Hướng dẫn thao tác phòng thi máy tính (2 phút kiểm tra đáp án, ghi chú trực tiếp, chọn tốc độ làm bài).',
    },
    {
      title: 'BBC 6-Minute English — Giọng Anh-Anh & Transcript chuẩn',
      source: 'BBC Learning English',
      url: 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english',
      note: 'Nguồn luyện nghe 6 phút mỗi ngày có sẵn transcript và danh mục từ vựng học thuật sát Section 3–4.',
    },
    {
      title: 'Cambridge IELTS 15–19 & Listening Strategies for IELTS',
      source: 'Giáo trình chuẩn phòng thi & Recent Actual Tests',
      url: '',
      note: 'Dùng để bấm giờ thật 30 phút, phân tích bẫy Distractors, Paraphrase và lỗi chính tả số nhiều.',
    },
  ],
  READING: [
    {
      title: 'Bộ tài liệu luyện thi IELTS miễn phí chính thức',
      source: 'IDP Vietnam',
      url: 'https://www.idp.com/vietnam/ielts/prepare-for-ielts/material/',
      note: 'Các bài đọc Academic & General mẫu kèm hướng dẫn quản trị thời gian 60 phút.',
    },
    {
      title: 'Trọn bộ tài liệu tiếp sức IELTS thi trên máy tính',
      source: 'British Council Vietnam',
      url: 'https://www.britishcouncil.vn/thi/ielts/chuan-bi/blog/tron-bo-tai-lieu-tiep-suc-ielts-thi-may-tinh',
      note: 'Kỹ thuật Highlight & Note trên màn hình chia đôi (Split-Screen) đặc trưng của kỳ thi máy tính.',
    },
    {
      title: 'Collins Reading for IELTS & Improve Your Reading Skills',
      source: 'Giáo trình xây nền & nâng band chuyên sâu',
      url: '',
      note: 'Luyện riêng từng dạng câu hỏi (TFNG, YNNG, Matching Headings, Summary Completion) theo chủ đề.',
    },
    {
      title: 'Cambridge IELTS 15–19, Official Practice Materials (1–2) & IELTS Plus',
      source: 'Bộ đề sát cấu trúc & cọ xát band 7.5–8.5+',
      url: '',
      note: 'Cambridge để căn tốc độ chuẩn phòng thi; IELTS Practice Tests Plus để rèn Passage 3 độ khó cao.',
    },
  ],
  WRITING: [
    {
      title: 'Bộ tài liệu luyện thi IELTS miễn phí chính thức',
      source: 'IDP Vietnam',
      url: 'https://www.idp.com/vietnam/ielts/prepare-for-ielts/material/',
      note: 'Tiêu chí chấm điểm công khai (Band Descriptors) cho Task 1 & Task 2 của hội đồng thi.',
    },
    {
      title: 'Trọn bộ tài liệu tiếp sức IELTS thi trên máy tính',
      source: 'British Council Vietnam',
      url: 'https://www.britishcouncil.vn/thi/ielts/chuan-bi/blog/tron-bo-tai-lieu-tiep-suc-ielts-thi-may-tinh',
      note: 'Lợi thế thi máy: bộ đếm từ tự động, dễ chỉnh sửa bố cục câu/đoạn mà không lo gạch xóa.',
    },
    {
      title: 'Longman Essay Activators & IELTS Writing Step by Step',
      source: 'Giáo trình Paraphrase & Cấu trúc Task 1–2',
      url: '',
      note: 'Kho cụm từ đồng nghĩa theo chức năng lập luận và khung từng bước cho biểu đồ, bản đồ, quy trình và bài luận.',
    },
    {
      title: 'Improve Your IELTS Writing & Official Practice Materials (1–2)',
      source: 'Phân tích bài mẫu có nhận xét giám khảo',
      url: '',
      note: 'Đối chiếu nhận xét của giám khảo thực tế để tránh lỗi lạc đề, lỗi liên kết và lạm dụng từ sáo rỗng.',
    },
  ],
  SPEAKING: [
    {
      title: 'Bộ tài liệu luyện thi IELTS miễn phí chính thức',
      source: 'IDP Vietnam',
      url: 'https://www.idp.com/vietnam/ielts/prepare-for-ielts/material/',
      note: 'Thang điểm 4 tiêu chí Fluency & Coherence, Lexical Resource, Grammar và Pronunciation chính thống.',
    },
    {
      title: 'Trọn bộ tài liệu tiếp sức IELTS thi trên máy tính',
      source: 'British Council Vietnam',
      url: 'https://www.britishcouncil.vn/thi/ielts/chuan-bi/blog/tron-bo-tai-lieu-tiep-suc-ielts-thi-may-tinh',
      note: 'Hướng dẫn chuẩn bị tâm lý phòng thi Speaking (trực tiếp hoặc Video Call Speaking) và lịch thi linh hoạt.',
    },
    {
      title: '31 High-Scoring Formulas to Answer IELTS Speaking & Collins Speaking',
      source: 'Công thức phản xạ Part 1–2–3 chuẩn xác',
      url: '',
      note: 'Hệ thống 31 cấu trúc trả lời tự nhiên theo từng kiểu câu hỏi (sở thích, thói quen, so sánh, dự đoán).',
    },
    {
      title: 'IELTS Speaking (Mat Clark / Mark Allen) & Phòng Speaking ảo',
      source: 'Ý tưởng, Collocations & Cách dẫn dắt Part 3',
      url: '',
      note: 'Rèn kỹ năng mở rộng ý trừu tượng, dùng discourse markers tự nhiên và chấm phản hồi qua phòng nói AI.',
    },
  ],
}

export const EXTRA_CURRICULUM_BY_ID: Record<string, LessonCurriculum> = {
  // ================= COURSE 1: IELTS Foundation 5.5 - 6.5 (+8) =================
  '1e500001-0000-0000-0000-000000000011': {
    skill: 'LISTENING',
    bandTarget: 'Band 5.5 – 6.5',
    summary:
      'Chiến thuật định vị nhanh trên sơ đồ/bản đồ IELTS Listening Section 2 theo giáo trình Listening Strategies for IELTS: làm chủ từ vựng phương hướng, điểm xuất phát và bẫy thay đổi vị trí.',
    objectives: [
      'Định vị ngay điểm xuất phát ("You are here" / Main Entrance) và la bàn Đông–Tây–Nam–Bắc trong 15 giây chuẩn bị.',
      'Phân biệt chính xác các cụm chỉ vị trí hay nhầm: opposite, adjacent to, diagonal to, just past, in the far corner.',
      'Theo kịp lộ trình di chuyển của người hướng dẫn mà không bị lạc hướng khi gặp bẫy "used to be".',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Bước 1 · Đọc bản đồ',
        heading: 'Xác định điểm mốc cố định trước khi băng chạy',
        bullets: [
          'Khoanh tròn vị trí cổng vào (Main Entrance), cầu thang, hoặc tuyến đường chính ghi sẵn tên trên bản đồ.',
          'Đọc lướt tên tất cả khu vực đã được gắn nhãn để làm neo định hướng khi người nói rẽ trái/phải.',
          'Ghi nhanh 4 chữ N – S – E – W nếu bản đồ có biểu tượng la bàn.',
        ],
        example: {
          label: 'Cụm chỉ hướng kinh điển',
          text: '"As you enter through the main doors, immediately to your right is the locker area, while diagonally across the courtyard sits the North Wing."',
          highlight: 'Theo dõi bằng đầu ngón tay hoặc con trỏ chuột theo đúng đường đi của người nói.',
        },
        narration: 'Always locate the starting point and fixed landmarks on the map before the recording begins.',
      },
      {
        startSec: 260,
        tag: 'Bước 2 · Từ vựng định vị',
        heading: 'Bộ giới từ không gian bắt buộc thuộc lòng',
        bullets: [
          'Bên cạnh / sát vách: adjacent to, next to, alongside, bordering on.',
          'Đối diện / băng qua: directly opposite, facing, across the corridor from.',
          'Rẽ / đi tiếp: take the first turning on the left, fork right, go straight past, bend round.',
        ],
        example: {
          label: 'Phân biệt nhanh',
          text: '"Just past the cafe" = đi qua quán cafe một chút | "Just before the cafe" = ngay trước khi tới quán cafe.',
          highlight: 'Sai 1 giới từ sẽ nhảy sang ô đáp án kế bên ngay lập tức!',
        },
      },
      {
        startSec: 540,
        tag: 'Bước 3 · Bẫy cải tạo',
        heading: 'Nhận diện bẫy "Trước đây vs Hiện tại" (Renovation Trap)',
        bullets: [
          'Section 2 rất hay mô tả bảo tàng/công viên mới cải tạo: người nói nhắc vị trí cũ trước để đánh lừa thí sinh.',
          'Tín hiệu bẫy: "formerly housed", "used to be located in", "originally planned for".',
          'Chốt đáp án khi nghe động từ hiện tại: "has been relocated to", "now occupies", "currently sits".',
        ],
        example: {
          label: 'Ví dụ thực tế',
          text: '"The Ceramics Gallery used to be in the West Wing, but after renovation it was relocated to the North Wing."',
          highlight: 'Đáp án đúng: North Wing (loại bỏ ngay West Wing).',
        },
      },
      {
        startSec: 720,
        tag: 'Bước 4 · Thực hành thi máy',
        heading: 'Mẹo kéo-thả / chọn chữ cái trên giao diện thi máy tính',
        bullets: [
          'Thứ tự câu hỏi luôn đi đúng theo trình tự băng nói từ câu đầu đến câu cuối.',
          'Nếu lỡ một vị trí, lập tức bám lại mốc cố định kế tiếp thay vì đứng im dò lại.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Quy trình 3 bước xử lý Map Labelling chuẩn Listening Strategies for IELTS',
        body: 'Bản đồ thường xuất hiện ở Section 2 (câu 15–20). Việc hiểu trước bố cục hình học giúp giảm 70% áp lực nghe trong lúc băng chạy liên tục.',
        tips: [
          'Đọc kỹ xem bản đồ đi theo hướng la bàn (north/south/east/west) hay hướng nhìn người đi bộ (left/right/straight ahead).',
          'Chú ý các hình dạng đặc biệt như vòng xoay (roundabout), ngã ba chữ T (T-junction), đường cụt (dead end) hay cầu đi bộ (footbridge).',
        ],
      },
      {
        heading: '2. Checklist tránh mất điểm oan ở câu Map',
        body: 'Trong đề thi máy tính, bạn chỉ chọn chữ cái (A–H) hoặc kéo thẻ địa điểm vào ô trống. Đừng mất thời gian viết dài dòng vào nháp.',
        tips: [
          'Luôn nghe trọn câu có chữ "but / however / now" trước khi chốt vị trí.',
          'Hoàn thành ngay bài Listening Practice 2: City Museum Map ngay bên dưới để thực chiến.',
        ],
      },
    ],
    vocab: [
      { term: 'adjacent to', phonetic: '/əˈdʒeɪ.sənt tuː/', meaning: 'ngay sát bên cạnh', example: 'The sculpture garden is adjacent to the main lecture theatre.' },
      { term: 'relocate', phonetic: '/ˌriː.ləʊˈkeɪt/', meaning: 'di dời sang vị trí mới', example: 'The museum relocated its ancient ceramics to the newly built North Wing.' },
      { term: 'courtyard', phonetic: '/ˈkɔːt.jɑːd/', meaning: 'sân trong có tường/tòa nhà bao quanh', example: 'Guided tours gather in the central courtyard at 3 p.m.' },
      { term: 'diagonally opposite', phonetic: '/daɪˈæɡ.ən.əl.i ˈɒp.ə.zɪt/', meaning: 'nằm chéo đối diện', example: 'The bookshop sits diagonally opposite the ticket counter.' },
    ],
    quickCheck: {
      question: 'Trong bài nghe Map Labelling, khi người nói dùng cụm "used to occupy the West Wing, but has now been converted into...", bạn nên xử lý thế nào?',
      options: [
        'Chọn ngay West Wing vì nghe rõ tên phòng',
        'Loại bỏ West Wing (vị trí cũ) và lắng nghe vị trí mới sau từ "but / now"',
        'Bỏ qua câu này vì quá khó',
        'Chọn cả hai đáp án cùng lúc',
      ],
      answerIndex: 1,
      explanation: '"Used to" là tín hiệu bẫy kinh điển chỉ trạng thái quá khứ; đáp án đúng luôn nằm ở vế hiện tại sau "but / now".',
    },
  },

  '1e500001-0000-0000-0000-000000000012': {
    skill: 'LISTENING',
    bandTarget: 'Band 5.5 – 6.5',
    summary:
      'Khai thác kho nghe chuẩn giọng Anh–Anh BBC 6-Minute English để làm chủ ngữ điệu tự nhiên, nâng tốc độ ghi chú học thuật và nạp 6 từ vựng cốt lõi mỗi ngày.',
    objectives: [
      'Làm quen với tốc độ nói tự nhiên, nối âm và giảm âm (weak forms) của giọng Anh–Anh (RP & Southern British).',
      'Áp dụng quy trình 3 lần nghe BBC 6-Minute English (Nghe ý chính → Nghe bắt từ khóa → Đối chiếu Transcript & Shadowing).',
      'Xây dựng sổ tay ghi chú viết tắt (Note-taking abbreviations) phục vụ trực tiếp cho Listening Section 3 & 4.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Vì sao chọn BBC 6-Minute?',
        heading: 'Cầu nối hoàn hảo giữa nghe cơ bản và IELTS Section 3–4',
        bullets: [
          'Mỗi tập dài đúng 6 phút xoay quanh chủ đề học thuật nóng (AI, khí hậu, đô thị, tâm lý học) trùng khớp chủ đề IELTS.',
          'Hai MC trò chuyện tung hứng xen lẫn phỏng vấn chuyên gia — mô phỏng y hệt nhịp độ Section 3.',
          'Có sẵn Transcript đầy đủ và giải thích 6 từ vựng/collocations chuẩn Anh–Anh ở cuối tập.',
        ],
        example: {
          label: 'Chủ đề BBC sát đề IELTS',
          text: 'Urban rewilding · Digital minimalism · Ultra-processed food · Deep-sea mining · Fast fashion.',
          highlight: 'Vừa luyện tai nghe Listening, vừa nạp luôn ý tưởng cho Writing Task 2 & Speaking Part 3!',
        },
        narration: 'BBC Six Minute English trains your ear for natural British pronunciation while expanding academic vocabulary.',
      },
      {
        startSec: 240,
        tag: 'Phương pháp 3 bước',
        heading: 'Quy trình 20 phút mỗi ngày với 1 tập BBC 6-Minute English',
        bullets: [
          'Lần 1 (Không xem chữ): Nghe trọn 6 phút, trả lời câu hỏi đố đầu tập và ghi 3 ý chính.',
          'Lần 2 (Nghe sâu + Note-taking): Dừng sau từng đoạn 45 giây để ghi lại từ khóa và con số.',
          'Lần 3 (Mở Transcript + Shadowing): Đánh dấu chỗ nghe trượt do nối âm và đọc đuổi theo MC 2 phút.',
        ],
      },
      {
        startSec: 500,
        tag: 'Kỹ thuật ghi chú',
        heading: 'Hệ thống ký hiệu tốc ký (Shorthand) khi nghe bài giảng',
        bullets: [
          'Tăng / Giảm: ↑ (rise/surge), ↓ (drop/decline), → (lead to/result in), ≠ (contrast/differ).',
          'Viết tắt chuẩn: gov (government), env (environment), ppl (people), w/ (with), w/o (without), esp (especially).',
          'Chỉ ghi Danh từ, Động từ chính và Con số — bỏ qua mạo từ và trợ động từ khi ghi nháp.',
        ],
      },
      {
        startSec: 660,
        tag: 'Nhận diện Weak Forms',
        heading: 'Vì sao bạn biết từ nhưng nghe vẫn không ra?',
        bullets: [
          'Người Anh đọc lướt các từ chức năng: "for" → /fə/, "can" → /kən/, "of" → /əv/, "to" → /tə/.',
          'Âm /t/ ở cuối từ thường bị chặn (glottal stop) hoặc nối sang nguyên âm kế tiếp: "not at all" → /nɒ.təˈtɔːl/.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Lịch luyện BBC 6-Minute English trong 4 tuần tăng +1.0 Band Listening',
        body: 'Duy trì 4 tập/tuần kết hợp làm đề Cambridge cuối tuần giúp tai bạn tự động tách từ trong luồng nói nhanh mà không cần dịch từng chữ sang tiếng Việt.',
        tips: [
          'Đừng nhìn Transcript ngay lần nghe đầu tiên — hãy để não tự đoán ngữ cảnh trước.',
          'Tạo bộ thẻ Flashcard từ 6 từ mới của mỗi tập để ôn lặp lại ngắt quãng (SRS).',
        ],
      },
      {
        heading: '2. Kết hợp với kho tài liệu IDP & British Council',
        body: 'Nhấn trực tiếp liên kết BBC 6-Minute English ở mục Tài liệu tham khảo bên dưới để nghe thêm giọng Anh–Anh bản xứ mỗi ngày.',
        tips: [
          'Tập trung nghe giọng phỏng vấn khách mời (thường có giọng Úc, Scotland hoặc Mỹ) để tăng sức bền đa giọng.',
        ],
      },
    ],
    vocab: [
      { term: 'consensus', phonetic: '/kənˈsen.səs/', meaning: 'sự đồng thuận chung', example: 'Scientists have reached a broad consensus on urban heat islands.' },
      { term: 'incentive', phonetic: '/ɪnˈsen.tɪv/', meaning: 'động lực, ưu đãi khuyến khích', example: 'Cashback schemes create a clear financial incentive to recycle bottles.' },
      { term: 'scrutiny', phonetic: '/ˈskruː.tɪ.ni/', meaning: 'sự giám sát, kiểm tra kỹ lưỡng', example: 'Tech giants face growing scrutiny over data privacy policies.' },
      { term: 'viable', phonetic: '/ˈvaɪ.ə.bəl/', meaning: 'khả thi, thực hiện được', example: 'Community solar grids are now an economically viable alternative.' },
    ],
    quickCheck: {
      question: 'Trong quy trình 3 bước luyện BBC 6-Minute English, khi nào bạn mới nên mở Transcript?',
      options: [
        'Mở ngay từ giây đầu tiên để đọc theo cho dễ hiểu',
        'Chỉ mở ở lần nghe thứ 3 sau khi đã tự nghe ý chính và ghi chú từ khóa',
        'Không bao giờ cần xem Transcript',
        'Chỉ đọc Transcript mà không cần bật âm thanh',
      ],
      answerIndex: 1,
      explanation: 'Nghe không phụ đề ở 1–2 lần đầu buộc hệ thính giác chủ động giải mã âm thanh; mở Transcript ở lần 3 giúp soi chính xác lỗ hổng nối âm và từ vựng.',
    },
  },

  '1e500001-0000-0000-0000-000000000013': {
    skill: 'READING',
    bandTarget: 'Band 5.5 – 6.5',
    summary:
      'Làm chủ dạng bài Sentence & Summary Completion theo giáo trình Collins Reading for IELTS: dự đoán ngữ pháp chỗ trống, định vị đoạn chứa thông tin và lấy đúng từ gốc trong bài đọc.',
    objectives: [
      'Xác định chính xác từ loại và ngữ pháp (số ít/số nhiều, thì động từ) cần điền trước khi đọc bài.',
      'Định vị nhanh đoạn văn chứa bản tóm tắt dựa vào danh từ riêng, năm, số liệu và ý chính đoạn.',
      'Phân biệt Summary Completion lấy từ trong bài (No More Than Two Words) và dạng chọn từ trong hộp (Word Box).',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Bước 1 · Phân tích chỗ trống',
        heading: 'Biến chỗ trống thành manh mối ngữ pháp siêu chính xác',
        bullets: [
          'Đọc kỹ giới hạn từ: "ONE WORD ONLY" nghĩa là viết 2 từ chắc chắn bị 0 điểm kể cả đúng nghĩa.',
          'Kiểm tra từ đứng ngay trước/sau chỗ trống: sau "a/an" cần danh từ đếm được số ít; sau "by + V-ing/Noun".',
          'Gạch chân các từ khóa neo (tên tác giả, thành phố, năm, thuật ngữ) ở đầu và cuối đoạn Summary.',
        ],
        example: {
          label: 'Phân tích nhanh',
          text: '"Structural engineers emphasize that automated drip _____ raises upfront construction budgets."',
          highlight: 'Trước chỗ trống là tính từ + danh từ bổ nghĩa ("automated drip"), sau là động từ chia số ít "raises" → Chắc chắn là danh từ không đếm được/số ít ("irrigation").',
        },
        narration: 'Grammar around the gap narrows down the exact word you need to scan for in the passage.',
      },
      {
        startSec: 280,
        tag: 'Bước 2 · Định vị theo thứ tự',
        heading: 'Tận dụng tính chất "In Order" của Summary Completion',
        bullets: [
          'Các câu hỏi Summary Completion hầu như luôn xuất hiện đúng theo thứ tự từ trên xuống dưới trong 1–3 đoạn liền kề.',
          'Tìm được câu 1 là bạn khoanh vùng được ngay vị trí câu 2 và câu 3 ngay bên dưới.',
          'Với dạng Word Box (chọn chữ cái A–H), đáp án thường là TỪ ĐỒNG NGHĨA chứ không copy nguyên văn từ trong bài.',
        ],
      },
      {
        startSec: 560,
        tag: 'Bước 3 · Chép đúng chính tả',
        heading: '3 lỗi mất điểm đáng tiếc nhất ở Completion',
        bullets: [
          'Lặp lại từ đã có sẵn trước/sau chỗ trống (VD: đề đã có "in ___", thí sinh điền "in summer" → SAI).',
          'Viết sai chính tả hoặc quên đuôi -s/-ed khi chép từ bài đọc (hãy dùng Ctrl+C hoặc kiểm tra từng ký tự trên máy tính).',
          'Đổi dạng từ khi đề yêu cầu lấy nguyên từ trong bài ("FROM THE PASSAGE").',
        ],
      },
      {
        startSec: 740,
        tag: 'Bước 4 · Thực hành ngay',
        heading: 'Áp dụng vào bài đọc Biophilic Architecture in Megacities',
        bullets: [
          'Kết hợp Skimming tiêu đề đoạn và Scanning số liệu (18%, 22%, 7–11%) để giải quyết gọn 4 câu hỏi dưới 10 phút.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. So sánh 2 biến thể Summary Completion (Collins Reading for IELTS)',
        body: 'Hiểu đúng loại đề giúp bạn không tìm nhầm từ nguyên văn khi đề yêu cầu chọn từ đồng nghĩa trong hộp.',
        tips: [
          'Biến thể 1 (No box): Từ đáp án nằm nguyên vẹn trong bài đọc — KHÔNG được tự biến đổi dạng từ.',
          'Biến thể 2 (With Word Box): Gạch loại các từ sai từ loại trong hộp trước, rồi ghép nghĩa đồng nghĩa với câu gốc trong bài.',
        ],
      },
      {
        heading: '2. Chiến thuật làm bài trên máy tính',
        body: 'Màn hình chia đôi giúp bạn nhìn câu Summary bên phải và kéo chuột tìm Paraphrase bên trái rất nhanh.',
        tips: [
          'Highlight câu chứa đáp án bên trái để kiểm tra lại chính tả trong 1 phút cuối.',
        ],
      },
    ],
    vocab: [
      { term: 'biophilic', phonetic: '/ˌbaɪ.əʊˈfɪl.ɪk/', meaning: 'gắn kết với thiên nhiên (kiến trúc xanh)', example: 'Biophilic office towers incorporate living walls and natural daylight.' },
      { term: 'longitudinal study', phonetic: '/ˌlɒn.dʒɪˈtjuː.dɪ.nəl ˈstʌd.i/', meaning: 'nghiên cứu theo dõi dài hạn', example: 'A longitudinal study tracked employee concentration over five years.' },
      { term: 'upfront cost', phonetic: '/ˌʌpˈfrʌnt kɒst/', meaning: 'chi phí đầu tư ban đầu', example: 'Green roofs have higher upfront costs but lower lifecycle energy bills.' },
      { term: 'incentive', phonetic: '/ɪnˈsen.tɪv/', meaning: 'chính sách ưu đãi khuyến khích', example: 'Municipal tax incentives accelerate sustainable building retrofits.' },
    ],
    quickCheck: {
      question: 'Với dạng Summary Completion yêu cầu "Choose ONE WORD ONLY from the passage", điều nào sau đây đúng?',
      options: [
        'Bạn được phép tự đổi danh từ số ít trong bài thành số nhiều nếu thích',
        'Từ điền vào phải giữ nguyên chính tả từ bài đọc và khớp đúng ngữ pháp chỗ trống',
        'Bạn có thể viết hai từ nếu thấy hợp nghĩa hơn',
        'Các câu hỏi luôn bị xáo trộn thứ tự từ cuối bài lên đầu bài',
      ],
      answerIndex: 1,
      explanation: 'Khi đề yêu cầu lấy từ từ bài đọc, đáp án phải là chính xác từ xuất hiện trong văn bản, không vượt quá giới hạn từ và phải khớp ngữ pháp câu tóm tắt.',
    },
  },

  '1e500001-0000-0000-0000-000000000014': {
    skill: 'READING',
    bandTarget: 'Band 5.5 – 6.5',
    summary:
      'Giải mã 2 dạng câu hỏi ngốn thời gian nhất trong Cambridge IELTS 18–19: Matching Information (tìm đoạn chứa chi tiết) và Multiple Choice (bẫy suy diễn & từ đồng nghĩa).',
    objectives: [
      'Biết thứ tự làm bài thông minh: luôn làm Matching Information SAU CÙNG trong một Passage.',
      'Áp dụng chiến thuật loại trừ 3 bẫy kinh điển trong Multiple Choice: Too Extreme, Half-True và Not Mentioned.',
      'Đọc hiểu chính xác mối quan hệ nguyên nhân – kết quả và so sánh trong câu văn học thuật.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Chiến thuật vàng',
        heading: 'Tại sao nên làm Matching Information cuối cùng?',
        bullets: [
          'Khác với TFNG, Matching Information KHÔNG theo thứ tự bài đọc và có thể dùng 1 đoạn văn cho 2 câu hỏi ("NB: You may use any letter more than once").',
          'Nếu bạn làm các dạng Completion / TFNG trước, bạn đã đọc qua 70% bài đọc và nhớ sơ đồ từng đoạn.',
          'Quay lại Matching Information sau cùng giúp giảm một nửa thời gian lật đi lật lại.',
        ],
        example: {
          label: 'Dấu hiệu nhận diện nhanh',
          text: '"a comparison between two materials" · "an example of a failed experiment" · "the financial cost of..."',
          highlight: 'Đừng chỉ tìm từ khóa chủ đề — hãy tìm CHỨC NĂNG thông tin (so sánh, con số, lý do, ví dụ).',
        },
      },
      {
        startSec: 260,
        tag: 'Multiple Choice',
        heading: 'Quy trình 4 bước giải Multiple Choice chuẩn Cambridge 18–19',
        bullets: [
          'Bước 1: Đọc câu dẫn (Stem) và định vị đúng đoạn chứa thông tin — chưa cần đọc kỹ 4 lựa chọn A–D.',
          'Bước 2: Đọc kỹ 2–3 câu quanh từ khóa trong bài đọc để tự hình thành câu trả lời bằng ngôn ngữ của mình.',
          'Bước 3: Đối chiếu với 4 phương án A–D và gạch thẳng tay 3 phương án nhiễu.',
          'Bước 4: Kiểm tra xem đáp án chọn có paraphrase trọn vẹn ý trong bài hay chỉ trùng từ rời rạc.',
        ],
      },
      {
        startSec: 520,
        tag: '3 Bẫy nhiễu kinh điển',
        heading: 'Cách nhận ra đáp án sai được thiết kế để dụ thí sinh',
        bullets: [
          'Bẫy Copy từ khóa (Word Spotting): Phương án chứa y hệt từ trong bài nhưng đảo ngược nghĩa hoặc ghép sai chủ ngữ.',
          'Bẫy Cực đoan (Extreme Qualifiers): Chèn thêm "all, exclusively, never, completely" khi bài chỉ nói "some / often".',
          'Bẫy Nửa đúng nửa sai: Vế đầu rất đúng, nhưng vế sau bịa thêm chi tiết không hề có trong văn bản.',
        ],
      },
      {
        startSec: 700,
        tag: 'Quản trị thời gian',
        heading: 'Kỷ luật 1.5 phút/câu để không bị hụt Passage 3',
        bullets: [
          'Nếu phân vân giữa 2 phương án quá 90 giây, gắn cờ (Review Flag) trên giao diện thi máy và đi tiếp.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Phân biệt Matching Headings vs Matching Information',
        body: 'Rất nhiều thí sinh nhầm 2 dạng này nên áp dụng sai kỹ thuật đọc.',
        tips: [
          'Matching Headings hỏi Ý CHÍNH toàn đoạn (đọc câu chủ đề & ý bao trùm).',
          'Matching Information hỏi 1 CHI TIẾT CỤ THỂ ẩn ở bất kỳ câu nào trong đoạn (đọc kỹ từ chỉ loại thông tin như reason, example, criticism, statistic).',
        ],
      },
      {
        heading: '2. Luyện tập đối chiếu đáp án theo Cambridge 18–19',
        body: 'Sau mỗi bài đọc, hãy lập bảng 2 cột: [Từ khóa trong câu hỏi] ↔ [Cách Paraphrase trong bài đọc]. Chỉ sau 10 bài, khả năng bắt đồng nghĩa của bạn sẽ tăng vọt.',
        tips: [
          'Sử dụng công cụ Highlight trên giao diện thi máy để đánh dấu ngay câu chứng cứ.',
        ],
      },
    ],
    vocab: [
      { term: 'distractor', phonetic: '/dɪˈstræk.tər/', meaning: 'phương án gây nhiễu', example: 'IELTS multiple-choice questions often include distractors that copy words from the text.' },
      { term: 'qualifier', phonetic: '/ˈkwɒl.ɪ.faɪ.ər/', meaning: 'từ hạn định mức độ (all, some, mainly)', example: 'Watch out for extreme qualifiers like "always" or "only" in Reading options.' },
      { term: 'corroborate', phonetic: '/kəˈrɒb.ə.reɪt/', meaning: 'củng cố bằng chứng cứ', example: 'Archaeological findings corroborate early maritime trade records.' },
      { term: 'critique', phonetic: '/krɪˈtiːk/', meaning: 'bài phê bình, đánh giá phản biện', example: 'Paragraph D presents a sharp critique of conventional urban zoning.' },
    ],
    quickCheck: {
      question: 'Thứ tự làm bài tối ưu khi một Reading Passage có cả TFNG, Summary Completion và Matching Information là gì?',
      options: [
        'Làm Matching Information đầu tiên để đỡ quên',
        'Làm TFNG và Summary Completion trước, để Matching Information cuối cùng sau khi đã nắm bố cục các đoạn',
        'Đọc kỹ từng chữ của cả bài từ đầu đến cuối rồi mới xem câu hỏi',
        'Chọn ngẫu nhiên chữ cái để tiết kiệm thời gian',
      ],
      answerIndex: 1,
      explanation: 'Vì Matching Information không theo thứ tự bài đọc, làm nó sau cùng giúp bạn tận dụng trí nhớ về nội dung từng đoạn đã đọc qua ở các dạng câu hỏi trước.',
    },
  },

  '1e500001-0000-0000-0000-000000000015': {
    skill: 'WRITING',
    bandTarget: 'Band 5.5 – 6.5',
    summary:
      'Xây dựng bài viết IELTS Academic Writing Task 1 (Line Graph & Bar Chart) từng bước theo IELTS Writing Step by Step: viết Introduction paraphrase gọn, Overview chuẩn 2 câu và Body chọn lọc số liệu sắc nét.',
    objectives: [
      'Nắm vững cấu trúc 4 đoạn chuẩn 160–190 từ hoàn thành gọn trong 20 phút.',
      'Viết câu Overview nêu bật 2 xu hướng tổng thể rõ rệt mà KHÔNG liệt kê số liệu chi tiết.',
      'Vận dụng linh hoạt 3 cấu trúc mô tả xu hướng (Verb+Adverb, There was a + Adj+Noun, Witnessed/Experienced a + Adj+Noun).',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Bố cục 4 đoạn chuẩn',
        heading: 'Công thức 20 phút cho Line Graph & Bar Chart',
        bullets: [
          'Đoạn 1 — Introduction (1–2 câu): Paraphrase đề bài (đối tượng, đơn vị đo, mốc thời gian).',
          'Đoạn 2 — Overview (2 câu): Tóm tắt xu hướng chính (tăng/giảm) và đối tượng cao nhất/thấp nhất — TUYỆT ĐỐI không ghi số liệu cụ thể.',
          'Đoạn 3 & 4 — Body 1 & Body 2 (mỗi đoạn 3–4 câu): Nhóm số liệu thông minh theo xu hướng hoặc theo mốc thời gian và luôn có SO SÁNH.',
        ],
        example: {
          label: 'Overview mẫu Band 7.0',
          text: '"Overall, digital loans (e-books and academic journals) experienced marked upward trajectories over the decade, whereas printed textbook borrowing declined sharply. By 2025, e-books had overtaken print materials to become by far the most borrowed format."',
          highlight: 'Không nêu con số cụ thể nhưng đọc lên thấy ngay toàn cảnh bức tranh!',
        },
        narration: 'A strong Task 1 overview summarises the dominant trends and major contrasts without quoting raw figures.',
      },
      {
        startSec: 280,
        tag: 'Đa dạng cấu trúc câu',
        heading: '3 mẫu câu mô tả biến động ăn điểm GRA',
        bullets: [
          'Mẫu 1 (S + V + Adv): E-book loans surged dramatically from 25,000 in 2015 to 148,000 in 2025.',
          'Mẫu 2 (There was a + Adj + N): There was a steady climb in academic journal loans, nearly doubling over the ten-year period.',
          'Mẫu 3 (Time/Subject + witnessed + a + Adj + N): Printed textbooks witnessed a steep contraction, falling by roughly two-thirds to 42,000.',
        ],
      },
      {
        startSec: 580,
        tag: 'Ngôn ngữ so sánh',
        heading: 'Tránh liệt kê rời rạc bằng các cấu trúc so sánh tự nhiên',
        bullets: [
          'Gấp đôi / Gấp ba: double, triple, threefold higher than, roughly twice as high as.',
          'Đối lập mượt mà: whereas, while, in stark contrast to, compared with, overtaking.',
          'Dùng chuẩn giới từ số liệu: rise BY 30% (mức chênh lệch) vs rise TO 80% (điểm đích); stand AT 50k.',
        ],
      },
      {
        startSec: 820,
        tag: 'Sửa lỗi phổ biến',
        heading: '3 lỗi khiến bài Task 1 bị kẹt ở Band 5.5',
        bullets: [
          'Thiếu Overview hoặc ghép Overview vào cuối bài quá sơ sài.',
          'Đưa ý kiến cá nhân hoặc suy đoán nguyên nhân không có trong biểu đồ ("because students prefer phones").',
          'Sai thì động từ (biểu đồ năm 2015–2025 đã qua phải dùng Quá khứ đơn, trừ khi có năm dự báo tương lai).',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Nguyên tắc gom nhóm số liệu trong Body 1 & Body 2',
        body: 'Đừng mô tả từng năm một kiểu liệt kê máy móc ("In 2015 it was X, in 2016 it was Y..."). Giám khảo chấm điểm Task Achievement dựa trên khả năng CHỌN LỌC và SO SÁNH điểm nổi bật.',
        tips: [
          'Gom các đường cùng xu hướng TĂNG vào Body 1, đường GIẢM/BIẾN ĐỘNG vào Body 2.',
          'Luôn nêu rõ điểm bắt đầu, điểm giao cắt (overtook), đỉnh/đáy (peak/trough) và điểm kết thúc.',
        ],
      },
      {
        heading: '2. Thực hành chấm AI 5 tab ngay sau bài học',
        body: 'Làm bài Writing Task 1: University Library Digital vs Print Loans để AI kiểm tra cấu trúc Overview, giới từ số liệu và gợi ý phiên bản nâng cấp Band 7.5+.',
        tips: [
          'Giữ bài viết trong khoảng 165–195 từ và dành 2 phút cuối kiểm tra thì động từ + giới từ (by/to/at).',
        ],
      },
    ],
    vocab: [
      { term: 'trajectory', phonetic: '/trəˈdʒek.tər.i/', meaning: 'quỹ đạo, xu hướng biến động', example: 'Digital book loans followed a steep upward trajectory throughout the decade.' },
      { term: 'overtake', phonetic: '/ˌəʊ.vəˈteɪk/', meaning: 'vượt qua (về số lượng/tỷ lệ)', example: 'E-book circulation overtook printed textbooks in 2020.' },
      { term: 'plummet', phonetic: '/ˈplʌm.ɪt/', meaning: 'giảm lao dốc mạnh', example: 'Print textbook borrowing plummeted from 120,000 to just 42,000.' },
      { term: 'in stark contrast', phonetic: '/ɪn stɑːk ˈkɒn.trɑːst/', meaning: 'trái ngược hoàn toàn', example: 'In stark contrast to print loans, journal downloads climbed steadily.' },
    ],
    quickCheck: {
      question: 'Đâu là câu dùng đúng giới từ mô tả số liệu tăng từ 20% lên 50%?',
      options: [
        'The figure rose to 30% between 2015 and 2025.',
        'The figure rose by 30%, reaching 50% in 2025.',
        'The figure rose at 50% in 2025.',
        'The figure stood to 50% in 2025.',
      ],
      answerIndex: 1,
      explanation: 'Dùng "rise BY + mức chênh lệch (30%)" và "rise TO / reach + điểm đích (50%)"; "stand AT" dùng cho mốc tĩnh.',
    },
  },

  '1e500001-0000-0000-0000-000000000016': {
    skill: 'WRITING',
    bandTarget: 'Band 5.5 – 6.5',
    summary:
      'Làm chủ nghệ thuật Paraphrase học thuật và liên kết đoạn mạch lạc theo giáo trình Longman Essay Activators: tránh lặp từ đơn điệu mà vẫn tự nhiên, chính xác ngữ cảnh.',
    objectives: [
      'Áp dụng thành thạo 4 kỹ thuật Paraphrase (Từ đồng nghĩa chính xác, Đổi từ loại, Đổi Chủ động/Bị động, Dùng chủ ngữ giả).',
      'Nâng cấp các từ phổ thông ("important, big problem, help, bad") bằng hệ collocations chuẩn Longman Essay Activators.',
      'Dùng các từ nối (Cohesive Devices) linh hoạt ở giữa câu thay vì nhồi nhét "Firstly / Secondly / Moreover" đầu mọi câu.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Longman Essay Activators',
        heading: 'Nâng cấp động từ & tính từ học thuật theo chức năng lập luận',
        bullets: [
          'Thay "make worse" → exacerbate, aggravate, compound (a shortage / congestion).',
          'Thay "reduce a problem" → alleviate, mitigate, curb, tackle (poverty / emissions).',
          'Thay "very important" → pivotal, indispensable, paramount, instrumental.',
        ],
        example: {
          label: 'So sánh Band 5.5 vs Band 7.0',
          text: '5.5: "Cars make air pollution very bad in big cities."  →  7.0: "Private vehicle dependence severely exacerbates air quality degradation in densely populated metropolises."',
          highlight: 'Dùng đúng collocation tự nhiên quan trọng hơn nhiều việc tra từ điển tìm từ lạ.',
        },
      },
      {
        startSec: 260,
        tag: '4 Kỹ thuật Paraphrase',
        heading: 'Paraphrase an toàn không bị sai nghĩa gốc',
        bullets: [
          'Cách 1 — Đổi từ loại (Nominalization): "Governments should invest..." → "Public investment in..."',
          'Cách 2 — Đổi dạng câu: Chủ động ↔ Bị động hoặc dùng cấu trúc "It is widely argued that...".',
          'Cách 3 — Thay cụm danh từ cụ thể hơn: "young people" → "adolescents / young adults"; "old people" → "senior citizens / retirees".',
          'Cảnh báo: Không bao giờ đổi các từ kỹ thuật cố định như "climate change", "public transport", "university".',
        ],
      },
      {
        startSec: 520,
        tag: 'Coherence & Cohesion',
        heading: 'Liên kết bằng đại từ quy chiếu (Referencing) chuẩn Band 7.0+',
        bullets: [
          'Thay vì lặp lại cả cụm danh từ dài, hãy dùng: "this shift", "such policies", "these measures", "the former / the latter".',
          'Đặt liên từ trong câu ("however" giữa 2 dấu phẩy, "thereby + V-ing", "which in turn + V") giúp văn phong trôi chảy tự nhiên.',
        ],
      },
      {
        startSec: 700,
        tag: 'Tránh lỗi máy móc',
        heading: 'Hội chứng "Over-linking" khiến điểm CC bị trừ',
        bullets: [
          'Đừng bắt đầu mọi câu trong thân bài bằng từ nối cứng nhắc (Furthermore, In addition, Besides, Therefore).',
          'Mỗi đoạn 4–5 câu chỉ nên dùng 2–3 liên từ chọn lọc kết hợp với cấu trúc câu nhân–quả tự nhiên.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Bản đồ Paraphrase cốt lõi theo Longman Essay Activators',
        body: 'Bộ sách Longman Essay Activators phân loại từ vựng không theo chủ đề mà theo HÀNH ĐỘNG VIẾT (so sánh, chứng minh nguyên nhân, nêu giải pháp, nhượng bộ). Đây là công cụ tuyệt vời để viết được mọi đề Task 2.',
        tips: [
          'Nhóm Nguyên nhân: stem from, be attributable to, give rise to, trigger.',
          'Nhóm Nhượng bộ: Admittedly, Granted that, While it is undeniable that..., Nonetheless.',
        ],
      },
      {
        heading: '2. Kết hợp ôn Flashcard Longman trên hệ thống',
        body: 'Vào mục Flashcards → mở bộ thẻ "Longman Essay Activators — Academic Paraphrasing" để luyện nhớ nhanh các động từ học thuật đắt giá.',
        tips: [
          'Luôn học từ theo cụm Động từ + Danh từ (alleviate poverty, curb emissions) để không sai giới từ.',
        ],
      },
    ],
    vocab: [
      { term: 'alleviate', phonetic: '/əˈliː.vi.eɪt/', meaning: 'làm giảm nhẹ gánh nặng/vấn đề', example: 'Affordable childcare can alleviate financial pressure on young families.' },
      { term: 'exacerbate', phonetic: '/ɪɡˈzæs.ə.beɪt/', meaning: 'làm trầm trọng thêm', example: 'Urban sprawl continues to exacerbate daily commuting times.' },
      { term: 'attributable to', phonetic: '/əˈtrɪb.jə.tə.bəl tuː/', meaning: 'có nguyên nhân bắt nguồn từ', example: 'The decline in print sales is largely attributable to mobile reading habits.' },
      { term: 'thereby', phonetic: '/ˌðeəˈbaɪ/', meaning: 'nhờ đó mà, qua đó (+ V-ing)', example: 'Cities can expand bike lanes, thereby lowering short-distance car emissions.' },
    ],
    quickCheck: {
      question: 'Cách nào giúp tăng điểm Coherence & Cohesion lên Band 7.0+ hiệu quả nhất?',
      options: [
        'Bắt đầu mọi câu trong đoạn bằng Firstly, Secondly, Moreover, Furthermore, In conclusion',
        'Kết hợp liên từ chọn lọc với đại từ quy chiếu ("this policy", "such measures") và mệnh đề kết quả ("thereby + V-ing")',
        'Paraphrase mọi từ kể cả thuật ngữ khoa học cố định thành từ hiếm trong từ điển',
        'Viết mỗi câu chỉ dài 5–6 từ cho dễ đọc',
      ],
      answerIndex: 1,
      explanation: 'Giám khảo đánh giá rất cao sự liên kết tự nhiên qua referencing ("this shift", "such measures") và tránh lạm dụng liên từ đầu câu máy móc.',
    },
  },

  '1e500001-0000-0000-0000-000000000017': {
    skill: 'SPEAKING',
    bandTarget: 'Band 5.5 – 6.5',
    summary:
      'Ứng dụng trực tiếp sách "31 High-Scoring Formulas to Answer the IELTS Speaking Questions" vào Part 1 & Part 2: chấm dứt cảnh trả lời cụt lủn hoặc ấp úng tìm ý.',
    objectives: [
      'Ghi nhớ 6 công thức phản xạ xuất hiện nhiều nhất trong Part 1 (Liking, Disliking, Frequency, Comparing Past vs Present, Types of X).',
      'Xây dựng câu trả lời Part 1 dài chuẩn 2–3 câu (20–30 giây) tự nhiên, không học thuộc vẹt.',
      'Chuyển đổi mượt sang khung kể chuyện 4 bước cho Part 2 Cue Card.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Công thức 1 & 2 · Part 1',
        heading: 'Trả lời câu hỏi "Do you like X?" và "How often do you X?"',
        bullets: [
          'Công thức Liking: Khẳng định tự nhiên ("I’m quite fond of..." / "I’m really into...") → Lý do cụ thể → Cảm xúc hoặc ví dụ gần nhất.',
          'Công thức Frequency: Đừng chỉ nói "Sometimes"! Hãy phân nhánh theo bối cảnh ("It depends on my schedule: during exam season..., whereas on weekends...").',
          'Kỹ thuật phân nhánh "It depends" tự động kéo dài câu trả lời và mở ra câu phức điều kiện (GRA Band 7.0)!',
        ],
        example: {
          label: 'Áp dụng công thức Frequency',
          text: 'Q: How often do you cook?  →  "Well, it really depends on how hectic my university week is. From Monday to Friday I mostly grab quick meals near campus, whereas on Sundays I love cooking a proper Vietnamese hotpot with my flatmates."',
          highlight: '2 câu tự nhiên nhưng có đủ: discourse marker, từ vựng tự nhiên (hectic, flatmates), mệnh đề tương phản (whereas).',
        },
        narration: 'Using conditional branching like "it depends on my schedule" naturally extends your Part 1 answers with complex grammar.',
      },
      {
        startSec: 260,
        tag: 'Công thức 3 & 4 · Part 1',
        heading: 'Câu hỏi "Types of X" và "Did you X when you were a child?"',
        bullets: [
          'Types of X: Nêu bức tranh chung ("There’s quite a variety of...") → Kể 2 nhóm tiêu biểu nhất → Nhấn nhóm bạn thích nhất.',
          'Past vs Present: Dùng "used to + V" hoặc "would + V" cho quá khứ, nối sang hiện tại bằng "these days / nowadays".',
        ],
      },
      {
        startSec: 520,
        tag: 'Công thức Part 2',
        heading: 'Khung 4 phần nói liền mạch 2 phút không liếc đồng hồ',
        bullets: [
          '15 giây mở đầu: Giới thiệu đối tượng bằng 1 câu súc tích + bối cảnh ("I’d like to talk about...").',
          '45 giây mô tả cốt lõi: Giải quyết 2–3 gạch đầu dòng đầu trên Cue Card kèm chi tiết giác quan.',
          '40 giây cao trào / kỷ niệm cụ thể: Kể 1 tình huống nhỏ khiến chủ đề trở nên sống động.',
          '20 giây cảm nhận & liên hệ tương lai: Giải thích vì sao điều đó có ý nghĩa với bạn.',
        ],
      },
      {
        startSec: 740,
        tag: 'Tránh học thuộc lòng',
        heading: 'Dùng công thức như "khung xương", thay "thịt" bằng trải nghiệm thật',
        bullets: [
          'Giám khảo phát hiện ngay bài học thuộc qua ngữ điệu đều đều và tốc độ bất thường.',
          'Ghi nhớ khung dẫn dắt, nhưng hãy luôn nói về kỷ niệm và sở thích thật của chính bạn.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Tổng hợp 6 công thức cốt lõi từ 31 High-Scoring Formulas',
        body: 'Sách 31 High-Scoring Formulas chia toàn bộ câu hỏi IELTS Speaking thành các nhóm chức năng rõ ràng giúp bạn phản xạ trong 1 giây ngay khi nghe giám khảo hỏi.',
        tips: [
          'Preference: "If I had to choose between A and B, I’d definitely lean towards A because..."',
          'Future plans: "Down the road, I’m hoping to... provided that..."',
        ],
      },
      {
        heading: '2. Luyện thu âm & chấm Whisper AI',
        body: 'Sau khi học xong công thức, hãy bấm vào bài Speaking Practice để thu âm 1–2 phút và xem điểm 4 tiêu chí + tốc độ nói (WPM).',
        tips: [
          'Giữ tốc độ nói ổn định 120–145 từ/phút, ngắt nghỉ theo cụm nghĩa (chunking) thay vì nói quá nhanh.',
        ],
      },
    ],
    vocab: [
      { term: 'hectic', phonetic: '/ˈhek.tɪk/', meaning: 'bận rộn, quay cuồng', example: 'During a hectic exam week, I barely have time to cook from scratch.' },
      { term: 'lean towards', phonetic: '/liːn təˈwɔːdz/', meaning: 'nghiêng về lựa chọn nào hơn', example: 'Between ebooks and paperbacks, I still lean towards physical books.' },
      { term: 'unwind', phonetic: '/ʌnˈwaɪnd/', meaning: 'thư giãn, xả hơi sau giờ học/làm', example: 'Going for an evening jog helps me unwind after long lectures.' },
      { term: 'down the road', phonetic: '/daʊn ðə rəʊd/', meaning: 'trong tương lai sau này', example: 'Down the road, I hope to work on renewable energy projects abroad.' },
    ],
    quickCheck: {
      question: 'Trong IELTS Speaking Part 1, kỹ thuật nào giúp bạn vừa mở rộng câu trả lời tự nhiên vừa ghi điểm ngữ pháp câu phức?',
      options: [
        'Chỉ trả lời "Yes, I do" thật nhanh để chuyển sang câu kế tiếp',
        'Phân nhánh theo bối cảnh bằng "It depends..." kết hợp so sánh 2 tình huống (whereas / while)',
        'Đọc thuộc lòng 1 đoạn văn dài 2 phút cho mỗi câu hỏi Part 1',
        'Dùng thật nhiều từ vựng học thuật cổ điển không dùng trong giao tiếp',
      ],
      answerIndex: 1,
      explanation: 'Phân nhánh "It depends..." tạo độ dài lý tưởng 2–3 câu, giúp câu trả lời chân thực và tự nhiên kích hoạt cấu trúc câu phức.',
    },
  },

  '1e500001-0000-0000-0000-000000000018': {
    skill: 'SPEAKING',
    bandTarget: 'Band 5.5 – 6.5',
    summary:
      'Xây dựng vốn Collocations theo chủ đề và từ đệm tự nhiên (Fluency Builders) chuẩn Collins Speaking for IELTS giúp giọng nói trôi chảy, hạn chế "ờ, à" khi suy nghĩ ý tưởng.',
    objectives: [
      'Thay thế khoảng lặng chết ("umm, err") bằng bộ Fluency Fillers tự nhiên của người bản xứ.',
      'Nắm vững 12 collocations phổ biến cho 4 nhóm chủ đề vàng: Education, Technology, Environment, Health.',
      'Rèn kỹ năng tự sửa lỗi nhẹ nhàng (Self-correction) mà không làm đứt mạch nói.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Fluency & Coherence',
        heading: 'Mua thêm 2 giây suy nghĩ bằng Fluency Builders tự nhiên',
        bullets: [
          'Mở đầu tự nhiên: "That’s an interesting question — off the top of my head...", "To be completely honest...".',
          'Khi cần sắp xếp ý: "Let me think for a second — I’d say the main reason is...".',
          'Chốt ý gọn gàng: "So yeah, all things considered...", "That’s basically why I enjoy it so much."',
        ],
        example: {
          label: 'Chuyển đổi mượt mà',
          text: '"Off the top of my head, the biggest perk of studying at a technical university is the hands-on lab experience."',
          highlight: 'Tạo nhịp điệu tự nhiên giúp giám khảo đánh giá cao tiêu chí Fluency ngay từ giây đầu.',
        },
      },
      {
        startSec: 250,
        tag: 'Collins Speaking Collocations',
        heading: 'Cụm từ tự nhiên thay cho cách dịch word-by-word',
        bullets: [
          'KHÔNG nói "do mistakes / big traffic" → NÓI: "make mistakes / heavy traffic".',
          'Học tập: "hands-on experience", "hit the books", "meet tight deadlines", "broaden my horizons".',
          'Đời sống: "strike a work-life balance", "lead a sedentary lifestyle", "quality time with family".',
        ],
      },
      {
        startSec: 500,
        tag: 'Self-Correction',
        heading: 'Xử lý thế nào khi lỡ nói sai thì động từ?',
        bullets: [
          'Nếu phát hiện ngay lỗi sai rõ ràng ("Yesterday I go — sorry, I went to..."), sửa nhẹ trong 0.5 giây rồi nói tiếp.',
          'Đừng dừng lại xin lỗi dài dòng hay nói lặp lại cả câu từ đầu — điều đó làm tụt điểm Fluency nặng hơn lỗi ngữ pháp nhỏ.',
        ],
      },
      {
        startSec: 680,
        tag: 'Thực hành',
        heading: 'Luyện kết hợp Flashcard & Ghi âm 60 giây',
        bullets: [
          'Chọn 3 collocations từ bảng bên dưới và thử đặt câu nói thành tiếng liên tục trong 60 giây không dừng.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Tại sao Collocations quyết định mốc Band 6.5 → 7.0 Speaking?',
        body: 'Trong thang điểm Lexical Resource chính thức của IDP & British Council, khả năng sử dụng cụm từ kết hợp tự nhiên (collocational awareness) là ranh giới trực tiếp giữa Band 6.0 và Band 7.0.',
        tips: [
          'Ghi chú từ mới theo cụm 3–4 từ thay vì từng từ đơn lẻ.',
          'Tránh nhồi nhét thành ngữ sáo rỗng ("raining cats and dogs", "every coin has two sides") — ưu tiên collocations tự nhiên.',
        ],
      },
    ],
    vocab: [
      { term: 'hands-on experience', phonetic: '/ˌhændzˈɒn ɪkˈspɪə.ri.əns/', meaning: 'kinh nghiệm thực hành thực tế', example: 'Engineering labs give students valuable hands-on experience.' },
      { term: 'strike a balance', phonetic: '/straɪk ə ˈbæl.əns/', meaning: 'tìm điểm cân bằng', example: 'It can be tough to strike a balance between part-time work and exams.' },
      { term: 'sedentary lifestyle', phonetic: '/ˈsed.ən.tər.i ˈlaɪf.staɪl/', meaning: 'lối sống ít vận động', example: 'Desk jobs often push young workers into a sedentary lifestyle.' },
      { term: 'off the top of my head', phonetic: '/ɒf ðə tɒp əv maɪ hed/', meaning: 'ngay lúc này tôi nghĩ tới (cụm đệm tự nhiên)', example: 'Off the top of my head, Da Nang is the cleanest city I have visited.' },
    ],
    quickCheck: {
      question: 'Cụm từ nào thể hiện cách dùng Collocation tự nhiên chuẩn IELTS Speaking?',
      options: [
        'do a lot of mistakes during the exam',
        'make heavy traffic in the city centre',
        'strike a healthy balance between study and rest',
        'take a big experience from the course',
      ],
      answerIndex: 2,
      explanation: '"Strike a balance" là collocation chuẩn tự nhiên; các đáp án còn lại sai kết hợp từ (đúng phải là make mistakes, face heavy traffic, gain valuable experience).',
    },
  },

  // ================= COURSE 2: Listening & Reading Intensive (+4) =================
  '1e500002-0000-0000-0000-000000000011': {
    skill: 'LISTENING',
    bandTarget: 'Band 6.0 – 7.0',
    summary:
      'Bí quyết ăn trọn 10/10 câu Form, Table & Note Completion (Section 1 & 4) trích lọc từ Recent Actual Listening Tests: bắt chính xác tên riêng đánh vần, bẫy đổi ngày, mức giá giảm giá và số điện thoại.',
    objectives: [
      'Nghe và chép chuẩn xác 100% các cặp chữ cái dễ nhầm khi đánh vần (A/E/I, G/J, M/N, B/P/V, double letters).',
      'Phân biệt mức giá gốc (standard fee) và mức giá cuối cùng sau ưu đãi sinh viên/đặt sớm.',
      'Đọc tiêu đề cột trong Table Completion để đoán nhanh cấu trúc song song của các hàng.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Section 1 · Đánh vần tên',
        heading: 'Chống nhầm lẫn các chữ cái kinh điển trong IELTS',
        bullets: [
          'Cặp nguyên âm sát thủ: A (/eɪ/) vs E (/iː/) vs I (/aɪ/) vs R (/ɑː/).',
          'Cặp phụ âm dễ lẫn: G (/dʒiː/) vs J (/dʒeɪ/), C vs S, M vs N, V vs B.',
          'Nghe kỹ từ "double" (double-S → SS) và "capital" nếu là mã bưu điện (postcode VD: SW4 8KL).',
        ],
        example: {
          label: 'Bẫy đánh vần thực chiến',
          text: 'H-A-R-G-R-E-A-V-E-S (Hargreaves) · O-A-K-R-I-D-G-E (Oakridge).',
          highlight: 'Đừng đoán cách viết tên riêng — hãy tập trung chép từng chữ cái người nói đọc ra!',
        },
      },
      {
        startSec: 240,
        tag: 'Bẫy Số & Ngày tháng',
        heading: 'Vượt bẫy đổi lịch và giá chiết khấu trong hội thoại',
        bullets: [
          'Phân biệt trọng âm -teen (thirTEEN, fifTEEN) và -ty (THIRty, FIFty).',
          'Luôn kiểm tra đơn vị tiền tệ (£ / $ / €) đã in sẵn trước chỗ trống chưa để không ghi trùng.',
          'Ngày tháng chấp nhận cả "19 July", "July 19", "19th July" — thống nhất 1 kiểu ngắn gọn ("19 July") để tránh sai chính tả.',
        ],
      },
      {
        startSec: 500,
        tag: 'Table Completion',
        heading: 'Đọc bảng theo chiều ngang (Row by Row)',
        bullets: [
          'Thứ tự câu hỏi trong Table Completion luôn đi từ trái sang phải trên từng hàng, rồi mới xuống hàng dưới.',
          'Nhìn các ô ĐÃ ĐIỀN SẴN ở cùng cột để biết định dạng đáp án (danh từ số ít, danh từ số nhiều hay tính từ).',
        ],
      },
      {
        startSec: 650,
        tag: 'Thực chiến ngay',
        heading: 'Làm bài Listening Drill: Marine Conservation Volunteer Form',
        bullets: [
          'Chú ý 3 bẫy trong bài tập ngay bên dưới: đánh vần họ, đổi ngày khởi hành vì lịch thi đại học, và giảm giá sinh viên.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Nguyên tắc ghi đáp án chuẩn máy tính (IDP & British Council)',
        body: 'Trong bài thi máy tính, bạn gõ trực tiếp vào ô trống trong lúc nghe nên cần giữ nhịp mắt nhìn vào câu tiếp theo ngay sau khi gõ xong.',
        tips: [
          'Chữ hoa hay chữ thường đều được chấm đúng như nhau, nhưng viết hoa tên riêng giúp dễ soát lỗi hơn.',
          'Với câu hỏi viết số ("160"), gõ chữ số nhanh và ít rủi ro sai chính tả hơn viết bằng chữ.',
        ],
      },
    ],
    vocab: [
      { term: 'contribution fee', phonetic: '/ˌkɒn.trɪˈbjuː.ʃən fiː/', meaning: 'phí đóng góp tham gia chương trình', example: 'Full-time students pay a reduced weekly contribution fee of £160.' },
      { term: 'enquiry', phonetic: '/ɪnˈkwaɪə.ri/', meaning: 'yêu cầu hỏi thông tin', example: 'She submitted an online enquiry form before calling the volunteer desk.' },
      { term: 'shoreline', phonetic: '/ˈʃɔː.laɪn/', meaning: 'đường bờ biển', example: 'Volunteers need waterproof boots to survey rocky shorelines.' },
      { term: 'concession', phonetic: '/kənˈseʃ.ən/', meaning: 'vé/phí ưu đãi giảm giá (cho sinh viên, người cao tuổi)', example: 'Student concessions are available upon presenting a valid campus ID.' },
    ],
    quickCheck: {
      question: 'Trong bài nghe Form Completion có sẵn ký hiệu "£ _____ per week", người nói bảo "Normally £185, but for full-time students it drops to £160". Bạn điền gì?',
      options: ['£185', '185', '160', '£160 pounds'],
      answerIndex: 2,
      explanation: 'Vì ký hiệu £ đã có sẵn trước ô trống và người đăng ký là sinh viên toàn thời gian, đáp án gọn và chuẩn nhất là "160".',
    },
  },

  '1e500002-0000-0000-0000-000000000012': {
    skill: 'READING',
    bandTarget: 'Band 6.0 – 7.0',
    summary:
      'Phân biệt sắc bén YES / NO / NOT GIVEN (quan điểm tác giả) so với TRUE / FALSE / NOT GIVEN (sự thật khách quan) theo bộ Improve Your Reading Skills.',
    objectives: [
      'Nhận diện các tín hiệu thể hiện quan điểm tác giả (evaluative adjectives, modal verbs, reporting verbs).',
      'Không nhầm lẫn giữa quan điểm của "người khác được trích dẫn" với quan điểm thực sự của tác giả bài viết.',
      'Phân định rạch ròi giữa NO (trái ngược quan điểm) và NOT GIVEN (tác giả không bày tỏ ý kiến về khía cạnh đó).',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Bản chất YNNG',
        heading: 'YES/NO/NOT GIVEN hỏi QUAN ĐIỂM, không chỉ hỏi sự kiện',
        bullets: [
          'YES: Nhận định trùng khớp với quan điểm/lập luận mà tác giả đưa ra hoặc đồng tình.',
          'NO: Tác giả trực tiếp phản bác hoặc đưa ra quan điểm trái ngược.',
          'NOT GIVEN: Không thể suy ra tác giả đồng tình hay phản đối từ văn bản (tuyệt đối không tự suy luận bằng kiến thức ngoài).',
        ],
        example: {
          label: 'Soi dấu hiệu thái độ',
          text: '"Critics hailed scooters as the ultimate solution. Yet municipal data reveal a far more nuanced picture..."',
          highlight: 'Từ "Yet" báo hiệu tác giả KHÔNG đồng tình với quan điểm tuyệt đối "ultimate solution" ở câu trước!',
        },
      },
      {
        startSec: 280,
        tag: 'Bẫy trích dẫn',
        heading: 'Cẩn thận khi tác giả trích lời chuyên gia rồi bác bỏ',
        bullets: [
          'Cấu trúc kinh điển: "While proponents claim X, empirical evidence indicates Y."',
          'Quan điểm của tác giả nằm ở vế chính (Y), còn vế "While proponents claim" chỉ là tiền đề để phản biện.',
        ],
      },
      {
        startSec: 560,
        tag: 'Động từ đánh giá',
        heading: 'Từ vựng bộc lộ lập trường ngầm của tác giả',
        bullets: [
          'Đồng tình: demonstrate, confirm, compelling, convincingly, valuable.',
          'Nghi ngờ / Bác bỏ: flawed, overstated, misguided, fail to account for, arguably naive.',
        ],
      },
      {
        startSec: 740,
        tag: 'Luyện tập',
        heading: 'Áp dụng ngay vào Reading Drill: Urban Micro-Mobility',
        bullets: [
          'Đọc kỹ câu hỏi so sánh tỉ lệ thay thế chuyến đi bộ/xe buýt (58%) vs ô tô cá nhân trong bài tập đính kèm.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Mẹo kiểm tra chéo NO vs NOT GIVEN trong 10 giây',
        body: 'Thử viết câu PHỦ ĐỊNH của phát biểu trong đề bài. Nếu câu phủ định đó khớp rõ ràng với thông tin trong bài đọc → Đáp án là NO. Nếu cả câu gốc lẫn câu phủ định đều không tìm thấy chứng cứ trong bài → Chắc chắn là NOT GIVEN.',
        tips: [
          'Chú ý đặc biệt các câu có phép so sánh ("more effective than", "most popular") — nếu bài chỉ nói A hiệu quả mà không so sánh với B thì là NOT GIVEN.',
        ],
      },
    ],
    vocab: [
      { term: 'nuanced', phonetic: '/ˈnjuː.ɑːnst/', meaning: 'tinh tế, đa chiều, không phiến diện', example: 'Transport surveys present a far more nuanced view of e-scooters.' },
      { term: 'standalone', phonetic: '/ˈstænd.ə.ləʊn/', meaning: 'độc lập, xét riêng lẻ', example: 'Evaluating scooters on standalone trips ignores their rail-link benefits.' },
      { term: 'ridership', phonetic: '/ˈraɪ.də.ʃɪp/', meaning: 'lượng hành khách sử dụng giao thông công cộng', example: 'Unified fare cards boosted suburban rail ridership by 20 percent.' },
      { term: 'substitute for', phonetic: '/ˈsʌb.stɪ.tjuːt fɔːr/', meaning: 'thay thế cho', example: 'Short scooter rides often substitute for walking rather than car journeys.' },
    ],
    quickCheck: {
      question: 'Trong câu "While early investors claimed the app would eliminate traffic jams, recent studies show it mainly replaces short walks", quan điểm của tác giả là gì?',
      options: [
        'Tác giả đồng ý rằng ứng dụng sẽ xóa sổ ùn tắc giao thông',
        'Tác giả phản bác tuyên bố quá lạc quan đó dựa trên nghiên cứu gần đây',
        'Tác giả muốn cấm người dân đi bộ',
        'Tác giả không nhắc gì đến nghiên cứu gần đây',
      ],
      answerIndex: 1,
      explanation: 'Cấu trúc "While X claimed..., recent studies show Y" là cách tác giả dùng dữ liệu thực tế để bác bỏ nhận định ban đầu.',
    },
  },

  '1e500002-0000-0000-0000-000000000013': {
    skill: 'LISTENING',
    bandTarget: 'Band 6.0 – 7.5',
    summary:
      'Chiến thuật xử lý Flow-Chart & Diagram Completion (Section 3 & 4) theo chuẩn đề thi máy tính IDP & British Council: bắt từ nối trình tự, hiểu cơ chế kỹ thuật và kiểm soát chính tả danh từ chuyên ngành.',
    objectives: [
      'Đọc lướt mũi tên quy trình từ đầu đến cuối trong 30 giây chuẩn bị để hiểu logic đầu vào → xử lý → đầu ra.',
      'Nhận diện các động từ chuyển bước (firstly, subsequently, once filtered, this triggers, finally).',
      'Xử lý gọn cả dạng điền từ trực tiếp và dạng chọn đáp án từ danh sách chữ cái (A–H).',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Đọc cấu trúc mũi tên',
        heading: 'Flow-Chart là dạng bài DỄ BÁM MẠCH nhất trong Section 3–4',
        bullets: [
          'Mỗi hộp (box) trên sơ đồ ứng với 1 giai đoạn rõ ràng — bạn luôn biết chính xác người nói đang ở bước nào.',
          'Gạch chân động từ chính ở mỗi hộp (collect → sort → compress → melt) để chờ tín hiệu chuyển bước.',
          'Dự đoán ngay từ loại chỗ trống: danh từ chỉ bộ phận máy, chất liệu, hay kết quả của giai đoạn đó.',
        ],
      },
      {
        startSec: 270,
        tag: 'Tín hiệu chuyển bước',
        heading: 'Bộ từ khóa "Signposting" dẫn đường qua từng hộp sơ đồ',
        bullets: [
          'Bắt đầu: initially, at the outset, the first stage involves...',
          'Bước tiếp theo: following this, once that is complete, the material is then fed into...',
          'Cơ chế song song / vòng lặp: simultaneously, meanwhile, recycled back to...',
        ],
      },
      {
        startSec: 540,
        tag: 'Diagram Labelling',
        heading: 'Bắt từ mô tả hình dáng và vị trí bộ phận máy móc',
        bullets: [
          'Chú ý từ vựng hình học: cylindrical, funnel-shaped, hollow, perforated, at the base, along the rim, upper chamber.',
          'Không sợ thuật ngữ lạ: đề chỉ bắt điền các từ phổ thông hoặc đánh vần/lặp rõ ràng nếu là từ chuyên ngành.',
        ],
      },
      {
        startSec: 720,
        tag: 'Kiểm soát thi máy',
        heading: 'Tận dụng 2 phút cuối kiểm tra số nhiều và giới hạn từ',
        bullets: [
          'Trong bài thi máy tính IDP/BC, bạn có đúng 2 phút cuối thay vì 10 phút chép phiếu giấy — hãy gõ thẳng đáp án vào ô ngay khi nghe!',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Kỹ thuật nghe sơ đồ kỹ thuật không cần biết trước chuyên ngành',
        body: 'Nhiều học viên lo lắng khi gặp sơ đồ tuabin gió, nhà máy khử mặn hay cấu tạo ống kính. Thực tế IELTS chỉ kiểm tra kỹ năng nghe hiểu ngôn ngữ, không kiểm tra kiến thức kỹ sư.',
        tips: [
          'Đọc kỹ chú thích có sẵn trên hình để nắm tên các bộ phận neo.',
          'Nghe các cụm giải thích ngay sau thuật ngữ ("which acts as a...", "designed to trap...").',
        ],
      },
    ],
    vocab: [
      { term: 'subsequently', phonetic: '/ˈsʌb.sɪ.kwənt.li/', meaning: 'sau đó, kế tiếp', example: 'The sorted bottles are subsequently crushed and washed in hot water.' },
      { term: 'chamber', phonetic: '/ˈtʃeɪm.bər/', meaning: 'buồng, khoang chứa kín trong thiết bị', example: 'Seawater enters the upper evaporation chamber through porous wicks.' },
      { term: 'porous', phonetic: '/ˈpɔː.rəs/', meaning: 'xốp, có nhiều lỗ li ti cho nước/khí thấm qua', example: 'Porous asphalt absorbs tyre noise far better than smooth concrete.' },
      { term: 'trigger', phonetic: '/ˈtrɪɡ.ər/', meaning: 'kích hoạt, khởi phát một quá trình', example: 'Nocturnal cooling triggers natural convection inside the tank.' },
    ],
    quickCheck: {
      question: 'Trong bài thi IELTS Listening trên máy tính (IDP / British Council), bạn có bao nhiêu thời gian kiểm tra đáp án sau khi băng kết thúc?',
      options: ['10 phút giống thi giấy', '2 phút để rà soát chính tả và các ô bỏ trống', 'Không có thời gian kiểm tra', '15 phút'],
      answerIndex: 1,
      explanation: 'Thi máy tính cho phép gõ trực tiếp đáp án khi nghe nên cuối giờ chỉ có 2 phút kiểm tra lại chính tả, số nhiều và giới hạn từ.',
    },
  },

  '1e500002-0000-0000-0000-000000000014': {
    skill: 'READING',
    bandTarget: 'Band 6.0 – 7.5',
    summary:
      'Chiến lược tối ưu hóa bài thi IELTS Reading trên máy tính theo hướng dẫn chính thức của British Council Vietnam: tận dụng Split-Screen, Highlight có màu, quy tắc phân bổ 60 phút và soát lỗi.',
    objectives: [
      'Khai thác tối đa giao diện Split-Screen (bài đọc bên trái, câu hỏi bên phải) để không mất thời gian lật trang.',
      'Áp dụng chiến lược quản trị 60 phút: 15 phút Passage 1 · 20 phút Passage 2 · 25 phút Passage 3.',
      'Dùng hệ thống Review Flag và Copy-Paste kiểm soát 0 lỗi chính tả ở các câu điền từ.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Ưu thế thi máy tính',
        heading: '4 công cụ giúp tăng tốc Reading trên máy tính British Council',
        bullets: [
          'Split-Screen độc lập: Cuộn bài đọc bên trái mà câu hỏi bên phải đứng yên — cực kỳ lợi thế cho TFNG & Summary.',
          'Chuột phải → Highlight: Đánh dấu vàng tên riêng, số liệu, năm và câu chứng cứ ngay khi tìm thấy.',
          'Ghi chú ngắn (Notes): Gắn nhãn 3–4 từ tóm tắt ý chính cạnh mỗi đoạn A, B, C khi làm Matching Headings.',
          'Nút Review Flag: Đánh dấu câu phân vân dưới thanh điều hướng để quay lại xử lý trong 3 phút cuối.',
        ],
      },
      {
        startSec: 260,
        tag: 'Chiến lược 15–20–25',
        heading: 'Phân bổ 60 phút chuẩn khoa học cho 3 Passage',
        bullets: [
          'Passage 1 (15 phút — mục tiêu 12–13/13 câu): Bài dễ nhất, đọc nhanh, tuyệt đối không sa đà quá 17 phút.',
          'Passage 2 (20 phút — mục tiêu 10–12/13 câu): Độ khó trung bình, thường có Matching Headings/Information.',
          'Passage 3 (25 phút — mục tiêu 9–12/14 câu): Bài học thuật dài & nhiều câu suy luận, cần thời gian đọc sâu.',
        ],
      },
      {
        startSec: 520,
        tag: 'Quy tắc vàng Highlight',
        heading: 'Highlight thông minh — Đừng tô vàng cả đoạn văn!',
        bullets: [
          'Chỉ tô vàng: (1) Danh từ riêng / Năm / Con số, (2) Từ nối đảo chiều (however, yet, whereas), (3) Cụm chứng cứ cho câu đã làm.',
          'Tô quá nhiều chữ làm màn hình chói và mất tác dụng định vị nhanh.',
        ],
      },
      {
        startSec: 680,
        tag: 'Thực hành ngay',
        heading: 'Áp dụng vào bài thi Solar Desalination Plants',
        bullets: [
          'Thử bấm giờ đúng 12 phút, dùng tính năng Highlight trực tiếp trên màn hình bài đọc và rà soát chính tả câu Short Answer.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Tránh "hiệu ứng mỏi mắt" khi thi Reading 60 phút trên màn hình',
        body: 'Thí sinh quen đọc giấy lần đầu thi máy tính thường bị giảm tốc độ ở phút 40 do nhìn màn hình liên tục. Hãy luyện tập trực tiếp trên giao diện Split-Screen của IELTS HUST trước ngày thi ít nhất 4 tuần.',
        tips: [
          'Điều chỉnh cỡ chữ (Font Size) vừa tầm mắt ngay ở màn hình hướng dẫn trước khi bấm Start.',
          'Không bao giờ để trống bất kỳ ô đáp án nào — IELTS không trừ điểm câu trả lời sai.',
        ],
      },
    ],
    vocab: [
      { term: 'desalination', phonetic: '/ˌdiː.sæl.ɪˈneɪ.ʃən/', meaning: 'công nghệ khử muối tạo nước ngọt từ nước biển', example: 'Solar-thermal desalination supplies fresh drinking water to arid coastal towns.' },
      { term: 'brine', phonetic: '/braɪn/', meaning: 'nước muối đậm đặc (phụ phẩm khử mặn)', example: 'Conventional desalination plants discharge concentrated brine back into the sea.' },
      { term: 'nocturnal', phonetic: '/nɒkˈtɜː.nəl/', meaning: 'diễn ra vào ban đêm', example: 'Natural nocturnal convection flushes accumulated salt crystals overnight.' },
      { term: 'decentralized', phonetic: '/ˌdiːˈsen.trə.laɪzd/', meaning: 'phi tập trung, phân tán quy mô nhỏ', example: 'Modular units enable decentralized water production for remote islands.' },
    ],
    quickCheck: {
      question: 'Tỷ lệ phân bổ thời gian 60 phút tối ưu cho 3 Passage trong IELTS Academic Reading là bao nhiêu?',
      options: [
        '25 phút Passage 1 · 20 phút Passage 2 · 15 phút Passage 3',
        '15 phút Passage 1 · 20 phút Passage 2 · 25 phút Passage 3',
        '30 phút Passage 1 · 15 phút Passage 2 · 15 phút Passage 3',
        'Làm Passage 3 trước trong 40 phút rồi mới quay về Passage 1',
      ],
      answerIndex: 1,
      explanation: 'Độ khó tăng dần từ Passage 1 đến Passage 3, vì vậy dành 15–20–25 phút giúp bảo toàn điểm chắc chắn ở bài dễ và đủ thời gian phân tích bài khó.',
    },
  },

  // ================= COURSE 3: Pre-Foundation 0 - 4.5 (+4) =================
  '1e500003-0000-0000-0000-000000000011': {
    skill: 'LISTENING',
    bandTarget: 'Band 3.5 – 4.5',
    summary:
      'Xây nền nghe hiểu vững chắc cho người mới bắt đầu: bắt chính xác 100% số đếm, số thứ tự, ngày tháng, đánh vần bảng chữ cái và làm quen giọng Anh–Anh từ BBC 6-Minute Starter.',
    objectives: [
      'Phân biệt dứt điểm cặp số dễ sai nhất: 13/30, 14/40, 15/50, 16/60, 17/70, 18/80, 19/90.',
      'Nghe trôi chảy số điện thoại (oh, double, triple), giá tiền (£/$/p) và các tháng trong năm không sai chính tả.',
      'Bắt được ý chính khi người nói chỉnh sửa thông tin đơn giản trong Section 1.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Nền tảng số đếm',
        heading: 'Mẹo phân biệt trọng âm -teen và -ty trong 1 giây',
        bullets: [
          'Nhóm -teen (13–19): Trọng âm rơi vào âm tiết CUỐI, kéo dài âm /iːn/: thir-TEEN, fif-TEEN, eigh-TEEN.',
          'Nhóm -ty (30–90): Trọng âm rơi vào âm tiết ĐẦU, kết thúc ngắn gọn: THIR-ty, FIF-ty, EIGH-ty.',
          'Nghe số điện thoại kiểu Anh: số 0 thường đọc là "oh" (/əʊ/), hai số giống nhau đọc "double seven" (77).',
        ],
        example: {
          label: 'Thực hành đọc to phân biệt',
          text: '15 pounds (/fɪfˈtiːn/) vs 50 pounds (/ˈfɪf.ti/)  |  07742 → "oh, double seven, four, two".',
          highlight: 'Tự đọc đúng trọng âm là cách nhanh nhất giúp tai bạn nhận ra khi người bản xứ nói!',
        },
      },
      {
        startSec: 260,
        tag: 'Ngày tháng & Chính tả',
        heading: '12 tháng và 7 thứ trong tuần — Cấm tuyệt đối sai chính tả!',
        bullets: [
          '4 từ hay viết sai chính tả nhất: Wednesday (có chữ d), February (có chữ r), Tuesday vs Thursday, August.',
          'Số thứ tự: 1st (first), 2nd (second), 3rd (third), 12th (twelfth), 20th (twentieth).',
        ],
      },
      {
        startSec: 500,
        tag: 'Đánh vần bảng chữ cái',
        heading: 'Nhóm 26 chữ cái theo vần để không bị giật mình',
        bullets: [
          'Vần /eɪ/: A, H, J, K.  |  Vần /iː/: B, C, D, E, G, P, T, V.',
          'Vần /e/: F, L, M, N, S, X, Z.  |  Vần /aɪ/: I, Y.  |  Vần /juː/: Q, U, W.',
        ],
      },
      {
        startSec: 650,
        tag: 'Thực hành ngay',
        heading: 'Áp dụng vào Listening Starter: Sports Club Membership Form',
        bullets: [
          'Nghe hội thoại đăng ký thẻ CLB thể thao, chú ý giá ưu đãi sinh viên (£28), ngày đổi lịch (Thursday) và tên đường (Oakridge).',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Bài tập 10 phút mỗi ngày cho người mất gốc Listening',
        body: 'Trong 2 tuần đầu, đừng vội làm full test 40 câu dễ nản. Hãy nghe và chép lại thật chuẩn Section 1 (tốc độ 0.85x rồi tăng lên 1.0x ngay trên trình phát của hệ thống).',
        tips: [
          'Mỗi ngày nghe 1 đoạn ngắn 3–6 phút (BBC 6-Minute English) và đọc nhẩm theo giọng Anh–Anh.',
        ],
      },
    ],
    vocab: [
      { term: 'off-peak', phonetic: '/ˌɒfˈpiːk/', meaning: 'giờ thấp điểm (giá vé/phí rẻ hơn)', example: 'The off-peak student membership costs only £28 per month.' },
      { term: 'membership', phonetic: '/ˈmem.bə.ʃɪp/', meaning: 'tư cách hội viên, thẻ thành viên', example: 'Standard gym membership includes access to the swimming pool.' },
      { term: 'clinic', phonetic: '/ˈklɪn.ɪk/', meaning: 'buổi hướng dẫn/tập huấn kỹ năng (thể thao)', example: 'The beginner badminton clinic runs on Thursday evenings.' },
      { term: 'access card', phonetic: '/ˈæk.ses kɑːd/', meaning: 'thẻ ra vào', example: 'New members can collect their access card at the front desk.' },
    ],
    quickCheck: {
      question: 'Trong tiếng Anh chuẩn (Anh–Anh), số điện thoại "020 7781" thường được đọc như thế nào?',
      options: [
        'zero two zero seven seven eighty-one',
        'oh two oh, double seven eight one',
        'twenty seventy-seven eighty-one',
        'none of the above',
      ],
      answerIndex: 1,
      explanation: 'Trong IELTS Listening giọng Anh–Anh, số 0 thường đọc là "oh" và hai chữ số lặp liền nhau đọc là "double + số".',
    },
  },

  '1e500003-0000-0000-0000-000000000012': {
    skill: 'READING',
    bandTarget: 'Band 3.5 – 4.5',
    summary:
      'Xây kho 600 từ vựng chủ đề cốt lõi và luyện kỹ năng Scanning (đọc quét tìm chi tiết) theo giáo trình nền tảng Collins Reading for IELTS dành cho người mới bắt đầu.',
    objectives: [
      'Nắm vững phương pháp học từ vựng theo 8 nhóm chủ đề cơ bản nhất của IELTS (Family, Education, Health, Environment, Work, Media, Travel, Cities).',
      'Thành thạo thao tác Scanning tìm số, năm, tên riêng và từ khóa chính trong vòng 15 giây.',
      'Hiểu cấu trúc câu cơ bản (Chủ ngữ – Động từ – Tân ngữ) để không phải dịch từng từ rời rạc.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Collins Reading Starter',
        heading: 'Học từ vựng theo Họ từ (Word Families) nhân 4 tốc độ nhớ',
        bullets: [
          'Thay vì học rời rạc từng từ, hãy học 1 cụm 4 dạng: educate (v) → education (n) → educational (adj) → educator (n).',
          'Nhận diện đuôi từ loại: -tion/-ment/-ity (Danh từ), -al/-ive/-ous (Tính từ), -ize/-ate (Động từ), -ly (Trạng từ).',
          'Biết từ loại giúp bạn đoán nghĩa câu ngay cả khi gặp từ mới trong bài đọc!',
        ],
        example: {
          label: 'Ví dụ Word Family',
          text: 'pollute (v) · pollution (n) · pollutant (n: chất gây ô nhiễm) · polluted (adj).',
          highlight: 'Học 150 gốc từ cốt lõi tương đương bạn đã nắm hơn 600 từ vựng Reading!',
        },
      },
      {
        startSec: 260,
        tag: 'Kỹ năng Scanning',
        heading: 'Đọc quét mắt theo hình chữ Z tìm thông tin đích',
        bullets: [
          'Scanning là tìm MỘT thông tin cụ thể (con số %, địa danh, tên người, ngày tháng) mà KHÔNG đọc hiểu từng chữ.',
          'Đọc câu hỏi trước → Chọn 1–2 từ khóa không thể paraphrase (số, tên viết hoa) → Quét mắt nhanh xuống bài đọc.',
          'Khi mắt chạm đúng từ khóa, đọc kỹ trọn câu đó và câu liền sau để chốt đáp án.',
        ],
      },
      {
        startSec: 520,
        tag: 'Tách cụm nghĩa (Chunking)',
        heading: 'Đọc theo cụm danh từ thay vì dịch từng chữ',
        bullets: [
          'Thay vì dịch: "Modern / public / libraries / offer / free / digital / literacy / classes".',
          'Hãy gom thành 3 cụm: [Modern public libraries] [offer] [free digital literacy classes].',
          'Cách gom cụm giúp tốc độ đọc tăng gấp đôi và hiểu chính xác chủ ngữ – động từ chính.',
        ],
      },
      {
        startSec: 700,
        tag: 'Mục tiêu cuối chặng',
        heading: 'Sẵn sàng cho bài kiểm tra Final Exam Pre-Foundation 4.5',
        bullets: [
          'Kết hợp luyện bộ Flashcard Foundation và hoàn thành bài Reading Final Exam ở cuối khóa học.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Nguyên tắc "Không tra từ điển liên tục khi đang làm bài"',
        body: 'Nếu cứ gặp từ mới là bấm tra từ điển ngay, bạn sẽ không bao giờ xây được kỹ năng đoán nghĩa qua ngữ cảnh trong phòng thi thật.',
        tips: [
          'Lần 1: Làm hết trọn bài đọc bằng kỹ năng Scanning và đoán nghĩa.',
          'Lần 2 (Sau khi nộp bài): Mới dùng trợ lý Từ điển AI ở góc màn hình để tra các từ cốt lõi và lưu vào Flashcard.',
        ],
      },
    ],
    vocab: [
      { term: 'community hub', phonetic: '/kəˈmjuː.nə.ti hʌb/', meaning: 'trung tâm sinh hoạt cộng đồng', example: 'Modern libraries serve as welcoming community learning hubs.' },
      { term: 'digital literacy', phonetic: '/ˈdɪdʒ.ɪ.təl ˈlɪt.ər.ə.si/', meaning: 'kỹ năng sử dụng công nghệ số', example: 'Many towns provide free digital literacy workshops for older adults.' },
      { term: 'freelancer', phonetic: '/ˈfriː.lɑːn.sər/', meaning: 'người làm việc tự do', example: 'Remote freelancers often use quiet library desks during weekdays.' },
      { term: 'steady', phonetic: '/ˈsted.i/', meaning: 'ổn định, đều đặn', example: 'Library visitor numbers have remained remarkably steady over ten years.' },
    ],
    quickCheck: {
      question: 'Từ khóa nào sau đây là tốt nhất để dùng làm "mốc neo" khi Scanning một bài đọc IELTS?',
      options: [
        'Các từ chung chung như "people", "important", "good"',
        'Tên riêng viết hoa (Finland, UNESCO), con số (40%), năm (2000s) và thuật ngữ chuyên môn',
        'Các giới từ như "in", "on", "at"',
        'Mạo từ "the" và "a"',
      ],
      answerIndex: 1,
      explanation: 'Tên riêng, năm và con số nổi bật về mặt thị giác và không bị paraphrase, giúp mắt bạn định vị đúng dòng văn bản trong vài giây.',
    },
  },

  '1e500003-0000-0000-0000-000000000013': {
    skill: 'SPEAKING',
    bandTarget: 'Band 3.5 – 4.5',
    summary:
      'Khắc phục 3 lỗi phát âm đặc trưng của người Việt khi học IELTS Speaking theo Collins Speaking Starter: âm cuối (ending sounds -s/-ed), trọng âm từ và nhịp điệu câu rõ ràng.',
    objectives: [
      'Phát âm chuẩn 3 cách đọc đuôi -s/-es (/s/, /z/, /ɪz/) và 3 cách đọc đuôi -ed (/t/, /d/, /ɪd/).',
      'Tránh nuốt âm cuối (/t/, /d/, /k/, /s/) khiến giám khảo nghe nhầm từ ("like" vs "light", "work" vs "walk").',
      'Nhấn mạnh từ mang nghĩa (Content Words) và lướt nhẹ từ chức năng (Function Words) tạo ngữ điệu tự nhiên.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Ending Sounds',
        heading: 'Tại sao âm cuối quyết định 50% độ rõ ràng khi nói?',
        bullets: [
          'Tiếng Việt không có phụ âm bật hơi ở cuối từ, nên học viên rất hay bỏ âm cuối tiếng Anh.',
          'Thiếu âm cuối làm mất luôn dấu hiệu số nhiều (-s) và thì quá khứ (-ed) — vừa trừ điểm Pronunciation vừa trừ Grammar!',
          'Thực hành rõ các cặp tối thiểu: rice / right / ride; back / bag / bad; six / sick.',
        ],
        example: {
          label: '3 quy tắc đuôi -ed dễ nhớ',
          text: '/ɪd/: sau t, d (wanted, needed)  |  /t/: sau âm vô thanh p, k, f, s, sh, ch (worked, watched)  |  /d/: các âm hữu thanh còn lại (played, lived).',
          highlight: 'Chỉ đọc thêm 1 âm tiết /ɪd/ khi từ kết thúc bằng âm /t/ hoặc /d/ — KHÔNG đọc "work-id" hay "play-id"!',
        },
      },
      {
        startSec: 250,
        tag: 'Quy tắc đuôi -s/-es',
        heading: 'Đọc đúng /s/, /z/, /ɪz/ một cách tự động',
        bullets: [
          '/ɪz/: sau các âm gió s, z, sh, ch, x, ge (watches, classes, changes).',
          '/s/: sau âm vô thanh p, t, k, f, th (books, maps, laughs).',
          '/z/: sau nguyên âm và âm hữu thanh còn lại (days, friends, studies).',
        ],
      },
      {
        startSec: 490,
        tag: 'Trọng âm câu',
        heading: 'Nói có nhấn nhá thay vì đọc đều như robot',
        bullets: [
          'Nhấn mạnh và nói rõ hơn vào Danh từ, Động từ chính, Tính từ, Trạng từ (Content Words).',
          'Đọc nhẹ và nhanh qua a, the, in, on, to, and, of (Function Words).',
          'Ví dụ: "I **US**ually **STUD**y in the **LI**brary in the **EV**ening."',
        ],
      },
      {
        startSec: 640,
        tag: 'Thực hành luyện nói',
        heading: 'Bài tập 5 phút ghi âm tự kiểm tra âm cuối',
        bullets: [
          'Đọc 5 câu giới thiệu lịch học của bạn bằng thì hiện tại đơn và quá khứ đơn, thu âm trên Speaking Practice để AI phân tích rõ từng từ.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Lộ trình sửa phát âm trong 3 tuần đầu',
        body: 'Bạn không cần giả giọng Anh quý tộc hay Mỹ bản xứ để đạt điểm cao IELTS Speaking — điều giám khảo cần là phát âm RÕ RÀNG, ĐÚNG TRỌNG ÂM và ĐỦ ÂM CUỐI.',
        tips: [
          'Mỗi khi học 1 từ mới, hãy nghe audio và đánh dấu ngay dấu nhấn trọng âm chính (ˈ).',
          'Luyện đọc chậm trước cho tròn âm cuối rồi mới tăng dần lên tốc độ giao tiếp bình thường.',
        ],
      },
    ],
    vocab: [
      { term: 'schedule', phonetic: '/ˈʃedʒ.uːl/', meaning: 'thời khóa biểu, lịch trình', example: 'My university schedule is quite packed from Monday to Thursday.' },
      { term: 'revise', phonetic: '/rɪˈvaɪz/', meaning: 'ôn tập bài cũ', example: 'I always revise my lecture notes for thirty minutes before bed.' },
      { term: 'relaxing', phonetic: '/rɪˈlæk.sɪŋ/', meaning: 'mang lại cảm giác thư giãn', example: 'Listening to acoustic music is really relaxing after classes.' },
      { term: 'pronounce', phonetic: '/prəˈnaʊns/', meaning: 'phát âm', example: 'Practising minimal pairs helps learners pronounce word endings clearly.' },
    ],
    quickCheck: {
      question: 'Từ nào sau đây có đuôi "-ed" được phát âm là /ɪd/ (thêm 1 âm tiết)?',
      options: ['worked', 'played', 'decided', 'watched'],
      answerIndex: 2,
      explanation: 'Động từ "decide" kết thúc bằng âm /d/ nên khi thêm -ed phát âm là /dɪˈsaɪ.dɪd/; worked (/t/), played (/d/), watched (/t/).',
    },
  },

  '1e500003-0000-0000-0000-000000000014': {
    skill: 'WRITING',
    bandTarget: 'Band 4.0 – 5.0',
    summary:
      'Bước khởi đầu vững chắc cho kỹ năng Viết theo giáo trình IELTS Writing Step by Step: viết câu đúng ngữ pháp (S–V–O), mở rộng thành câu ghép/câu phức cơ bản và hoàn thiện đoạn văn 120–150 từ mạch lạc.',
    objectives: [
      'Chấm dứt 4 lỗi ngữ pháp cơ bản nhất của người mới: thiếu động từ to-be, câu cụt (fragment), câu dính dấu phẩy (comma splice) và sai chia động từ chủ ngữ số ít.',
      'Biết nối ý bằng bộ FANBOYS (and, but, so, yet) và liên từ phụ thuộc (because, although, when, if).',
      'Viết trọn vẹn 1 đoạn văn chuẩn cấu trúc: Topic Sentence → Supporting Ideas + Examples → Concluding Sentence.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Bước 1 · Câu chuẩn S-V-O',
        heading: 'Mọi câu tiếng Anh chuẩn đều phải có Chủ ngữ + Động từ chia thì',
        bullets: [
          'Lỗi hay gặp: "Studying English very important for students." (Thiếu động từ to-be "is"!).',
          'Lỗi Comma Splice: "Reading helps memory, it also builds vocabulary." → Sửa bằng dấu chấm hoặc ", and it...".',
          'Động từ sau chủ ngữ V-ing (Gerund) luôn chia số ít: "Reviewing notes every night **improves** retention."',
        ],
        example: {
          label: 'Sửa lỗi câu kinh điển',
          text: 'Sai: "Because many students lack time, so they skip homework."  →  Đúng: "Because many students lack time, they skip homework."',
          highlight: 'Không dùng đồng thời "Because... so..." hoặc "Although... but..." trong cùng 1 câu tiếng Anh!',
        },
      },
      {
        startSec: 270,
        tag: 'Bước 2 · Câu ghép & Câu phức',
        heading: 'Mở rộng ý mượt mà bằng mệnh đề quan hệ và trạng ngữ',
        bullets: [
          'Câu ghép (Compound): Dùng ", and / , but / , so" để nối 2 mệnh đề ngang hàng.',
          'Câu phức nguyên nhân – nhượng bộ: "Although daily practice takes effort, it steadily builds exam confidence."',
          'Mệnh đề quan hệ (which / who / that): "Students who follow a clear timetable tend to feel less stressed."',
        ],
      },
      {
        startSec: 540,
        tag: 'Bước 3 · Đoạn văn hoàn chỉnh',
        heading: 'Khung 5 câu cho đoạn văn 120–150 từ dễ áp dụng ngay',
        bullets: [
          'Câu 1 (Topic Sentence): Nêu trực tiếp ý chính của cả đoạn.',
          'Câu 2–3 (Ý 1 + Ví dụ): Giới thiệu thói quen thứ nhất ("Firstly,...") và giải thích ngắn.',
          'Câu 4–5 (Ý 2 + Kết đoạn): Giới thiệu thói quen thứ hai ("Moreover,...") và chốt lại lợi ích chung.',
        ],
      },
      {
        startSec: 720,
        tag: 'Thực hành chấm AI',
        heading: 'Viết bài Writing Starter: Daily Study Habits Paragraph',
        bullets: [
          'Áp dụng ngay khung 5 câu ở bài tập đính kèm bên dưới để hệ thống AI chấm ngữ pháp và chỉ ra từng câu có thể nâng cấp.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Tự kiểm tra 5 lỗi ngữ pháp trước khi bấm Nộp bài',
        body: 'Chỉ cần soát sạch 5 lỗi cơ bản dưới đây, điểm Grammar của bạn sẽ nhảy ngay từ 4.5 lên 5.5+.',
        tips: [
          'Mỗi câu đã có đủ Chủ ngữ + Động từ chia đúng thì chưa?',
          'Danh từ đếm được số ít đã có mạo từ (a/an/the) hoặc đổi sang số nhiều chưa?',
          'Có lỡ viết cặp "Although... but..." hay "Because... so..." không?',
        ],
      },
    ],
    vocab: [
      { term: 'consistent', phonetic: '/kənˈsɪs.tənt/', meaning: 'kiên trì, đều đặn', example: 'Consistent daily revision is far more effective than last-minute cramming.' },
      { term: 'distraction', phonetic: '/dɪˈstræk.ʃən/', meaning: 'yếu tố gây xao nhãng', example: 'Silencing phone notifications removes a major study distraction.' },
      { term: 'retention', phonetic: '/rɪˈten.ʃən/', meaning: 'khả năng ghi nhớ kiến thức', example: 'Active flashcards significantly boost long-term vocabulary retention.' },
      { term: 'manageable', phonetic: '/ˈmæn.ɪ.dʒə.bəl/', meaning: 'vừa sức, dễ kiểm soát', example: 'Breaking big goals into manageable daily tasks keeps learners motivated.' },
    ],
    quickCheck: {
      question: 'Câu nào sau đây ĐÚNG ngữ pháp tiếng Anh học thuật?',
      options: [
        'Although the timetable is strict, but it helps me focus.',
        'Because studying daily is useful, so I practise every morning.',
        'Although creating a study routine takes discipline, it helps students stay focused.',
        'Learning new English words every morning very helpful for exams.',
      ],
      answerIndex: 2,
      explanation: 'Tiếng Anh không dùng cặp "Although... but" hoặc "Because... so", và câu 4 thiếu động từ "is". Câu C đúng hoàn chỉnh.',
    },
  },

  // ================= COURSE 4: Writing Mastery 6.5+ (+4) =================
  '1e500004-0000-0000-0000-000000000011': {
    skill: 'WRITING',
    bandTarget: 'Band 6.5 – 7.5',
    summary:
      'Làm chủ 2 dạng Task 1 "khó nhằn" nhất theo IELTS Writing Step by Step: Quy trình sản xuất/tự nhiên (Process Diagrams) và Biểu đồ kết hợp (Mixed Charts) với bị động chuẩn xác và từ nối trình tự tự nhiên.',
    objectives: [
      'Viết Overview cho Process Diagram đầy đủ 3 thông tin: tổng số bước, điểm bắt đầu, điểm kết thúc (và tính tuần hoàn nếu có).',
      'Sử dụng thành thạo Hiện tại đơn Bị động (is/are + V3) cho quy trình nhân tạo và Chủ động cho vòng đời tự nhiên.',
      'Biết cách liên kết và đối chiếu hai biểu đồ khác loại (VD: Pie Chart + Table) trong dạng Mixed Charts.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Process Diagrams',
        heading: 'Công thức xử lý quy trình 8 bước không bị rời rạc',
        bullets: [
          'Introduction: "The diagram illustrates the stages involved in the production / recycling of..."',
          'Overview: Nêu tổng số bước + điểm khởi đầu → thành phẩm cuối ("Overall, this linear/cyclical process comprises eight main stages, beginning with... and culminating in...").',
          'Chia 2 đoạn Body hợp lý: Body 1 (Giai đoạn thu gom & sơ chế, bước 1–4); Body 2 (Giai đoạn xử lý nhiệt & tạo thành phẩm, bước 5–8).',
        ],
        example: {
          label: 'Ghép 2 bước vào 1 câu phức (Band 7.5)',
          text: '"Once the sorted bottles have been compressed into dense bales, they are crushed into small flakes and thoroughly washed in hot water."',
          highlight: 'Dùng "Once + Hiện tại hoàn thành bị động" giúp câu mượt mà hơn hẳn việc liệt kê "Then... Then... Next...".',
        },
      },
      {
        startSec: 280,
        tag: 'Ngôn ngữ trình tự',
        heading: 'Bộ liên từ quy trình ăn điểm CC & LR',
        bullets: [
          'Bước đầu: At the initial stage, The process commences when...',
          'Bước giữa: Following this, Subsequently, Once [step A] is complete, Before being [V3]...',
          'Bước song song: Simultaneously, Meanwhile.  |  Bước cuối: Ultimately, In the final stage, culminating in...',
        ],
      },
      {
        startSec: 560,
        tag: 'Mixed Charts',
        heading: 'Cách viết bài biểu đồ kết hợp (Bar + Pie / Line + Table)',
        bullets: [
          'Overview gồm 2 câu: Câu 1 tóm tắt nổi bật của Biểu đồ 1, Câu 2 tóm tắt nổi bật của Biểu đồ 2 (và mối liên hệ nếu có).',
          'Body 1 phân tích trọn vẹn Biểu đồ 1; Body 2 phân tích trọn vẹn Biểu đồ 2 kèm 1 câu liên kết chéo.',
        ],
      },
      {
        startSec: 780,
        tag: 'Thực hành ngay',
        heading: 'Viết bài Writing Task 1 Process: Plastic Bottle Recycling Plant',
        bullets: [
          'Áp dụng ngay quy trình 8 bước tái chế chai nhựa trong bài tập đính kèm để AI chấm chi tiết 4 tiêu chí.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Khi nào dùng Bị động vs Chủ động trong Process?',
        body: 'Đây là điểm phân biệt rõ nhất giữa thí sinh Band 6.0 và Band 7.5 ở tiêu chí Grammatical Range & Accuracy.',
        tips: [
          'Quy trình công nghiệp/sản xuất (tái chế nhựa, làm xi măng, sản xuất sô-cô-la): Ưu tiên Bị động ("are sorted", "is melted") vì con người tác động lên vật liệu.',
          'Chu trình tự nhiên (vòng đời cá hồi, chu trình nước): Ưu tiên Chủ động ("eggs hatch", "water evaporates").',
        ],
      },
    ],
    vocab: [
      { term: 'culminate in', phonetic: '/ˈkʌl.mɪ.neɪt ɪn/', meaning: 'kết thúc ở, đạt tới kết quả cuối cùng là', example: 'The eight-stage process culminates in the manufacture of new consumer goods.' },
      { term: 'compress', phonetic: '/kəmˈpres/', meaning: 'nén chặt lại', example: 'Sorted plastic containers are compressed into compact bales for transport.' },
      { term: 'pellet', phonetic: '/ˈpel.ɪt/', meaning: 'hạt nhựa / viên nén nguyên liệu', example: 'Cleaned plastic flakes are heated and formed into raw pellets.' },
      { term: 'optical sorting', phonetic: '/ˈɒp.tɪ.kəl ˈsɔː.tɪŋ/', meaning: 'phân loại tự động bằng cảm biến quang học', example: 'Modern recycling plants use optical sorting to separate resin types accurately.' },
    ],
    quickCheck: {
      question: 'Trong bài mô tả quy trình sản xuất công nghiệp (Man-made Process), cặp thì và thể nào được sử dụng chủ đạo?',
      options: [
        'Quá khứ đơn — Chủ động',
        'Hiện tại đơn — Bị động (is/are + V3) kết hợp từ nối trình tự',
        'Tương lai đơn — Chủ động',
        'Quá khứ tiếp diễn — Bị động',
      ],
      answerIndex: 1,
      explanation: 'Quy trình sản xuất là chuỗi bước lặp đi lặp lại thường xuyên do máy móc/con người tác động lên nguyên liệu, nên dùng Hiện tại đơn Bị động.',
    },
  },

  '1e500004-0000-0000-0000-000000000012': {
    skill: 'WRITING',
    bandTarget: 'Band 6.5 – 7.5',
    summary:
      'Chinh phục dạng bài Cause–Solution & Two-Part Questions theo giáo trình Improve Your IELTS Writing: phân bổ cân đối 2 câu hỏi của đề, đào sâu cơ chế nhân–quả và đề xuất giải pháp khả thi có chủ thể cụ thể.',
    objectives: [
      'Trả lời trọn vẹn CẢ HAI vế của câu hỏi đề bài để không bao giờ bị giới hạn Task Response ở Band 5.0–6.0.',
      'Xây dựng chuỗi phân tích Nguyên nhân → Cơ chế tác động → Hệ quả thực tế thay vì liệt kê ý nông.',
      'Gắn mỗi giải pháp với chủ thể thực hiện rõ ràng (governments, urban planners, employers) và giải thích cách nó giải quyết gốc rễ vấn đề.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Task Response',
        heading: 'Cấu trúc 4 đoạn chuẩn cho Cause–Solution & Two-Part Questions',
        bullets: [
          'Introduction: Paraphrase hiện tượng + Câu Thesis tóm tắt trực tiếp câu trả lời cho cả 2 câu hỏi (KHÔNG viết câu sáo rỗng "This essay will discuss causes and solutions" mà không nêu sơ ý chính!).',
          'Body 1: Trả lời trọn vẹn câu hỏi 1 (2 nguyên nhân chính, phát triển sâu theo chuỗi P-E-E-L).',
          'Body 2: Trả lời trọn vẹn câu hỏi 2 (2 giải pháp tương ứng trực tiếp với 2 nguyên nhân ở Body 1).',
          'Conclusion: Khẳng định lại tóm tắt nguyên nhân + giải pháp trọng tâm.',
        ],
        example: {
          label: 'Thesis Statement Band 7.5 (đề Giá nhà đô thị)',
          text: '"This affordability crisis stems primarily from rapid urban migration and speculative property investment, yet it can be mitigated through expanded social housing and transit-oriented suburban development."',
          highlight: 'Nêu rõ định hướng cả 2 thân bài ngay trong mở bài — giám khảo nắm mạch bài lập tức!',
        },
      },
      {
        startSec: 300,
        tag: 'Đào sâu Nguyên nhân',
        heading: 'Kỹ thuật "Hỏi Why 2 lần" để lập luận đạt độ sâu học thuật',
        bullets: [
          'Ý nông (5.5): "Housing is expensive because many people move to cities."',
          'Ý sâu (7.5): "Rapid migration concentrates job seekers in city centres → demand drastically outstrips limited land supply → developers prioritize high-margin luxury units → pushing entry-level rents beyond young graduates’ budgets."',
        ],
      },
      {
        startSec: 600,
        tag: 'Giải pháp thuyết phục',
        heading: '3 yếu tố của một giải pháp chuẩn Band 7.0+',
        bullets: [
          'Ai làm? (municipal authorities, central governments, private developers).',
          'Làm cụ thể cái gì? (progressive taxes on vacant properties, subsidized social apartments, high-speed commuter rail).',
          'Tại sao hiệu quả? (discourages hoarding while unlocking affordable housing along peripheral corridors).',
        ],
      },
      {
        startSec: 840,
        tag: 'Thực hành ngay',
        heading: 'Viết bài Task 2: Urban Housing Affordability',
        bullets: [
          'Làm bài luyện tập đính kèm (250+ từ trong 40 phút) và xem AI phân tích chi tiết từng tiêu chí TR, CC, LR, GRA.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Lỗi chí tử trong dạng Two-Part Question',
        body: 'Nhiều học viên dành 180 từ cho Câu hỏi 1 nhưng chỉ viết vội 50 từ cho Câu hỏi 2 vì hết giờ. Sự mất cân đối nặng này khiến điểm Task Response bị kéo xuống Band 6.0.',
        tips: [
          'Dành đúng 5 phút lập dàn ý cân đối: Body 1 (~105 từ) và Body 2 (~105 từ).',
          'Đảm bảo mỗi giải pháp ở Body 2 giải quyết trực tiếp 1 nguyên nhân đã nêu ở Body 1 để bài viết có tính thống nhất cao.',
        ],
      },
    ],
    vocab: [
      { term: 'speculative investment', phonetic: '/ˈspek.jə.lə.tɪv ɪnˈvest.mənt/', meaning: 'đầu cơ (bất động sản/tài sản)', example: 'Taxing vacant apartments can deter speculative investment in urban housing.' },
      { term: 'outstrip supply', phonetic: '/ˌaʊtˈstrɪp səˈplaɪ/', meaning: 'vượt xa nguồn cung', example: 'Demand for central apartments has long outstripped affordable housing supply.' },
      { term: 'transit-oriented', phonetic: '/ˈtræn.zɪt ˈɔː.ri.en.tɪd/', meaning: 'phát triển đô thị gắn liền giao thông công cộng', example: 'Transit-oriented suburbs allow young workers to commute quickly from affordable zones.' },
      { term: 'stem from', phonetic: '/stem frɒm/', meaning: 'bắt nguồn từ nguyên nhân', example: 'Youth housing stress stems from stagnant wages alongside soaring property prices.' },
    ],
    quickCheck: {
      question: 'Điểm khác biệt chính giữa câu Thesis Band 6.0 và Band 7.5 trong bài Cause–Solution là gì?',
      options: [
        'Band 7.5 viết mở bài dài 100 từ kể câu chuyện cá nhân',
        'Band 7.5 nêu tóm lược ngay các nguyên nhân và giải pháp cốt lõi thay vì chỉ viết câu khuôn mẫu "This essay will discuss..."',
        'Band 7.5 chỉ cần trả lời phần Solutions và bỏ qua Causes',
        'Band 7.5 dùng dấu chấm than ở cuối câu mở bài',
      ],
      answerIndex: 1,
      explanation: 'Nêu tóm tắt lập trường/nội dung trả lời trực tiếp ngay ở Thesis giúp tiêu chí Task Response đạt rõ ràng (clear position/outline throughout).',
    },
  },

  '1e500004-0000-0000-0000-000000000013': {
    skill: 'WRITING',
    bandTarget: 'Band 6.5 – 7.5',
    summary:
      'Khai thác trọn vẹn hệ thống từ vựng chức năng của Longman Essay Activators: xây dựng kho cụm từ lập luận, nhượng bộ, so sánh và hệ quả đạt chuẩn Lexical Resource Band 7.0–7.5+.',
    objectives: [
      'Nắm vững 5 nhóm cụm từ lập luận học thuật theo Longman Essay Activators (Stating Importance, Cause/Effect, Concession, Evaluation, Policy).',
      'Phân biệt từ học thuật trang trọng (Formal) với văn nói suồng sã (Informal) cần tránh trong Task 2.',
      'Tránh bẫy "thesaurus abuse" — dùng sai từ đồng nghĩa không đúng sắc thái ngữ cảnh.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Formal vs Informal',
        heading: 'Loại bỏ ngay các cụm văn nói khỏi bài luận học thuật',
        bullets: [
          'Tránh: "a lot of, kids, nowadays, get better, big impact, pros and cons".',
          'Thay bằng: "a substantial proportion of, adolescents, in contemporary society, yield marked improvements, profound repercussions, merits and drawbacks".',
          'Không dùng dạng viết tắt (don’t, can’t, won’t) — luôn viết đầy đủ (do not, cannot, will not).',
        ],
      },
      {
        startSec: 260,
        tag: 'Nhóm Collocations Longman',
        heading: 'Cụm từ ăn điểm cho 4 chủ đề hay thi nhất',
        bullets: [
          'Giáo dục: foster critical thinking, rote memorization, vocational training, bridge the skills gap.',
          'Công nghệ: algorithmic bias, digital divide, displace routine labour, augment human productivity.',
          'Đô thị & Môi trường: carbon footprint, curb emissions, urban sprawl, sustainable infrastructure.',
          'Chính sách công: allocate public funds, impose stringent regulations, fiscal sustainability.',
        ],
      },
      {
        startSec: 520,
        tag: 'Bẫy Thesaurus Abuse',
        heading: 'Vì sao dùng từ quá hiếm đôi khi làm TỤT điểm?',
        bullets: [
          'Thay "big problem" bằng "colossal predicament" trong ngữ cảnh đơn giản nghe giả tạo và thiếu tự nhiên (unnatural collocation).',
          'Giám khảo Band 7.5–8.0 thưởng điểm cho ĐỘ CHÍNH XÁC (precision) và SỰ TỰ NHIÊN của cụm từ, không thưởng từ cổ điển ít dùng.',
        ],
      },
      {
        startSec: 700,
        tag: 'Ôn tập chủ động',
        heading: 'Áp dụng vào bài Final Exam Writing Mastery',
        bullets: [
          'Ôn bộ thẻ Flashcard "Longman Essay Activators" rồi thử viết lại 3 câu từ bài cũ của bạn bằng collocations chuẩn.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Bảng chuyển đổi nhanh Longman Essay Activators',
        body: 'Học thuộc các cụm ghép tự nhiên thay vì học từ đơn lẻ giúp bạn vừa viết nhanh hơn vừa giảm tối đa lỗi sai ngữ cảnh.',
        tips: [
          'Đưa giải pháp: implement targeted subsidies · enforce stricter standards · incentivize private investment.',
          'Đánh giá hai chiều: While the merits are undeniable, one must not overlook the unintended consequences.',
        ],
      },
    ],
    vocab: [
      { term: 'repercussion', phonetic: '/ˌriː.pəˈkʌʃ.ən/', meaning: 'hệ lụy, hậu quả gián tiếp kéo dài', example: 'Cutting school arts budgets may have unintended repercussions on student creativity.' },
      { term: 'allocate', phonetic: '/ˈæl.ə.keɪt/', meaning: 'phân bổ (ngân sách, nguồn lực)', example: 'Municipalities should allocate greater funding to clean public transit.' },
      { term: 'stringent', phonetic: '/ˈstrɪn.dʒənt/', meaning: 'nghiêm ngặt, chặt chẽ (quy định)', example: 'Stringent emission standards compel manufacturers to innovate.' },
      { term: 'augment', phonetic: '/ɔːɡˈment/', meaning: 'bổ trợ, khuếch đại năng lực', example: 'AI platforms work best when designed to augment rather than replace teachers.' },
    ],
    quickCheck: {
      question: 'Câu nào thể hiện phong cách học thuật tự nhiên (Band 7.5 Lexical Resource) nhất?',
      options: [
        'Governments must put a lot of money to fix the big problem of kids using phones.',
        'Authorities ought to allocate public funds toward digital literacy programmes to mitigate excessive screen use among adolescents.',
        'Sovereign states must catapult mammoth monetary reserves to annihilate juvenile screen maladies.',
        'The gov can’t ignore that smartphones are super bad for students.',
      ],
      answerIndex: 1,
      explanation: 'Câu B dùng chính xác các collocations học thuật tự nhiên (allocate public funds, mitigate excessive screen use, adolescents), tránh cả văn nói (A, D) lẫn lạm dụng từ hoa mỹ gượng ép (C).',
    },
  },

  '1e500004-0000-0000-0000-000000000014': {
    skill: 'WRITING',
    bandTarget: 'Band 6.5 – 7.5',
    summary:
      'Rà soát toàn diện 4 tiêu chí chấm thi chính thức của IDP & British Council (TR/TA, CC, LR, GRA) và quy trình tự biên tập 4 phút cuối giúp nâng +0.5 đến +1.0 Band Writing ngay trong phòng thi.',
    objectives: [
      'Hiểu rõ ranh giới chấm điểm Band 6.0 vs 7.0 trên từng tiêu chí công khai của hội đồng thi IELTS.',
      'Áp dụng Checklist tự rà soát 4 phút cuối trên máy tính (chính tả, chủ–vị, mạo từ, tính nhất quán lập trường).',
      'Khắc phục 5 lỗi kinh điển khiến bài viết ý hay nhưng vẫn bị kẹt Band 6.0.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Tiêu chí 1 & 2 · TR & CC',
        heading: 'Điều gì tách biệt Band 6.0 và Band 7.0 ở nội dung & bố cục?',
        bullets: [
          'Task Response (25%): Band 7.0 đòi hỏi lập trường RÕ RÀNG XUYÊN SUỐT (clear position throughout), mọi ý chính đều được phát triển và chứng minh, không bị chung chung quá mức.',
          'Coherence & Cohesion (25%): Mỗi đoạn thân bài chỉ mang ĐÚNG MỘT ý trung tâm rõ ràng (clear central topic) ngay câu đầu đoạn.',
        ],
      },
      {
        startSec: 260,
        tag: 'Tiêu chí 3 & 4 · LR & GRA',
        heading: 'Tỷ lệ "Câu sạch lỗi" (Error-free Sentences) ở Band 7.0+',
        bullets: [
          'Lexical Resource (25%): Có collocations ít gặp, paraphrase tốt, chỉ được phép có rất ít lỗi chính tả hoặc chọn từ.',
          'Grammatical Range & Accuracy (25%): Kết hợp đa dạng mệnh đề quan hệ, câu điều kiện, cụm phân từ, bị động — và ĐA SỐ các câu phải sạch lỗi ngữ pháp!',
          'Bài viết cố dùng câu quá rắc rối nhưng sai 70% ngữ pháp sẽ thấp điểm hơn bài dùng cấu trúc vừa sức nhưng chuẩn xác.',
        ],
      },
      {
        startSec: 520,
        tag: 'Checklist 4 phút cuối',
        heading: 'Quy trình rà soát thần tốc trước khi nộp bài trên máy tính',
        bullets: [
          'Phút 1 — Kiểm tra Word Count (Task 1 ≥ 160 từ; Task 2 ≥ 260 từ) và đối chiếu lại xem đã trả lời ĐỦ các vế đề bài chưa.',
          'Phút 2 — Soi chia động từ theo chủ ngữ (S–V agreement) và danh từ số ít/số nhiều.',
          'Phút 3 — Kiểm tra mạo từ (a/an/the), giới từ và dấu phẩy ở câu phức.',
          'Phút 4 — Thay thế các từ bị lặp quá 3 lần trong cùng một đoạn.',
        ],
      },
      {
        startSec: 720,
        tag: 'Chinh phục Final Exam',
        heading: 'Sẵn sàng cho kỳ thi cuối khóa Writing Mastery',
        bullets: [
          'Hoàn thành bài Final Exam Writing Task 2 (40 phút) và phân tích bảng 5 tab phản hồi từ AI.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Đối chiếu trực tiếp với Official IELTS Practice Materials (1 & 2)',
        body: 'Bộ Official IELTS Practice Materials công bố các bài viết thật kèm nhận xét từng câu của giám khảo — nguồn tham khảo số 1 để biết giám khảo thực sự trừ điểm ở đâu.',
        tips: [
          'Luôn kiểm tra lại câu kết luận xem có bị mâu thuẫn với quan điểm ở mở bài hay không.',
          'Trên máy tính, bạn có thể dễ dàng chèn thêm 1 câu giải thích vào giữa đoạn nếu thấy ý bị cụt mà không sợ bẩn giấy.',
        ],
      },
    ],
    vocab: [
      { term: 'error-free', phonetic: '/ˌer.əˈfriː/', meaning: 'không mắc lỗi ngữ pháp/chính tả', example: 'Band 7.0 Writing requires frequent error-free complex sentences.' },
      { term: 'central topic', phonetic: '/ˈsen.trəl ˈtɒp.ɪk/', meaning: 'chủ đề trung tâm rõ ràng của một đoạn văn', example: 'A strong topic sentence establishes one clear central topic per paragraph.' },
      { term: 'overgeneralization', phonetic: '/ˌəʊ.və.dʒen.rəl.aɪˈzeɪ.ʃən/', meaning: 'sự khái quát hóa quá đà', example: 'Using hedging words like "tend to" prevents risky overgeneralization.' },
      { term: 'cohesive', phonetic: '/kəʊˈhiː.sɪv/', meaning: 'gắn kết chặt chẽ, liền mạch', example: 'Cohesive referencing links ideas smoothly without repetitive connectors.' },
    ],
    quickCheck: {
      question: 'Theo tiêu chí chấm IELTS Writing chính thức của IDP & British Council, 4 tiêu chí (TR/TA, CC, LR, GRA) chiếm trọng số như thế nào?',
      options: [
        'Từ vựng chiếm 50%, 3 tiêu chí còn lại chia đều',
        'Mỗi tiêu chí chiếm trọng số bằng nhau: đúng 25% tổng điểm',
        'Ngữ pháp chiếm 40%, Độ dài bài viết chiếm 60%',
        'Chỉ chấm Task Response nếu viết trên 300 từ',
      ],
      answerIndex: 1,
      explanation: 'Cả 4 tiêu chí Task Achievement/Response, Coherence & Cohesion, Lexical Resource và Grammatical Range & Accuracy đều có trọng số chính xác 25% mỗi tiêu chí.',
    },
  },

  // ================= COURSE 5: Speaking Fluency Lab (+4) =================
  '1e500005-0000-0000-0000-000000000011': {
    skill: 'SPEAKING',
    bandTarget: 'Band 6.5 – 7.5',
    summary:
      'Ứng dụng chuyên sâu bộ "31 High-Scoring Formulas to Answer the IELTS Speaking Questions" cho Part 1: làm chủ 10 dạng câu hỏi chủ lực (Preferences, Habits, Past Changes, Importance, Dislikes) với phản xạ dưới 1 giây.',
    objectives: [
      'Nắm chắc công thức riêng cho từng kiểu câu hỏi Part 1 để câu trả lời luôn sắc nét, tự nhiên và đa dạng ngữ pháp.',
      'Kết hợp mượt mà thì Hiện tại đơn, Hiện tại hoàn thành, Quá khứ đơn (used to) và Điều kiện loại 2 trong Part 1.',
      'Tránh lỗi lặp từ của giám khảo bằng kỹ thuật Paraphrase trực tiếp ngay câu mở đầu.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Nhóm công thức 1–4',
        heading: 'Công thức trả lời câu hỏi Preferences & Dislikes',
        bullets: [
          'Công thức Preferences (A vs B): Nghiêng về A ("I’m far more inclined towards...") → Nêu điểm cộng của A → Nhượng bộ nhẹ về B ("Though I do appreciate B when...").',
          'Công thức Dislikes: Đừng chỉ nói "I hate it"! Hãy dùng sắc thái tự nhiên: "It’s not really my cup of tea", "I’m not particularly keen on...", "What puts me off is...".',
        ],
        example: {
          label: 'Mẫu Band 7.5 (Dislike Formula)',
          text: 'Q: Is there anything you dislike about using smartphones?  →  "To be honest, what really puts me off is the constant barrage of notifications. Even when I’m trying to concentrate on coding, a quick message can easily derail my focus for twenty minutes."',
          highlight: 'Dùng mệnh đề danh từ "What really puts me off is..." nâng điểm GRA lập tức!',
        },
      },
      {
        startSec: 280,
        tag: 'Nhóm công thức 5–7',
        heading: 'Công thức trả lời câu hỏi Changes Over Time & Future',
        bullets: [
          'Changes: So sánh "Back in high school I used to..." → "Whereas over the past couple of years I’ve become much more into...".',
          'Future Hypothetical ("Would you like to...?"): Dùng câu điều kiện loại 2 ("Given the chance, I’d jump at the opportunity to... because...").',
        ],
      },
      {
        startSec: 560,
        tag: 'Nhóm công thức 8–10',
        heading: 'Câu hỏi "Is X popular in your country?" & "Why is X important?"',
        bullets: [
          'Popularity: Chia theo nhóm tuổi ("It’s hugely popular among Gen Z..., whereas older generations still prefer...").',
          'Importance: Nêu vai trò cốt lõi ("It plays an indispensable role in...") + 1 hệ quả nếu thiếu nó ("Without it,...").',
        ],
      },
      {
        startSec: 760,
        tag: 'Luyện phản xạ ngay',
        heading: 'Thực hành bài Speaking Part 1 Drill: Work, Study & Technology',
        bullets: [
          'Thu âm câu trả lời cho 3 câu hỏi Part 1 liền nhau ngay bên dưới để Whisper AI chấm tốc độ nói và 4 tiêu chí.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Cách luyện 31 High-Scoring Formulas không bị rập khuôn',
        body: 'Bí quyết của sách 31 Formulas là cung cấp cấu trúc tư duy (Language Steps) chứ không phải kịch bản học thuộc. Bạn thay hoàn toàn nội dung cá nhân vào từng bước.',
        tips: [
          'Mỗi câu trả lời Part 1 lý tưởng dài 25–35 giây (khoảng 35–55 từ).',
          'Luôn lắng nghe kỹ thì động từ trong câu hỏi của giám khảo (Do you / Did you / Would you) để trả lời khớp thì.',
        ],
      },
    ],
    vocab: [
      { term: 'inclined towards', phonetic: '/ɪnˈklaɪnd təˈwɔːdz/', meaning: 'có xu hướng thích/nghiêng về hơn', example: 'I’m much more inclined towards quiet cafes than crowded malls.' },
      { term: 'put someone off', phonetic: '/pʊt ˈsʌm.wʌn ɒf/', meaning: 'làm ai mất hứng, không thích', example: 'What puts me off long commutes is the unpredictable traffic.' },
      { term: 'jump at the chance', phonetic: '/dʒʌmp æt ðə tʃɑːns/', meaning: 'nắm bắt ngay cơ hội không chần chừ', example: 'Given the funding, I’d jump at the chance to study robotics overseas.' },
      { term: 'derail focus', phonetic: '/ˌdiːˈreɪl ˈfəʊ.kəs/', meaning: 'làm chệch hướng, phá hỏng sự tập trung', example: 'Frequent social media alerts can easily derail my focus.' },
    ],
    quickCheck: {
      question: 'Khi giám khảo hỏi "Would you like to live abroad in the future?", cấu trúc ngữ pháp nào vừa tự nhiên vừa ghi điểm cao nhất?',
      options: [
        'Yes, I live abroad now.',
        'Given the opportunity, I’d definitely love to spend a few years studying abroad because it would broaden my horizons.',
        'I will live abroad yesterday.',
        'Maybe yes, maybe no.',
      ],
      answerIndex: 1,
      explanation: 'Câu hỏi giả định "Would you like..." đòi hỏi câu trả lời với "would / I’d love to" (câu điều kiện loại 2) kèm lý do rõ ràng.',
    },
  },

  '1e500005-0000-0000-0000-000000000012': {
    skill: 'SPEAKING',
    bandTarget: 'Band 6.5 – 7.5',
    summary:
      'Làm chủ IELTS Speaking Part 2 Cue Card theo Collins Speaking for IELTS: phương pháp gom toàn bộ đề thi thật vào 4 nhóm chủ đề gốc (Người – Nơi chốn – Sự kiện – Đồ vật/Trải nghiệm) để không bao giờ bị bất ngờ.',
    objectives: [
      'Ghi chú siêu tốc trong 1 phút chuẩn bị bằng sơ đồ 4 ô (Who/Where · Background · Climax Story · Reflection).',
      'Vận dụng bộ thì kể chuyện (Past Simple + Past Continuous + Past Perfect) chính xác để ghi điểm GRA Band 7.0+.',
      'Biết cách "xoay trục" 1 câu chuyện cốt lõi để trả lời linh hoạt 5–6 đề Cue Card khác nhau.',
    ],
    slides: [
      {
        startSec: 0,
        tag: '1 phút vàng ghi chú',
        heading: 'Viết 10 từ khóa đắt giá thay vì viết câu đầy đủ',
        bullets: [
          'Đừng viết cả câu trong 1 phút chuẩn bị — bạn sẽ không kịp và bị dính mắt xuống giấy khi nói.',
          'Ghi đúng 4 nhóm từ khóa: (1) Chủ đề & thời điểm, (2) 3 tính từ/collocations đắt giá, (3) 1 biến cố/kỷ niệm cụ thể, (4) Bài học/cảm xúc đọng lại.',
        ],
        example: {
          label: 'Tờ nháp 1 phút (Đề: Memorable Journey)',
          text: 'Ha Giang loop · last Oct · college buddies · sudden downpour + flat tyre · local mechanic hospitality · breathtaking terraced valleys · unforgettable resilience.',
          highlight: 'Chỉ 18 từ nháp nhưng đủ nguyên liệu để nói cuốn hút trọn vẹn 2 phút!',
        },
      },
      {
        startSec: 280,
        tag: 'Nghệ thuật kể chuyện',
        heading: 'Thì kể chuyện (Narrative Tenses) ăn điểm GRA Band 7.5',
        bullets: [
          'Bối cảnh đang diễn ra: Past Continuous ("We were winding our way up a misty mountain pass when...").',
          'Sự việc chen ngang: Past Simple ("...suddenly my rear tyre went completely flat.").',
          'Sự việc xảy ra trước đó: Past Perfect ("Luckily, we had packed raincoats beforehand.").',
        ],
      },
      {
        startSec: 560,
        tag: 'Kỹ thuật gộp đề',
        heading: '1 câu chuyện chất lượng giải quyết 5 đề Cue Card',
        bullets: [
          'Câu chuyện chuyến đi Hà Giang có thể linh hoạt dùng cho: (1) A memorable journey, (2) A time something went wrong, (3) A helpful stranger, (4) A place of natural beauty, (5) An outdoor adventure.',
        ],
      },
      {
        startSec: 780,
        tag: 'Thực hành ngay',
        heading: 'Thu âm Cue Card 2 phút: Describe a Memorable Journey',
        bullets: [
          'Bấm đồng hồ 1 phút chuẩn bị rồi thu âm 2 phút liền mạch ở bài Speaking Part 2 ngay bên dưới.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Nếu nói mới được 1 phút 20 giây mà hết ý thì làm sao?',
        body: 'Rất nhiều thí sinh dừng quá sớm vì trả lời xong 4 gạch đầu dòng quá nhanh. Hãy luôn có "vũ khí mở rộng" 30 giây cuối.',
        tips: [
          'Mở rộng 1: So sánh trải nghiệm đó với trước đây hoặc với bạn bè.',
          'Mở rộng 2: Nêu kế hoạch tương lai ("I’m definitely planning to revisit... next autumn with my family.").',
        ],
      },
    ],
    vocab: [
      { term: 'breathtaking scenery', phonetic: '/ˈbreθ.teɪ.kɪŋ ˈsiː.nər.i/', meaning: 'phong cảnh đẹp ngoạn mục', example: 'The misty mountain pass rewarded us with breathtaking scenery.' },
      { term: 'unexpected hiccup', phonetic: '/ˌʌn.ɪkˈspek.tɪd ˈhɪk.ʌp/', meaning: 'trục trặc nhỏ bất ngờ', example: 'Despite an unexpected hiccup with a flat tyre, the trip turned out magical.' },
      { term: 'hospitality', phonetic: '/ˌhɒs.pɪˈtæl.ə.ti/', meaning: 'lòng hiếu khách nồng hậu', example: 'We were genuinely touched by the warmth and hospitality of local villagers.' },
      { term: 'leave a lasting impression', phonetic: '/liːv ə ˈlɑː.stɪŋ ɪmˈpreʃ.ən/', meaning: 'để lại ấn tượng sâu đậm khó quên', example: 'That spontaneous detour left a lasting impression on all of us.' },
    ],
    quickCheck: {
      question: 'Trong 1 phút chuẩn bị Speaking Part 2, bạn nên ghi gì lên tờ giấy nháp?',
      options: [
        'Cố gắng viết ra toàn bộ bài nói hoàn chỉnh từng chữ một',
        'Ghi 8–12 từ khóa cốt lõi, vài collocations đắt giá và mốc câu chuyện chính để giữ giao tiếp mắt tự nhiên',
        'Không cần ghi gì cả để thể hiện sự tự tin',
        'Chép lại nguyên văn 4 dòng gợi ý trên thẻ Cue Card',
      ],
      answerIndex: 1,
      explanation: 'Ghi từ khóa và cụm từ hay giúp bạn vừa không bị quên mạch chuyện, vừa nói tự nhiên bằng giọng văn giao tiếp thay vì đọc giấy.',
    },
  },

  '1e500005-0000-0000-0000-000000000013': {
    skill: 'SPEAKING',
    bandTarget: 'Band 6.5 – 8.0',
    summary:
      'Ứng dụng phương pháp tư duy Part 3 của Mat Clark & Mark Allen: nâng tầm câu trả lời từ kinh nghiệm cá nhân lên góc nhìn xã hội đa chiều, có cấu trúc dẫn dắt sắc bén và dẫn chứng thuyết phục.',
    objectives: [
      'Chuyển tư duy từ "I / my friends" (Part 1) sang góc nhìn vĩ mô ("society, younger generations, policymakers, corporations") trong Part 3.',
      'Làm chủ khung 4 bước chuẩn Mat Clark cho câu hỏi thảo luận trừu tượng: Direct Answer → Explanation → Counter-perspective/Comparison → Concrete Example.',
      'Sử dụng thành thạo ngôn ngữ rào đón (Hedging) và từ dẫn dắt học thuật tự nhiên.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Tư duy Mat Clark',
        heading: 'Sự khác biệt cốt lõi giữa Part 1 và Part 3',
        bullets: [
          'Part 1 hỏi về BẢN THÂN bạn → dùng "I, my family, my routine".',
          'Part 3 hỏi về XÃ HỘI & XU HƯỚNG → tránh lấy bản thân làm trung tâm; hãy nói về các nhóm xã hội khác nhau (working parents, retirees, tech startups).',
          'Độ dài lý tưởng Part 3: 45–60 giây cho mỗi câu hỏi, phát triển ý sâu như một đoạn thân bài mini nhưng bằng văn nói tự nhiên.',
        ],
        example: {
          label: 'Cấu trúc 4 bước Mat Clark (Band 8.0)',
          text: '[Direct] "Broadly speaking, employers increasingly value self-taught digital skills because technology evolves faster than university syllabi." → [Explain] "A graduate who learns cloud tools independently signals adaptability." → [Contrast] "That said, formal degrees remain vital for theoretical depth and ethical grounding." → [Example] "In software engineering, for instance, portfolios often carry as much weight as diplomas."',
          highlight: 'Đủ 4 lớp ý nhưng nghe hoàn toàn tự nhiên, mạch lạc và sắc sảo!',
        },
      },
      {
        startSec: 280,
        tag: 'Ngôn ngữ dẫn dắt Mark Allen',
        heading: 'Bộ Discourse Markers giúp lập luận hai chiều cực mượt',
        bullets: [
          'Mở góc nhìn tổng quát: Broadly speaking, By and large, From a socioeconomic standpoint...',
          'Lật ngược góc nhìn (Counter-balance): Having said that, On the flip side, Conversely, Granted...',
          'Dự đoán xu hướng: In all likelihood, Looking ahead over the next decade, It is plausible that...',
        ],
      },
      {
        startSec: 540,
        tag: 'Kỹ thuật Hedging',
        heading: 'Tránh nói cực đoan để đạt độ chín học thuật',
        bullets: [
          'Thay vì nói "Social media destroys all teenagers", hãy dùng Hedging: "Social media tends to erode attention spans among heavy users, though it can also foster niche learning communities."',
        ],
      },
      {
        startSec: 720,
        tag: 'Xử lý câu hỏi khó',
        heading: 'Làm gì khi gặp câu hỏi Part 3 bạn chưa từng nghĩ tới?',
        bullets: [
          'Bình tĩnh dùng cụm câu giờ thông minh: "That’s a tricky one — I haven’t given it much thought before, but off the cuff I’d imagine..." rồi chia thành 2 góc nhìn: ngắn hạn vs dài hạn, hoặc cá nhân vs chính phủ.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. 4 lăng kính chia ý siêu tốc cho mọi câu hỏi Part 3',
        body: 'Khi bị bí ý tưởng trong Part 3, chỉ cần soi câu hỏi qua 1 trong 4 lăng kính sau là bạn sẽ có ngay 2 luận điểm đối lập sắc bén:',
        tips: [
          'Thời gian: Quá khứ (20 năm trước) vs Hiện tại vs Tương lai.',
          'Nhóm tuổi: Thế hệ trẻ (digital natives) vs Người lớn tuổi.',
          'Địa lý / Kinh tế: Đô thị lớn vs Vùng nông thôn.',
          'Góc nhìn: Lợi ích kinh tế ngắn hạn vs Tác động xã hội/môi trường dài hạn.',
        ],
      },
    ],
    vocab: [
      { term: 'by and large', phonetic: '/baɪ ænd lɑːdʒ/', meaning: 'nhìn chung, xét trên tổng thể', example: 'By and large, remote tools have widened access to specialist education.' },
      { term: 'having said that', phonetic: '/ˈhæv.ɪŋ sed ðæt/', meaning: 'nói vậy nhưng, tuy nhiên (chuyển ý tự nhiên)', example: 'Online courses are convenient; having said that, face-to-face mentoring still matters.' },
      { term: 'adaptability', phonetic: '/əˌdæp.təˈbɪl.ə.ti/', meaning: 'khả năng thích ứng linh hoạt', example: 'Rapid automation has made lifelong adaptability a top hiring criterion.' },
      { term: 'plausible', phonetic: '/ˈplɔː.zə.bəl/', meaning: 'hợp lý, có khả năng xảy ra', example: 'It is entirely plausible that hybrid classrooms will become standard nationwide.' },
    ],
    quickCheck: {
      question: 'Theo phương pháp Mat Clark cho IELTS Speaking Part 3, điều nào cần TRÁNH nhất?',
      options: [
        'Phân tích đa chiều theo các nhóm xã hội khác nhau',
        'Chỉ kể câu chuyện cá nhân nhỏ lẻ của bản thân và trả lời cụt trong 10 giây',
        'Dùng các từ rào đón như "tend to", "broadly speaking", "having said that"',
        'Đưa ví dụ thực tế mang tính xã hội để minh họa cho lập luận',
      ],
      answerIndex: 1,
      explanation: 'Part 3 kiểm tra năng lực thảo luận các vấn đề trừu tượng ở tầm xã hội; trả lời quá ngắn hoặc chỉ xoay quanh bản thân sẽ giới hạn điểm ở mức Band 6.0.',
    },
  },

  '1e500005-0000-0000-0000-000000000014': {
    skill: 'SPEAKING',
    bandTarget: 'Band 6.5 – 8.0',
    summary:
      'Đánh bóng tiêu chí Pronunciation (25% điểm Speaking) theo chuẩn giám khảo IDP & British Council: nối âm tự nhiên (Connected Speech), ngắt cụm nghĩa (Chunking) và ngữ điệu biểu cảm (Intonation).',
    objectives: [
      'Hiểu và thực hành 3 hiện tượng Connected Speech tự nhiên: Linking (nối phụ–nguyên âm), Elision (giảm âm /t/, /d/) và Assimilation.',
      'Áp dụng kỹ thuật ngắt nghỉ theo cụm ý (Thought Groups / Chunking) để giọng nói nghe đĩnh đạc, dễ hiểu.',
      'Dùng ngữ điệu lên/xuống đúng chỗ để nhấn mạnh sự tương phản và thái độ cá nhân.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Connected Speech',
        heading: 'Nói liền mạch tự nhiên bằng kỹ thuật Nối âm',
        bullets: [
          'Phụ âm cuối + Nguyên âm đầu: "not at all" → no-ta-tall; "an interesting idea" → a-ninteres-ting-idea.',
          'Âm /r/ nối (Intrusive/Linking R trong giọng Anh): "far away" → fa-ra-way; "more and more" → mo-rand-more.',
          'Không cần ép nối âm quá đà — chỉ cần đọc liền hơi trong cùng một cụm nghĩa là nối âm tự động xuất hiện.',
        ],
      },
      {
        startSec: 260,
        tag: 'Thought Groups (Chunking)',
        heading: 'Ngắt nghỉ đúng cụm nghĩa — Bí quyết nghe như Band 8.0',
        bullets: [
          'Người nói Band 5.5 thường ngắt hơi ngẫu nhiên giữa cụm từ ("I want to... go to the... university").',
          'Người nói Band 7.5+ nói liền từng cụm nghĩa rồi nghỉ nhịp ngắn ở ranh giới mệnh đề: "Broadly speaking / most urban commuters / still rely on motorbikes / simply because..."',
        ],
      },
      {
        startSec: 520,
        tag: 'Ngữ điệu (Intonation)',
        heading: 'Dùng cao độ giọng để truyền tải cảm xúc và sự nhấn mạnh',
        bullets: [
          'Lên giọng nhẹ khi liệt kê chưa hết ý hoặc ở vế điều kiện ("If cities invest in metro lines ↗, traffic congestion will drop ↘").',
          'Nhấn rõ hơn vào từ mang tính đối lập ("Not just **cheaper**, but significantly **faster**").',
        ],
      },
      {
        startSec: 700,
        tag: 'Final Speaking Simulation',
        heading: 'Chinh phục bài Final Exam Speaking Part 2 & 3',
        bullets: [
          'Bước vào bài Final Exam mô phỏng phòng thi thật ngay sau bài học để nhận bảng điểm AI 4 tiêu chí.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Kỹ thuật Shadowing 10 phút/ngày cải thiện Intonation rõ rệt',
        body: 'Chọn 1 đoạn phỏng vấn ngắn 60 giây trên BBC 6-Minute English, nghe và nói đuổi theo chậm hơn 0.5 giây, cố gắng bắt chước chính xác chỗ lên giọng, xuống giọng và ngắt nhịp của người nói.',
        tips: [
          'Thu âm giọng mình rồi nghe lại — bạn sẽ phát hiện ngay chỗ mình nói đều giọng hoặc nuốt âm cuối.',
        ],
      },
    ],
    vocab: [
      { term: 'intonation', phonetic: '/ˌɪn.təˈneɪ.ʃən/', meaning: 'ngữ điệu lên xuống của giọng nói', example: 'Varied intonation makes a two-minute Part 2 story genuinely engaging.' },
      { term: 'chunking', phonetic: '/ˈtʃʌŋ.kɪŋ/', meaning: 'kỹ thuật ngắt hơi theo cụm nghĩa', example: 'Natural chunking helps the examiner follow complex Part 3 arguments effortlessly.' },
      { term: 'connected speech', phonetic: '/kəˌnek.tɪd ˈspiːtʃ/', meaning: 'hiện tượng nối và biến âm trong lời nói tự nhiên', example: 'Mastering connected speech improves both Speaking flow and Listening comprehension.' },
      { term: 'articulate', phonetic: '/ɑːˈtɪk.jə.lət/', meaning: 'diễn đạt rành mạch, lưu loát', example: 'Pausing briefly between clauses makes speakers sound calm and articulate.' },
    ],
    quickCheck: {
      question: 'Kỹ thuật "Chunking" (ngắt hơi theo cụm nghĩa) mang lại lợi ích gì trong IELTS Speaking?',
      options: [
        'Giúp bạn đọc nhanh gấp đôi bình thường không cần thở',
        'Giúp lời nói rõ nhịp điệu, dễ theo dõi và loại bỏ kiểu ngập ngừng vụn vặt giữa cụm từ',
        'Thay thế hoàn toàn nhu cầu học từ vựng',
        'Giúp bạn nói một giọng đều đều không lên xuống',
      ],
      answerIndex: 1,
      explanation: 'Ngắt hơi ở ranh giới mệnh đề/cụm nghĩa giúp cả tiêu chí Fluency và Pronunciation tăng mạnh vì người nghe tiếp nhận ý trọn vẹn và tự nhiên.',
    },
  },

  // ================= COURSE 6: Academic Reading 7.0 - 8.0+ (+4) =================
  '1e500006-0000-0000-0000-000000000011': {
    skill: 'READING',
    bandTarget: 'Band 7.0 – 8.0+',
    summary:
      'Giải mã chuyên sâu dạng Yes/No/Not Given ở Passage 2 & 3 (Cambridge IELTS & IELTS Plus): bắt chính xác sắc thái thái độ ngầm (implicit stance), động từ rào đón và bẫy gán nhầm ý tác giả.',
    objectives: [
      'Phân tích chính xác động từ tường thuật trung lập (state, argue) vs đồng tình (demonstrate, prove) vs nghi ngờ (claim, allege, overlook).',
      'Xử lý bẫy "So sánh ngầm" và "Mệnh đề nhượng bộ" trong các bài nghiên cứu tâm lý học và khoa học xã hội.',
      'Đạt độ chính xác trên 90% cho chuỗi câu hỏi YNNG khó nhất trong Passage 3.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Sắc thái động từ',
        heading: 'Đọc vị thái độ tác giả qua từng từ khóa nhỏ nhất',
        bullets: [
          'Nhóm Tác giả tin tưởng: demonstrate, reveal, establish, crucially, compellingly.',
          'Nhóm Tác giả hoài nghi: claim, purport to, oversimplify, fail to consider, remain unconvincing.',
          'Một trạng từ nhỏ như "merely", "scarcely", "ironically" có thể đảo ngược hoàn toàn đáp án từ YES sang NO!',
        ],
        example: {
          label: 'Phân tích câu khó Passage 3',
          text: '"Critics contend that laboratory habit interventions understate the role of socioeconomic stress in triggering relapse."',
          highlight: '"understate" (= đánh giá thấp) đồng nghĩa với "underestimate" → Khẳng định rõ luận điểm của nhóm phê bình.',
        },
      },
      {
        startSec: 280,
        tag: 'Bẫy gán sai chủ thể',
        heading: 'Ai nói câu này: Tác giả, Dr. Morales hay Dr. Chen?',
        bullets: [
          'Trong bài đọc tâm lý học/khoa học, nhiều nhà nghiên cứu cùng xuất hiện với phát hiện khác nhau.',
          'Luôn kiểm tra Chủ ngữ của phát biểu trong đề bài xem có khớp đúng tên người/tổ chức trong bài đọc hay không.',
        ],
      },
      {
        startSec: 560,
        tag: 'Ranh giới NO vs NG',
        heading: 'Nguyên tắc "Bằng chứng trực diện" ở mốc Band 8.0',
        bullets: [
          'NO phải có ít nhất 1 cặp đối lập ngữ nghĩa rõ ràng (tăng ↔ giảm; xóa bỏ ↔ thay thế; tăng mạnh ↔ suy giảm mạnh).',
          'Nếu câu hỏi thêm 1 khía cạnh mới không có mặt trong bài ("all age groups", "banned by governments") mà bài không đề cập → NOT GIVEN.',
        ],
      },
      {
        startSec: 760,
        tag: 'Thực hành ngay',
        heading: 'Làm bài Reading YNNG & Matching: The Psychology of Habit Loops',
        bullets: [
          'Vận dụng kỹ thuật soi chủ thể (Dr. Morales vs Dr. Chen) và từ đối lập ("declines sharply" vs "increases dramatically").',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Kỹ thuật lập bảng Đối chiếu Chủ thể (Attribution Mapping)',
        body: 'Với các bài đọc có từ 3 học giả trở lên, hãy Highlight tên từng nhà nghiên cứu ngay khi lướt bài để xử lý gọn cả YNNG lẫn Matching Features cùng lúc.',
        tips: [
          'Cẩn thận khi một học giả xuất hiện ở HAI đoạn văn cách xa nhau — luôn quét hết bài xem tên đó còn lặp lại ở cuối bài không!',
        ],
      },
    ],
    vocab: [
      { term: 'ingrained', phonetic: '/ɪnˈɡreɪnd/', meaning: 'ăn sâu, bám rễ lâu dài (thói quen/niềm tin)', example: 'Deeply ingrained routines are easier to substitute than to erase.' },
      { term: 'understate', phonetic: '/ˌʌn.dəˈsteɪt/', meaning: 'đánh giá thấp, nói giảm tầm quan trọng', example: 'Laboratory models often understate the impact of chronic financial stress.' },
      { term: 'contend', phonetic: '/kənˈtend/', meaning: 'lập luận, cho rằng (trong tranh luận học thuật)', example: 'Several sociologists contend that environment outweighs willpower.' },
      { term: 'relapse', phonetic: '/rɪˈlæps/', meaning: 'tái diễn thói quen cũ / tái phát', example: 'High stress frequently triggers behavioural relapse into old habits.' },
    ],
    quickCheck: {
      question: 'Trong câu "While early experiments purported to isolate willpower, Dr. Chen proved environment plays a decisive role", từ "purported to" mang sắc thái gì?',
      options: [
        'Tác giả hoàn toàn tin tưởng kết quả các thí nghiệm ban đầu',
        'Tác giả thể hiện sự nghi ngờ rằng các thí nghiệm ban đầu tự nhận như vậy nhưng chưa chắc đúng',
        'Các thí nghiệm ban đầu chưa bao giờ diễn ra',
        'Tác giả đồng ý rằng môi trường không quan trọng',
      ],
      answerIndex: 1,
      explanation: '"Purport to" mang nghĩa "tự nhận / tuyên bố là (nhưng thực tế thường không đúng hoặc gây nghi ngờ)".',
    },
  },

  '1e500006-0000-0000-0000-000000000012': {
    skill: 'READING',
    bandTarget: 'Band 7.0 – 8.0+',
    summary:
      'Chiến thuật xử lý Matching Features (nối nhà nghiên cứu / thời kỳ / quốc gia với phát hiện) chuẩn Cambridge IELTS 17–19: đảo ngược thứ tự tìm kiếm để rút ngắn 50% thời gian đọc.',
    objectives: [
      'Áp dụng chiến thuật "Scan tên riêng trước — đối chiếu câu hỏi sau" thay vì đọc đi đọc lại toàn bài cho từng câu hỏi.',
      'Bắt chính xác các đại từ thay thế ("he, she, the team, her colleague") kéo dài phát hiện của học giả sang các câu sau.',
      'Nhận diện cách paraphrase học thuật cấp C1 giữa lời phát biểu gốc và câu hỏi nối.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Đảo ngược quy trình',
        heading: 'Scan danh sách Tên riêng (A–E) trước, đọc câu hỏi sau!',
        bullets: [
          'Bước 1: Dùng mắt quét và Highlight TẤT CẢ vị trí xuất hiện của các cái tên trong hộp lựa chọn (A, B, C, D) trên toàn bài đọc.',
          'Bước 2: Bắt đầu từ cái tên chỉ xuất hiện ĐÚNG 1 LẦN trong bài (dễ giải nhất!) → đọc kỹ đoạn quanh tên đó → nối với câu hỏi khớp nghĩa.',
          'Bước 3: Xử lý tiếp các cái tên xuất hiện 2–3 lần cuối cùng.',
        ],
        example: {
          label: 'Bẫy bỏ sót tên lặp lại',
          text: 'Dr. Chen xuất hiện ở Đoạn B (nói về thí nghiệm 1) và xuất hiện LẦN NỮA ở Đoạn F (nêu kết luận phản biện).',
          highlight: 'Nếu dừng ở Đoạn B mà không kiểm tra Đoạn F, bạn sẽ mất ngay câu hỏi nằm ở cuối bài!',
        },
      },
      {
        startSec: 280,
        tag: 'Bắt đại từ quy chiếu',
        heading: 'Đừng chỉ đọc đúng 1 câu chứa tên tác giả',
        bullets: [
          'Thông tin quan trọng thường nằm ở câu tiếp theo bắt đầu bằng "She further notes that...", "Their team found...", "According to these researchers...".',
          'Đọc trọn cụm 2–3 câu cho đến khi văn bản chuyển sang chủ thể khác.',
        ],
      },
      {
        startSec: 560,
        tag: 'Paraphrase C1',
        heading: 'Cầu nối từ vựng học thuật Cambridge 17–19',
        bullets: [
          '"refuted the drift theory" ↔ "disproved an earlier assumption about accidental settlement".',
          '"yielded modest savings" ↔ "produced only limited reductions".',
          '"at a fraction of past costs" ↔ "far more affordably than before".',
        ],
      },
      {
        startSec: 780,
        tag: 'Lưu ý NB',
        heading: 'Đọc kỹ dòng "NB: You may use any letter more than once"',
        bullets: [
          'Khi có dòng NB này, gần như CHẮC CHẮN sẽ có ít nhất 1 chữ cái được dùng 2 lần và có thể có 1 chữ cái không dùng lần nào.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Tại sao chiến thuật làm theo tên riêng hiệu quả hơn làm theo số câu?',
        body: 'Matching Features không đi theo thứ tự câu hỏi. Nếu bạn đọc câu 31 rồi dò cả bài, lại đọc câu 32 rồi dò lại cả bài, bạn sẽ đọc lặp bài tới 5 lần. Đọc theo từng cái tên giúp bạn chỉ quét bài ĐÚNG 1 LẦN.',
        tips: [
          'Nhìn tên riêng luôn rất nhanh vì viết hoa chữ cái đầu.',
          'Gạch nhẹ (hoặc ghi chú) các câu hỏi đã nối chắc chắn để thu hẹp nhanh tập lựa chọn còn lại.',
        ],
      },
    ],
    vocab: [
      { term: 'attribute to', phonetic: '/əˈtrɪb.juːt tuː/', meaning: 'quy cho, gán nguyên nhân/công lao cho', example: 'Historians attribute the navigation revival to the 1976 Hokulea expedition.' },
      { term: 'hypothesize', phonetic: '/haɪˈpɒθ.ə.saɪz/', meaning: 'đặt giả thuyết khoa học', example: 'Early anthropologists hypothesized that islands were settled by chance.' },
      { term: 'disprove', phonetic: '/ˌdɪsˈpruːv/', meaning: 'chứng minh là sai, bác bỏ', example: 'Non-instrument ocean crossings disproved the accidental drift model.' },
      { term: 'consensus', phonetic: '/kənˈsen.səs/', meaning: 'sự nhất trí rộng rãi trong giới học thuật', example: 'New fossil evidence overturned decades of scientific consensus.' },
    ],
    quickCheck: {
      question: 'Bước đầu tiên tối ưu nhất khi giải dạng bài Matching Features (nối nhà nghiên cứu A–E với các nhận định 31–35) là gì?',
      options: [
        'Đọc kỹ câu 31 rồi đọc lại cả bài từ đầu đến cuối để tìm',
        'Quét và đánh dấu toàn bộ vị trí xuất hiện của các tên riêng A–E trong bài, ưu tiên xử lý tên xuất hiện ít lần nhất trước',
        'Chọn mỗi chữ cái đúng 1 lần dù đề có dòng "You may use any letter more than once"',
        'Chỉ đọc câu đầu tiên của mỗi đoạn văn',
      ],
      answerIndex: 1,
      explanation: 'Quét các tên riêng viết hoa trước cực nhanh và tránh việc phải đọc đi đọc lại cả Passage cho từng câu hỏi.',
    },
  },

  '1e500006-0000-0000-0000-000000000013': {
    skill: 'READING',
    bandTarget: 'Band 7.5 – 8.5+',
    summary:
      'Giải mã câu văn học thuật đa mệnh đề và câu hỏi Suy luận (Inference) độ khó cao chuẩn IELTS Practice Tests Plus: bóc tách mệnh đề chính–phụ và hiểu chính xác ẩn ý học thuật.',
    objectives: [
      'Bóc tách nhanh câu dài 40–55 từ bằng kỹ thuật tìm Chủ ngữ cốt lõi + Động từ chính (Core S–V Extraction).',
      'Phân biệt Suy luận hợp lệ (Valid Inference bắt buộc suy ra từ văn bản) với Suy diễn quá đà (Over-inference).',
      'Xử lý tự tin các bài đọc lịch sử khoa học, nhân chủng học và ngôn ngữ học ở Passage 3.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Bóc tách câu phức',
        heading: 'Gỡ rối câu dài 50 từ trong 5 giây bằng kỹ thuật bỏ thành phần phụ',
        bullets: [
          'Tạm gạt qua các cụm xen giữa 2 dấu phẩy / 2 dấu gạch ngang (— ... —) và mệnh đề quan hệ phụ để thấy ngay khung S + V + O cốt lõi.',
          'Ví dụ: "Commercial AI models [— overwhelmingly prioritizing high-resource languages such as English —] **create** a feedback loop."',
          'Sau khi hiểu khung chính, mới đọc bổ sung thông tin trong phần bổ nghĩa.',
        ],
        example: {
          label: 'Phân tích câu Passage 3 (IELTS Plus)',
          text: '"Rather than consulting paper charts, wayfinders memorized a mental star compass mapping the rising and setting azimuths of over 150 stars."',
          highlight: 'Tạm bỏ từ chuyên ngành "azimuths" vẫn hiểu 100% ý chính: Họ không dùng bản đồ giấy mà ghi nhớ vị trí mọc/lặn của hơn 150 ngôi sao trong đầu!',
        },
      },
      {
        startSec: 280,
        tag: 'Inference Questions',
        heading: 'Suy luận đúng chuẩn IELTS — Luôn chỉ cách văn bản ĐÚNG 1 BƯỚC',
        bullets: [
          'Suy luận đúng là hệ quả logic bắt buộc của câu gốc (VD: bài nói "1976 non-instrument voyage decisively refuted accidental drift" → suy ra: "trước năm 1976 từng tồn tại giả thuyết con người trôi dạt tình cờ ra đảo").',
          'Bẫy suy diễn quá đà: tự thêm phán đoán đạo đức, tương lai xa hoặc nguyên nhân ngoài bài.',
        ],
      },
      {
        startSec: 540,
        tag: 'Không sợ từ hiếm C2',
        heading: 'Kỹ thuật bỏ qua & đoán nghĩa từ chuyên ngành',
        bullets: [
          'Những từ cực chuyên ngành (azimuths, refraction, chemosynthesis) luôn được giải thích ngầm bằng cụm định nghĩa ngay bên cạnh hoặc dấu gạch ngang.',
        ],
      },
      {
        startSec: 720,
        tag: 'Thực chiến IELTS Plus',
        heading: 'Làm bài Reading Plus Drill: Ancient Polynesian Wayfinding',
        bullets: [
          'Thử thách khả năng đọc sâu Passage 3 ngay ở bài luyện tập đính kèm bên dưới.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Vì sao nên luyện thêm IELTS Practice Tests Plus ở mốc Band 7.0+?',
        body: 'Bộ Cambridge chuẩn sát đề thi thật nhất, trong khi IELTS Practice Tests Plus nổi tiếng có câu nhiễu tinh vi và Passage 3 dài hơn một chút — cực kỳ hiệu quả để "tập tạ nặng" trước khi bước vào phòng thi chính thức.',
        tips: [
          'Nếu đạt 32–34/40 ở IELTS Plus, bạn hoàn toàn đủ sức chinh phục 35–38/40 (Band 8.0–8.5) trong đề thi thật.',
        ],
      },
    ],
    vocab: [
      { term: 'wayfinding', phonetic: '/ˈweɪ.faɪn.dɪŋ/', meaning: 'nghệ thuật định hướng đi biển không dùng thiết bị', example: 'Polynesian wayfinding relied on star positions, ocean swells, and seabirds.' },
      { term: 'refraction', phonetic: '/rɪˈfræk.ʃən/', meaning: 'hiện tượng khúc xạ / đổi hướng sóng', example: 'Navigators felt subtle wave refraction patterns bouncing off distant islands.' },
      { term: 'decisively', phonetic: '/dɪˈsaɪ.sɪv.li/', meaning: 'một cách dứt khoát, thuyết phục hoàn toàn', example: 'The 1976 voyage decisively refuted the accidental drift hypothesis.' },
      { term: 'deliberate', phonetic: '/dɪˈlɪb.ər.ət/', meaning: 'có chủ đích, được tính toán trước', example: 'Evidence confirms deliberate two-way voyages between Hawaii and Tahiti.' },
    ],
    quickCheck: {
      question: 'Khi gặp 1 câu học thuật dài 45 từ chứa từ chuyên ngành chưa từng gặp (như "azimuths"), chiến thuật đọc nhanh Band 8.0 là gì?',
      options: [
        'Dừng lại 3 phút cố nhớ nghĩa của từ chuyên ngành đó',
        'Tạm bỏ cụm bổ nghĩa phụ để nắm khung Chủ ngữ – Động từ chính, rồi đoán chức năng từ lạ qua ngữ cảnh liền kề',
        'Bỏ luôn cả đoạn văn đó không đọc nữa',
        'Dịch từng chữ theo thứ tự từ trái sang phải sang tiếng Việt',
      ],
      answerIndex: 1,
      explanation: 'Nắm khung S–V chính và ngữ cảnh định nghĩa giúp bạn trả lời chính xác câu hỏi học thuật mà không cần biết nghĩa từng thuật ngữ chuyên sâu.',
    },
  },

  '1e500006-0000-0000-0000-000000000014': {
    skill: 'READING',
    bandTarget: 'Band 7.0 – 8.5',
    summary:
      'Chiến thuật quản trị thời gian 15–20–25 phút, kiểm soát tâm lý áp lực cao và quy trình rà soát 3 phút cuối cho kỳ thi Academic Reading trên máy tính.',
    objectives: [
      'Thiết lập các mốc đồng hồ cứng (Checkpoint 45:00 · 25:00 · 03:00) để không bao giờ bị thiếu giờ ở Passage 3.',
      'Biết cách "cắt lỗ" thông minh một câu quá khó để bảo toàn 5 câu dễ phía sau.',
      'Hoàn thành trơn tru bài thi cuối khóa Academic Reading 7.5+ Full Passage 3.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Đồng hồ đếm ngược',
        heading: '3 mốc kiểm tra giờ sinh tử trên màn hình thi máy tính',
        bullets: [
          'Đồng hồ còn 45:00 → Phải xong Passage 1 (nếu chưa xong, chốt tạm các câu còn lại và sang Passage 2 ngay ở phút 43:00).',
          'Đồng hồ còn 25:00 → Phải xong Passage 2 để giữ trọn 25 phút cho Passage 3.',
          'Đồng hồ còn 03:00 → Dừng đọc mới, mở Review Panel kiểm tra các câu gắn cờ và mọi ô còn bỏ trống.',
        ],
      },
      {
        startSec: 250,
        tag: 'Thứ tự làm dạng câu hỏi',
        heading: 'Thứ tự giải câu hỏi tối ưu trong mỗi Passage',
        bullets: [
          'Ưu tiên 1: Các dạng đi theo thứ tự bài đọc (TFNG/YNNG, Summary/Note Completion, Short Answer).',
          'Ưu tiên 2: Multiple Choice & Matching Features.',
          'Ưu tiên 3: Matching Headings / Matching Information (đã hiểu cấu trúc bài nên làm rất nhanh).',
        ],
      },
      {
        startSec: 500,
        tag: 'Tâm lý phòng thi',
        heading: 'Giữ kỷ luật 90 giây/câu — Đừng "yêu" một câu hỏi khó',
        bullets: [
          'Câu 1 điểm khó nhất ở Passage 3 cũng chỉ có giá trị đúng bằng 1 câu dễ ở Passage 1.',
          'Mắc kẹt 4 phút ở một câu phân vân có thể cướp mất 3 câu dễ phía sau!',
        ],
      },
      {
        startSec: 680,
        tag: 'Final Reading Assessment',
        heading: 'Bước vào bài Final Exam Academic Reading 7.5+',
        bullets: [
          'Thử sức với bài Final Exam Passage 3 "Algorithmic Translation and Linguistic Diversity" gồm 5 câu hỏi tổng hợp ngay sau bài học.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Chuẩn bị trước ngày thi 7 ngày',
        body: 'Trong tuần cuối, chỉ làm các bộ đề Cambridge IELTS 17–19 bấm đúng 60 phút liên tục, không nghỉ giữa chừng và ghi lại bảng phân loại lỗi sai (sai do hết giờ / sai do bẫy paraphrase / sai do đọc ẩu).',
        tips: [
          'Mục tiêu 33–34/40 câu = Band 7.5; 35–36/40 câu = Band 8.0; 37–38/40 câu = Band 8.5.',
        ],
      },
    ],
    vocab: [
      { term: 'feedback loop', phonetic: '/ˈfiːd.bæk luːp/', meaning: 'vòng lặp tự củng cố (tích cực hoặc tiêu cực)', example: 'Prioritizing major languages creates a feedback loop disadvantaging minority tongues.' },
      { term: 'high-resource language', phonetic: '/haɪ rɪˈzɔːs ˈlæŋ.ɡwɪdʒ/', meaning: 'ngôn ngữ có kho dữ liệu số khổng lồ', example: 'Commercial neural translators perform best on high-resource languages.' },
      { term: 'safeguard', phonetic: '/ˈseɪf.ɡɑːd/', meaning: 'bảo vệ, gìn giữ an toàn', example: 'Technology alone cannot safeguard endangered dialects without school support.' },
      { term: 'corpus', phonetic: '/ˈkɔː.pəs/', meaning: 'kho ngữ liệu ngôn ngữ (số nhiều: corpora)', example: 'Open-source speech corpora help communities archive oral histories.' },
    ],
    quickCheck: {
      question: 'Nếu đồng hồ thi máy tính còn 43 phút mà bạn vẫn còn 1 câu rất khó ở Passage 1, quyết định đúng đắn nhất là gì?',
      options: [
        'Ngồi thêm 7 phút nữa cho đến khi chắc chắn 100% câu đó',
        'Chọn đáp án khả dĩ nhất, gắn Review Flag và chuyển ngay sang Passage 2 để không phá vỡ quỹ giờ Passage 3',
        'Để trống ô đó rồi tắt máy',
        'Quay lại đọc lại Passage 1 từ dòng đầu tiên',
      ],
      answerIndex: 1,
      explanation: 'Giữ kỷ luật thời gian giúp bạn tối đa hóa tổng số câu đúng trên toàn bài 40 câu thay vì đánh đổi 3–4 câu sau chỉ vì 1 câu khó.',
    },
  },

  // ================= COURSE 7: Listening 7.5+ (+4) =================
  '1e500007-0000-0000-0000-000000000011': {
    skill: 'LISTENING',
    bandTarget: 'Band 7.0 – 8.0+',
    summary:
      'Chinh phục phần khó nhất của IELTS Listening Section 3: nhận diện thái độ (Attitude), sự đồng thuận thực sự (Agreement) và xử lý câu Multiple Choice dài nhiều chữ dưới áp lực 30 giây đọc trước.',
    objectives: [
      'Đọc lướt cực nhanh câu Multiple Choice dài bằng kỹ thuật gạch chân điểm KHÁC BIỆT giữa A, B, C.',
      'Phân biệt "đồng thuận giả" (Yeah, I suppose so, although...) với "đồng thuận thật" (Fair point, let’s go with that).',
      'Theo dõi chính xác phân công nhiệm vụ giữa 2 sinh viên và giảng viên hướng dẫn trong buổi tutorial.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Đọc nhanh MCQ dài',
        heading: 'Kỹ thuật "Đọc câu dẫn trước — Gạch khác biệt A/B/C sau"',
        bullets: [
          'Trong 30 giây nghỉ trước Section 3, TUYỆT ĐỐI ưu tiên đọc hiểu câu hỏi (Stem) của cả 5–6 câu trước tiên.',
          'Với các lựa chọn A–B–C, chỉ gạch chân 2–3 từ phân biệt cốt lõi (VD: A: laundry runoff | B: no plastics | C: glass fragments).',
          'Nhớ rằng người nói gần như sẽ NHẮC ĐẾN CẢ 3 PHƯƠNG ÁN A, B, C trong hội thoại — nghe kỹ phương án nào bị bác bỏ!',
        ],
        example: {
          label: 'Bẫy đồng thuận giả trong Section 3',
          text: 'A: "Should we fix the charts first?"  →  B: "Well, I was going to edit the charts, but honestly rewriting the literature review is higher priority."',
          highlight: '"I was going to..., but..." loại bỏ ngay phương án "edit the charts"!',
        },
      },
      {
        startSec: 270,
        tag: 'Nghe thái độ & ngữ điệu',
        heading: 'Từ ngữ không đủ — hãy nghe NGỮ ĐIỆU của người nói',
        bullets: [
          'Ngữ điệu ngập ngừng / kéo dài ("We-e-ell, technically...", "I mean, in theory...") báo hiệu sự KHÔNG ĐỒNG Ý lịch sự kiểu Anh.',
          'Cụm biểu thị sự ngạc nhiên (surprised): "I hadn’t expected...", "What really caught me off guard was...", "Ironically...".',
        ],
      },
      {
        startSec: 540,
        tag: 'Matching phân công',
        heading: 'Bắt chính xác Ai làm Việc gì (Daniel vs Priya vs Tutor)',
        bullets: [
          'Nghe kỹ câu chốt cuối lượt thoại: người đề xuất đầu tiên thường bị người thứ hai đổi vai lại.',
          'Chú ý các cụm chỉ phương pháp nghiên cứu (sampling flaw, sediment layers, spectrometer, literature review).',
        ],
      },
      {
        startSec: 760,
        tag: 'Thực hành ngay',
        heading: 'Giải bài Listening Section 3: Marine Microplastics Lab Review',
        bullets: [
          'Bấm nghe hội thoại 3 người (Dr. Patel, Daniel, Priya) ngay bên dưới và vượt qua đủ 4 bẫy Section 3.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Từ vựng học thuật "phủ sóng" mọi bài Section 3',
        body: 'Section 3 luôn xoay quanh bài tập nhóm, khóa luận hoặc thí nghiệm đại học. Nắm trước bộ từ nghiên cứu giúp bạn nghe nhẹ tênh.',
        tips: [
          'methodology (phương pháp luận), sample size (cỡ mẫu), variable (biến số), bias (thiên lệch), bibliography (tài liệu tham khảo), deadline, supervisor.',
        ],
      },
    ],
    vocab: [
      { term: 'methodological flaw', phonetic: '/ˌmeθ.ə.dəˈlɒdʒ.ɪ.kəl flɔː/', meaning: 'lỗ hổng trong phương pháp nghiên cứu', example: 'The tutor pointed out a methodological flaw in their low-tide sampling.' },
      { term: 'runoff', phonetic: '/ˈrʌn.ɒf/', meaning: 'dòng nước thải chảy tràn ra sông/biển', example: 'Over 70% of microplastic fibres came from synthetic laundry runoff.' },
      { term: 'spectrometer', phonetic: '/spekˈtrɒm.ɪ.tər/', meaning: 'máy quang phổ phân tích vật liệu', example: 'They booked an infrared spectrometer to verify exact polymer types.' },
      { term: 'literature review', phonetic: '/ˈlɪt.rə.tʃər rɪˈvjuː/', meaning: 'phần tổng quan tài liệu nghiên cứu', example: 'Priya volunteered to rewrite the literature review before Friday.' },
    ],
    quickCheck: {
      question: 'Trong hội thoại Section 3 kiểu Anh, khi sinh viên nói "Well, I suppose that works in theory, although...", điều này thường báo hiệu điều gì?',
      options: [
        'Họ đồng ý hoàn toàn và chốt phương án đó ngay',
        'Họ đang từ chối lịch sự hoặc chuẩn bị đưa ra lý do phản bác phương án đó',
        'Họ đã kết thúc bài nói',
        'Họ không hiểu câu hỏi của giảng viên',
      ],
      answerIndex: 1,
      explanation: '"I suppose... in theory, although..." là kiểu từ chối lịch sự rất phổ biến trong tiếng Anh học thuật (British hedging) — phương án nhắc trước đó thường là distractor.',
    },
  },

  '1e500007-0000-0000-0000-000000000012': {
    skill: 'LISTENING',
    bandTarget: 'Band 7.5 – 8.5',
    summary:
      'Làm chủ bài giảng độc thoại dài Section 4 (Câu 31–40, không nghỉ giữa chừng) theo chuẩn Cambridge IELTS 18–19: bám cấu trúc Signposting, dự đoán ngữ pháp chỗ trống và bắt chính xác từ paraphrase học thuật.',
    objectives: [
      'Tận dụng trọn vẹn 45 giây chuẩn bị trước Section 4 để đọc cả 10 câu Note Completion và khoanh tròn tiêu đề phụ (Subheadings).',
      'Không bao giờ bị lạc mạch giữa bài giảng nhờ nghe bắt các cụm Signposting chuyển mục.',
      'Đảm bảo độ chính xác chính tả 100% cho danh từ học thuật số ít/số nhiều và phân biệt chính tả Anh–Mỹ.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Cấu trúc Section 4',
        heading: 'Section 4 không có nghỉ giữa chừng — Nhưng cấu trúc CỰC RÕ',
        bullets: [
          'Khác Section 1–3, băng Section 4 chạy một mạch từ câu 31 đến 40. Tuy nhiên, dàn ý Note Completion chính là bản đồ bài giảng của giáo sư!',
          'Khoanh tròn các tiêu đề in đậm (VD: Ancient Rome → Classical Theatres → Modern Pavements → Soundscape Masking) để biết ngay khi giáo sư sang ý mới.',
          'Luôn đọc song song câu hiện tại VÀ câu ngay kế tiếp để nếu lỡ 1 câu vẫn bắt kịp câu sau lập tức.',
        ],
      },
      {
        startSec: 280,
        tag: 'Paraphrase học thuật',
        heading: 'Nghe Ý NGHĨA thay vì chờ đúng từ trên giấy',
        bullets: [
          'Đề viết: "prohibited carts to reduce ___ pollution" → Audio nói: "restricted iron-rimmed carts to cut daytime **noise** pollution".',
          'Đề viết: "absorb waves generated by vehicle ___" → Audio nói: "rolling vehicle **tyres** dominate highway noise".',
          'Đáp án cần điền trong Section 4 hầu như luôn là từ được giáo sư NHẤN TRỌNG ÂM RÕ RÀNG.',
        ],
      },
      {
        startSec: 560,
        tag: 'Chính tả Anh – Mỹ',
        heading: 'Cả chính tả UK và US đều được IELTS chấp nhận',
        bullets: [
          'Bạn viết "tyres" hay "tires", "colour" hay "color", "centre" hay "center" đều đúng — chỉ cần đừng viết sai chính tả ("tyers" → 0 điểm)!',
          'Kiểm tra kỹ âm cuối -s/-es ở danh từ đếm được số nhiều (không có "a/an" trước chỗ trống mà ngữ nghĩa là chung chung → thường có -s).',
        ],
      },
      {
        startSec: 780,
        tag: 'Thực hành ngay',
        heading: 'Giải bài giảng Section 4: History of Urban Acoustics',
        bullets: [
          'Nghe trọn bài giảng về âm học đô thị từ La Mã cổ đại đến thành phố hiện đại và hoàn thành 4 câu hỏi ngay bên dưới.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Danh sách cụm Signposting "đèn pha" trong Section 4',
        body: 'Khi nghe thấy các cụm sau, hãy lập tức di chuyển mắt xuống tiêu đề phụ tiếp theo trong bài Note Completion:',
        tips: [
          'Chuyển mục: "Turning now to...", "Fast-forwarding to...", "Let’s move on to consider...", "Another key aspect is...".',
          'Nêu ví dụ / giải thích: "A striking case in point is...", "The mechanism behind this is...".',
        ],
      },
    ],
    vocab: [
      { term: 'acoustics', phonetic: '/əˈkuː.stɪks/', meaning: 'âm học, đặc tính truyền âm của không gian', example: 'The ancient theatre at Epidaurus is celebrated for its remarkable acoustics.' },
      { term: 'acoustic masking', phonetic: '/əˈkuː.stɪk ˈmɑː.skɪŋ/', meaning: 'kỹ thuật dùng âm thanh dễ chịu che lấp tiếng ồn', example: 'Water fountains create acoustic masking that softens urban traffic hum.' },
      { term: 'suppress', phonetic: '/səˈpres/', meaning: 'triệt tiêu, kìm hãm bớt', example: 'Stepped limestone rows suppress low-frequency background wind noise.' },
      { term: 'intrusive', phonetic: '/ɪnˈtruː.sɪv/', meaning: 'gây khó chịu, xâm lấn gây phiền', example: 'Smart soundscape planning makes residual road noise far less intrusive.' },
    ],
    quickCheck: {
      question: 'Tại sao bạn nên luôn để mắt theo dõi CẢ câu hiện tại lẫn câu ngay kế tiếp trong Section 4?',
      options: [
        'Vì Section 4 bị đảo thứ tự câu hỏi ngẫu nhiên',
        'Vì băng Section 4 chạy liên tục 10 câu không nghỉ; theo dõi cả câu kế tiếp giúp bạn lập tức bắt lại nhịp nếu lỡ mất 1 từ',
        'Để có thể gõ cùng một đáp án vào cả hai ô',
        'Vì giáo sư luôn đọc câu 40 trước câu 31',
      ],
      answerIndex: 1,
      explanation: 'Theo dõi đồng thời mốc câu kế tiếp là kỹ thuật sống còn chống "hiệu ứng domino" mất 3–4 câu liên tiếp khi nghe độc thoại dài.',
    },
  },

  '1e500007-0000-0000-0000-000000000013': {
    skill: 'LISTENING',
    bandTarget: 'Band 7.5 – 8.5',
    summary:
      'Đột phá khả năng nghe ở tốc độ nhanh và đa giọng (Anh – Úc – Mỹ – New Zealand) qua kỹ thuật BBC 6-Minute English Shadowing: phá giải toàn bộ hiện tượng nối âm, nuốt âm và luyến âm.',
    objectives: [
      'Nhận diện đặc trưng phát âm của 4 giọng chuẩn xuất hiện trong IELTS (British RP, Australian, North American, Scottish/Irish).',
      'Thực hành Shadowing 1.0x → 1.15x trên BBC 6-Minute English để não bắt kịp tốc độ nói tự nhiên của đại học.',
      'Giải mã chính xác hiện tượng Flap T (giọng Mỹ/Úc), Non-rhotic R (giọng Anh/Úc) và Elision.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Đa giọng trong IELTS',
        heading: 'IELTS là kỳ thi quốc tế — Đừng chỉ nghe mỗi giọng Mỹ!',
        bullets: [
          'Giọng Anh–Anh & Úc (Non-rhotic): Không uốn lưỡi âm /r/ cuối âm tiết ("water" → /ˈwɔː.tə/, "park" → /pɑːk/).',
          'Giọng Úc (rất hay gặp ở Section 1 & 2): Nguyên âm /eɪ/ hơi hướng sang /aɪ/ ("today" nghe gần như "to-die", "mate" gần như "might").',
          'Giọng Mỹ/Canada: Âm /t/ giữa 2 nguyên âm đọc nhẹ thành /d/ ("water" → "wader", "better" → "bedder").',
        ],
      },
      {
        startSec: 260,
        tag: 'Kỹ thuật Shadowing',
        heading: 'Luyện Shadowing 15 phút/ngày để "nâng cấp bộ giải mã tai"',
        bullets: [
          'Bước 1: Nghe 1 đoạn 60 giây BBC 6-Minute English và đánh dấu chỗ nối âm/trọng âm trên Transcript.',
          'Bước 2: Bật tốc độ 1.0x và nói đuổi theo đồng thời cùng MC (độ trễ dưới 0.5 giây) — tập trung bắt chước nhịp điệu.',
          'Bước 3: Tắt Transcript, bật 1.15x và nhắc lại — khi quay về tốc độ 1.0x của phòng thi thật, bạn sẽ thấy băng chậm và rõ bất ngờ!',
        ],
      },
      {
        startSec: 540,
        tag: 'Phá bẫy nuốt âm (Elision)',
        heading: 'Những âm thường "biến mất" trong câu nói nhanh',
        bullets: [
          'Âm /t/ và /d/ kẹp giữa 2 phụ âm thường bị lược bỏ: "next week" → /neks wiːk/, "old man" → /əʊl mæn/, "must be" → /mʌs bi/.',
          'Hiểu quy luật này giúp bạn không bị hoang mang khi nghe "neks Friday" mà nhận ra ngay là "next Friday".',
        ],
      },
      {
        startSec: 720,
        tag: 'Tài liệu chính thống',
        heading: 'Mở BBC 6-Minute English luyện ngay hôm nay',
        bullets: [
          'Dùng nút liên kết BBC 6-Minute English trong mục Tài liệu tham khảo bên dưới để chọn 1 tập chủ đề Khoa học/Công nghệ.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Tại sao luyện nghe 1.15x lại cực kỳ hiệu quả ở Band 7.0+?',
        body: 'Trên chính giao diện Listening của IELTS HUST có sẵn nút chỉnh tốc độ 0.85x · 1x · 1.15x · 1.3x. Nghe luyện ở mức 1.15x giúp hệ xử lý ngôn ngữ quen với áp lực cao, giảm căng thẳng khi thi thật.',
        tips: [
          'Khi làm Full Test tính điểm, luôn giữ đúng tốc độ 1.0x để phản ánh đúng năng lực phòng thi.',
        ],
      },
    ],
    vocab: [
      { term: 'non-rhotic', phonetic: '/ˌnɒnˈrəʊ.tɪk/', meaning: 'kiểu phát âm không đọc /r/ ở cuối âm tiết (Anh–Anh, Úc)', example: 'Standard British and Australian accents are predominantly non-rhotic.' },
      { term: 'elision', phonetic: '/ɪˈlɪʒ.ən/', meaning: 'hiện tượng lược bỏ âm trong lời nói nhanh', example: 'Elision frequently drops the final /t/ in phrases like "next month".' },
      { term: 'shadowing', phonetic: '/ˈʃæd.əʊ.ɪŋ/', meaning: 'kỹ thuật nghe và nhại lại đồng thời theo người bản xứ', example: 'Daily shadowing with BBC broadcasts sharpens both listening and speaking rhythm.' },
      { term: 'pitch', phonetic: '/pɪtʃ/', meaning: 'cao độ giọng nói', example: 'A sudden drop in pitch often signals the end of a lecture subtopic.' },
    ],
    quickCheck: {
      question: 'Hiện tượng "Elision" trong phát âm tự nhiên khiến cụm "next week" thường được người bản xứ đọc như thế nào?',
      options: [
        'Đọc tách rời cực mạnh từng chữ "nek-s-tə week"',
        'Lược nhẹ âm /t/ kẹp giữa hai phụ âm thành /neks wiːk/',
        'Đổi "week" thành "weakly"',
        'Bỏ hẳn từ "next"',
      ],
      answerIndex: 1,
      explanation: 'Khi âm /t/ hoặc /d/ đứng kẹp giữa các phụ âm trong luồng nói tự nhiên, người bản xứ thường lược bỏ (elision) để chuyển âm mượt hơn.',
    },
  },

  '1e500007-0000-0000-0000-000000000014': {
    skill: 'LISTENING',
    bandTarget: 'Band 7.5 – 8.5',
    summary:
      'Phương pháp Chép chính tả có chọn lọc (Targeted Dictation) kết hợp quy trình 2 phút vàng rà soát lỗi trên máy tính giúp đẩy điểm Listening chạm ngưỡng 36–40/40 (Band 8.0–9.0).',
    objectives: [
      'Áp dụng "Targeted Dictation" đúng cách: chỉ chép chính tả những đoạn bạn nghe trượt trong bài test thay vì chép tràn lan tốn thời gian.',
      'Nắm chắc Checklist 2 phút cuối phòng thi máy tính (Số nhiều -s, Word Limit, Chính tả tên riêng, Ô bỏ trống).',
      'Sẵn sàng chinh phục Final Exam: Listening 7.5+ Academic Sections 3 & 4.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Targeted Dictation',
        heading: 'Chép chính tả thông minh — Tốn 15 phút, hiệu quả gấp 3',
        bullets: [
          'Sai lầm: Chép chính tả nguyên bài 30 phút (tốn 3 tiếng mà 80% là câu bạn vốn đã nghe ra!).',
          'Đúng cách: Sau khi làm xong đề và soi đáp án, khoanh đúng 4–6 câu làm sai → Tua lại ĐÚNG 15 giây quanh câu sai đó → Nghe chép từng từ rồi mới đối chiếu Transcript.',
          'Phân loại nguyên nhân sai vào 3 cột: (1) Không biết từ vựng, (2) Biết từ nhưng nghe trượt do nối âm, (3) Dính bẫy distractor.',
        ],
      },
      {
        startSec: 260,
        tag: '2 phút vàng thi máy',
        heading: 'Soát 4 lỗi "cướp điểm" trong 120 giây cuối cùng',
        bullets: [
          'Lỗi 1 — Thiếu đuôi -s/-es: Đọc lại cả câu chứa chỗ trống xem danh từ có đi với "many / several / động từ số nhiều" không.',
          'Lỗi 2 — Vượt Word Limit: Đề ghi "ONE WORD ONLY" mà gõ 2 từ → rút gọn ngay!',
          'Lỗi 3 — Lỗi gõ phím (Typos): Sai 1 ký tự như "enviroment", "accomodation", "goverment" đều mất trọn điểm câu đó.',
          'Lỗi 4 — Ô trống chưa điền: Tuyệt đối điền phán đoán hợp lý nhất cho mọi câu còn trống.',
        ],
      },
      {
        startSec: 520,
        tag: 'Top 10 từ hay sai chính tả',
        heading: 'Ghi nhớ để không bao giờ đánh rơi 0.5 Band vì lỗi gõ',
        bullets: [
          'accommodation (2 c, 2 m) · environment (n trước m) · government (n trước m) · committee (2 m, 2 t, 2 e).',
          'questionnaire (2 n) · archaeology · Mediterranean · exhibition · laboratory · Wednesday.',
        ],
      },
      {
        startSec: 700,
        tag: 'Final Listening Exam',
        heading: 'Bước vào bài thi cuối khóa Listening 7.5+',
        bullets: [
          'Hoàn thành ngay bài Final Exam Listening Sections 3 & 4 (Wildlife Acoustic Sensors & Circadian Rhythms) bên dưới.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Thang quy đổi điểm thô IELTS Listening để đặt mục tiêu rõ ràng',
        body: 'Biết rõ mình cần bao nhiêu câu đúng giúp bạn phân bổ sự tập trung hợp lý từ câu 1 đến câu 40.',
        tips: [
          'Band 7.0: 30–31/40 câu · Band 7.5: 32–34/40 câu · Band 8.0: 35–36/40 câu · Band 8.5: 37–38/40 câu.',
          'Mục tiêu tối thiểu: Section 1 & 2 phải đạt ít nhất 18–19/20 câu để tạo đệm an toàn cho Section 3 & 4.',
        ],
      },
    ],
    vocab: [
      { term: 'circadian rhythm', phonetic: '/sɜːˌkeɪ.di.ən ˈrɪð.əm/', meaning: 'nhịp sinh học 24 giờ của cơ thể', example: 'Evening blue light disrupts the human circadian rhythm and delays sleep.' },
      { term: 'melatonin', phonetic: '/ˌmel.əˈtəʊ.nɪn/', meaning: 'hormone điều hòa giấc ngủ', example: 'Warm-amber hospital night lighting avoids suppressing melatonin release.' },
      { term: 'acoustic sensor', phonetic: '/əˈkuː.stɪk ˈsen.sər/', meaning: 'cảm biến thu âm thụ động', example: 'Biologists deployed acoustic sensors to monitor seabirds without disturbing nests.' },
      { term: 'startle', phonetic: '/ˈstɑː.təl/', meaning: 'làm giật mình hoảng sợ', example: 'Loud drone rotors startled nesting birds along the cliff reserve.' },
    ],
    quickCheck: {
      question: 'Từ nào sau đây được viết ĐÚNG CHÍNH TẢ 100% trong IELTS Listening?',
      options: ['accomodation', 'enviroment', 'accommodation', 'goverment'],
      answerIndex: 2,
      explanation: '"accommodation" có 2 chữ c và 2 chữ m; các từ còn lại thiếu ký tự (đúng phải là environment, government).',
    },
  },

  // ================= COURSE 8: Intensive Target 7.5 - 8.5+ (+4) =================
  '1e500008-0000-0000-0000-000000000011': {
    skill: 'LISTENING',
    bandTarget: 'Band 7.5 – 8.5+',
    summary:
      'Tổng hợp giải mã bẫy cấp độ cao nhất từ Cambridge IELTS 19 & IELTS Practice Tests Plus: bẫy đồng nghĩa ẩn, bẫy loại trừ kép trong Section 3–4 và chiến thuật đạt 37+/40 câu.',
    objectives: [
      'Xử lý dứt điểm các bẫy tốc độ cao trong bài giảng kỹ thuật & khoa học (Geothermal, Bioengineering, Urban Policy).',
      'Nhận diện "Double Distractor" khi người nói sửa thông tin tới 2 lần liên tiếp trước khi chốt.',
      'Giữ độ tập trung tuyệt đối suốt 30 phút bằng kỹ thuật Reset nhịp thở ở mỗi khoảng nghỉ 30 giây.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Cấp độ 8.0+ · Listening Plus',
        heading: 'Giải mã bẫy Paraphrase ẩn ở đề Cambridge 19 & IELTS Plus',
        bullets: [
          'Ở Band 8.0+, câu hỏi không chỉ đổi từ đơn lẻ mà đổi CẢ CẤU TRÚC KHÁI NIỆM ("independent of weather" ↔ "continuous 24/7 baseload electricity").',
          'Bẫy "Double Distractor": Người nói nhắc Phương án A → phủ định chuyển sang B → giáo sư góp ý rồi mới chốt C.',
          'Luôn giữ con trỏ chuột sẵn ở câu đó cho đến khi người nói hoàn toàn chuyển sang chủ đề câu kế tiếp.',
        ],
      },
      {
        startSec: 280,
        tag: 'Nghe bài giảng kỹ thuật',
        heading: 'Theo dõi mạch Nguyên lý → Rủi ro → Case Study quốc tế',
        bullets: [
          'Các bài giảng kỹ thuật Section 4 thường theo đúng 4 chặng: (1) Ưu điểm vượt trội, (2) Cơ chế công nghệ cốt lõi, (3) Rủi ro & giải pháp kiểm soát, (4) Quốc gia tiên phong.',
          'Nắm khung này giúp bạn dự đoán chính xác câu hỏi tiếp theo đang hỏi về khía cạnh nào.',
        ],
      },
      {
        startSec: 560,
        tag: 'Bền bỉ 30 phút',
        heading: 'Chống tụt tập trung ở câu 25–35',
        bullets: [
          'Nghiên cứu hành vi học tập cho thấy thí sinh thường sụt giảm độ tập trung mạnh nhất ở phút 18–24 (cuối Section 3, đầu Section 4).',
          'Tận dụng 30 giây đọc trước Section 4 để hít sâu 1 nhịp và gạch rõ 4 tiêu đề phụ bằng mắt.',
        ],
      },
      {
        startSec: 780,
        tag: 'Thực chiến Band 8.0',
        heading: 'Làm bài Intensive Listening Test: Geothermal Grid Engineering',
        bullets: [
          'Bấm chạy ngay bài nghe kỹ thuật năng lượng địa nhiệt bên dưới với mục tiêu đạt 4/4 tuyệt đối.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Lộ trình luyện đề tăng tốc 3 tuần cuối trước ngày thi',
        body: 'Kết hợp 2 đề Cambridge IELTS 18–19 và 1 đề IELTS Practice Tests Plus mỗi tuần, chấm khắt khe từng lỗi chính tả -s/-ed.',
        tips: [
          'Theo dõi chỉ số tập trung (Ascore) từ Camera AI sau mỗi bài để chắc chắn bạn duy trì Focus ≥ 85% trọn phiên thi.',
        ],
      },
    ],
    vocab: [
      { term: 'baseload electricity', phonetic: '/ˈbeɪs.ləʊd ɪˌlekˈtrɪs.ə.ti/', meaning: 'điện nền ổn định liên tục 24/7', example: 'Geothermal plants supply steady baseload electricity regardless of weather.' },
      { term: 'intermittent', phonetic: '/ˌɪn.təˈmɪt.ənt/', meaning: 'gián đoạn, không liên tục (gió, mặt trời)', example: 'Battery storage helps smooth out intermittent solar and wind output.' },
      { term: 'micro-seismicity', phonetic: '/ˌmaɪ.krəʊ.saɪzˈmɪs.ə.ti/', meaning: 'vi địa chấn (rung chấn rất nhỏ)', example: 'Engineers monitor induced micro-seismicity using real-time pressure valves.' },
      { term: 'impermeable', phonetic: '/ɪmˈpɜː.mi.ə.bəl/', meaning: 'không thấm nước (đá granite sâu)', example: 'Enhanced geothermal loops pump fluid through deep fractured granite.' },
    ],
    quickCheck: {
      question: 'Trong đề thi Listening Band 8.0+, nguyên nhân hàng đầu khiến thí sinh giỏi từ vựng vẫn mất điểm ở câu 25–35 là gì?',
      options: [
        'Không biết bảng chữ cái tiếng Anh',
        'Rời mắt quá sớm khi nghe phương án đầu tiên mà bỏ lỡ cú tự sửa (Double Distractor) hoặc tụt tập trung ở đoạn chuyển Section 3 → 4',
        'Đề thi không theo thứ tự',
        'Thời gian nghe kéo dài 2 tiếng',
      ],
      answerIndex: 1,
      explanation: 'Giữ kỷ luật nghe trọn luận điểm trước khi chốt đáp án và duy trì tập trung xuyên suốt đoạn chuyển Section 3–4 là chìa khóa chạm Band 8.0–8.5.',
    },
  },

  '1e500008-0000-0000-0000-000000000012': {
    skill: 'READING',
    bandTarget: 'Band 8.0 – 8.5+',
    summary:
      'Chiến thuật đạt 37+/40 câu Academic Reading qua việc đối chiếu Official IELTS Practice Materials (1 & 2): giải quyết triệt để Passage 3 suy luận và kiểm soát sai số dưới 3 câu toàn bài.',
    objectives: [
      'Đạt độ chính xác 95%+ ở Passage 1 & 2 trong tối đa 33 phút, dành trọn 27 phút đào sâu Passage 3.',
      'Phân biệt chính xác mục đích tác giả (Author’s Purpose) và lập luận hàm ẩn trong câu hỏi Multiple Choice Passage 3.',
      'Áp dụng quy trình đối chiếu chứng cứ bắt buộc (Evidence Verification) trước khi chốt các câu phân vân.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Chuẩn Band 8.5 Reading',
        heading: 'Từ 33/40 (7.5) lên 37+/40 (8.5) khác nhau ở đâu?',
        bullets: [
          'Sự chênh lệch 4 câu này gần như nằm hoàn toàn ở: (1) 2 câu YNNG tinh vi, (2) 1 câu Matching Headings bẫy chi tiết phụ, và (3) 1 câu MCQ hỏi mục đích ví dụ.',
          'Muốn vượt mốc 37/40, bạn phải tuyệt đối chấm dứt kiểu chọn đáp án "theo cảm giác nghe có vẻ đúng" — MỌI đáp án đều phải chỉ ra được đúng 1–2 câu chứng cứ trong bài!',
        ],
      },
      {
        startSec: 280,
        tag: 'Câu hỏi Author Purpose',
        heading: 'Tại sao tác giả lại nhắc tới ví dụ X trong đoạn 4?',
        bullets: [
          'Đáp án KHÔNG BAO GIỜ nằm ở chính chi tiết của ví dụ X — mà nằm ở CÂU LUẬN ĐIỂM đứng ngay TRƯỚC (hoặc ngay SAU) ví dụ đó!',
          'Ví dụ: Tác giả nêu vụ tàu Hokulea năm 1976 → Mục đích: "to disprove the accidental drift hypothesis" chứ không phải để quảng bá du lịch Hawaii.',
        ],
      },
      {
        startSec: 560,
        tag: 'Bẫy Matching Headings 8.0',
        heading: 'Tránh bẫy "Tiêu đề chỉ nói về 1 ví dụ nhỏ trong đoạn"',
        bullets: [
          'Đọc cả câu đầu, câu chuyển ý (however/yet) và câu cuối đoạn để nắm đúng ý BAO TRÙM toàn đoạn.',
          'Nếu 1 đoạn văn dành 2 câu đầu nêu quan điểm cũ rồi 5 câu sau phản bác bằng nghiên cứu mới → Heading đúng phải nhấn vào phần phản bác/nghiên cứu mới!',
        ],
      },
      {
        startSec: 780,
        tag: 'Kiểm chứng Final Exam',
        heading: 'Chinh phục bài Final Exam Intensive Reading 7.5+',
        bullets: [
          'Hoàn thành bài Final Exam Cognitive Offloading và kiểm tra tốc độ định vị chứng cứ của bạn.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Phân tích lỗi sâu (Error Log) chuẩn người đạt 8.5–9.0 Reading',
        body: 'Làm 5 đề mà phân tích cặn kẽ từng câu sai luôn hiệu quả hơn làm vội 20 đề rồi chỉ đếm điểm.',
        tips: [
          'Với mỗi câu sai, ghi đúng 1 dòng: "Tôi đã chọn X vì bẫy gì? Câu chứng cứ thật nằm ở dòng nào và dùng cụm paraphrase nào?"',
        ],
      },
    ],
    vocab: [
      { term: 'cognitive offloading', phonetic: '/ˈkɒɡ.nə.tɪv ˌɒfˈləʊ.dɪŋ/', meaning: 'giảm tải nhận thức bằng công cụ ngoài', example: 'Calendars and search engines facilitate everyday cognitive offloading.' },
      { term: 'working memory', phonetic: '/ˌwɜː.kɪŋ ˈmem.ər.i/', meaning: 'trí nhớ làm việc ngắn hạn', example: 'Offloading routine facts frees working memory for creative synthesis.' },
      { term: 'synthesis', phonetic: '/ˈsɪn.θə.sɪs/', meaning: 'sự tổng hợp kiến thức bậc cao', example: 'Higher-order synthesis requires connecting insights across multiple disciplines.' },
      { term: 'equate with', phonetic: '/ɪˈkweɪt wɪð/', meaning: 'đánh đồng hai khái niệm với nhau', example: 'Neuroscientists caution against equating digital tool use with declining intelligence.' },
    ],
    quickCheck: {
      question: 'Khi câu hỏi Multiple Choice Passage 3 hỏi "Why does the writer mention [Example X] in paragraph 4?", bạn nên tìm câu trả lời ở đâu?',
      options: [
        'Chỉ đọc các con số bên trong chính ví dụ X',
        'Đọc câu luận điểm bao trùm đứng ngay trước hoặc ngay sau ví dụ X để hiểu vai trò minh họa của nó',
        'Đọc tiêu đề bài đọc ở trang đầu',
        'Chọn phương án có chứa nhiều từ giống y hệt ví dụ X nhất',
      ],
      answerIndex: 1,
      explanation: 'Ví dụ luôn phục vụ cho một luận điểm lớn hơn ngay liền kề; nắm luận điểm đó giúp bạn nhìn xuyên qua mọi phương án nhiễu mô tả bề mặt.',
    },
  },

  '1e500008-0000-0000-0000-000000000013': {
    skill: 'WRITING',
    bandTarget: 'Band 7.5 – 8.5',
    summary:
      'Tinh chỉnh văn phong Writing Task 1 & Task 2 lên mốc Band 8.0+: làm chủ nghệ thuật Hedging (rào đón học thuật), tính mạch lạc không lộ liễu (Invisible Cohesion) và độ chính xác sắc lẹm trong so sánh số liệu phức tạp.',
    objectives: [
      'Viết bài phân tích bảng số liệu đa biến (VD: Cường độ phát thải CO2 vs Tỷ trọng sản lượng vận tải) với so sánh tỉ lệ tinh tế.',
      'Áp dụng Hedging chuẩn học thuật tránh khẳng định cực đoan trong Task 2.',
      'Đạt Invisible Cohesion: liên kết đoạn bằng mạch logic và danh từ tóm tắt (Shell Nouns) thay vì từ nối sáo rỗng.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Task 1 Band 8.0+',
        heading: 'So sánh tương quan hai chiều (Intensity vs Share) thay vì đọc số',
        bullets: [
          'Ở đề bảng vận tải hàng hóa (Freight Emissions), thí sinh 6.5 chỉ chép lại từng hàng số liệu.',
          'Thí sinh 8.0 chỉ ra nghịch lý cốt lõi ngay Overview: Vận tải biển gánh gần 3/4 khối lượng toàn cầu với cường độ phát thải thấp nhất, trong khi hàng không chỉ chiếm 1% thị phần nhưng phát thải gấp gần 50 lần mỗi tấn-km!',
          'Dùng cụm so sánh tinh tế: "accounted for nearly three-quarters of...", "a staggering forty-seven-fold disparity", "across all four modes, emission intensity fell noticeably".',
        ],
      },
      {
        startSec: 280,
        tag: 'Invisible Cohesion',
        heading: 'Dùng Shell Nouns thay thế liên từ đầu câu nặng nề',
        bullets: [
          'Thay vì viết: "Moreover, public transport requires huge subsidies. Therefore, taxes may rise."',
          'Viết chuẩn Band 8.0: "This fiscal burden would inevitably compel municipalities either to raise local taxes or to divert funds from healthcare."',
          'Bộ Shell Nouns đắt giá: this disparity, such a trade-off, this fiscal burden, the resulting shift, this structural bottleneck.',
        ],
      },
      {
        startSec: 540,
        tag: 'Hedging & Precision',
        heading: 'Ngôn ngữ sắc bén nhưng thận trọng đúng chuẩn học giả',
        bullets: [
          'Động từ rào đón: tend to, appear to, is likely to, may inadvertently trigger.',
          'Trạng từ chuẩn xác: predominantly, disproportionately, marginally, arguably.',
          'Câu nhượng bộ phản biện (Concession + Refutation) ngay trong thân bài giúp điểm Task Response bứt phá lên 8.0.',
        ],
      },
      {
        startSec: 720,
        tag: 'Thực hành ngay',
        heading: 'Viết bài Intensive Task 1: Global Freight Emissions by Mode',
        bullets: [
          'Áp dụng ngay kỹ thuật tương phản hiệu suất vs thị phần vào bài luyện tập đính kèm bên dưới.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Kiểm tra lại sự khác biệt giữa Band 7.0 và Band 8.0 Writing',
        body: 'Band 8.0 không cần dài 400 từ — 280–310 từ (Task 2) và 175–200 từ (Task 1) với từng câu chặt chẽ, sắc nét và gần như không có lỗi ngữ pháp là chuẩn mực hoàn hảo.',
        tips: [
          'Sử dụng đa dạng mệnh đề phân từ (Present/Past Participle Clauses) để nén câu gọn và sang hơn.',
        ],
      },
    ],
    vocab: [
      { term: 'disparity', phonetic: '/dɪˈspær.ə.ti/', meaning: 'sự chênh lệch rõ rệt', example: 'There is a stark disparity in carbon intensity between maritime and air freight.' },
      { term: 'disproportionately', phonetic: '/ˌdɪs.prəˈpɔː.ʃən.ət.li/', meaning: 'một cách không cân xứng', example: 'Air cargo contributes disproportionately to freight emissions relative to its 1% share.' },
      { term: 'trade-off', phonetic: '/ˈtreɪd.ɒf/', meaning: 'sự đánh đổi giữa hai mục tiêu', example: 'Zero-fare transit policies involve a delicate fiscal trade-off for city budgets.' },
      { term: 'inadvertently', phonetic: '/ˌɪn.ədˈvɜː.tənt.li/', meaning: 'vô tình gây ra (hệ quả ngoài ý muốn)', example: 'Poorly funded fare cuts may inadvertently degrade maintenance quality.' },
    ],
    quickCheck: {
      question: 'Kỹ thuật "Shell Nouns" (như "this fiscal burden", "such a trade-off") nâng cấp tiêu chí nào rõ rệt nhất trong Writing Band 8.0?',
      options: [
        'Tăng số lượng dấu chấm than',
        'Coherence & Cohesion — tạo liên kết mượt mà tự nhiên (Invisible Cohesion) kết nối ý giữa các câu',
        'Giúp bài viết dài thêm 200 từ không cần ý mới',
        'Thay thế hoàn toàn việc viết câu Overview',
      ],
      answerIndex: 1,
      explanation: 'Shell Nouns tóm gọn ý của câu trước thành một cụm danh từ sắc bén làm chủ ngữ cho câu sau — đặc trưng tiêu biểu của bài viết Band 8.0–9.0.',
    },
  },

  '1e500008-0000-0000-0000-000000000014': {
    skill: 'SPEAKING',
    bandTarget: 'Band 7.5 – 8.5+',
    summary:
      'Mô phỏng áp lực phòng thi Speaking thực chiến chuẩn Band 8.0+: làm chủ chiến thuật gỡ bí câu hỏi trừu tượng hóc búa Part 3, kiểm soát tâm lý và phối hợp nhịp nhàng 4 tiêu chí.',
    objectives: [
      'Gỡ bí tức thì mọi câu hỏi trừu tượng về chính sách công, biến đổi khí hậu và đô thị tương lai trong 2 giây.',
      'Duy trì sự trôi chảy tự nhiên (Effortless Fluency) kể cả khi đang suy nghĩ ý tưởng phức tạp.',
      'Hoàn thành bài Intensive Speaking Full Mock: Climate Policy & Future Cities với phản hồi AI chi tiết.',
    ],
    slides: [
      {
        startSec: 0,
        tag: 'Gỡ bí Part 3 Band 8.0+',
        heading: 'Công thức "Cân bằng 2 chiều + Điều kiện thực thi"',
        bullets: [
          'Với các câu hỏi chính sách ("Should governments impose congestion charges?"): Đừng chỉ trả lời Có/Không một chiều.',
          'Bước 1 — Lập trường có điều kiện: "In principle, congestion charges are an effective lever, **provided that** revenues are ring-fenced for reliable public transit."',
          'Bước 2 — Phản biện công bằng xã hội: "Without affordable metro alternatives, however, such levies unfairly penalize lower-income commuters."',
        ],
        example: {
          label: 'Mở rộng Band 8.5 (Coastal Megacities)',
          text: '"Looking thirty years ahead, climate adaptation will likely shift coastal architecture from fighting water to living with it — think sponge-city parks, elevated transit corridors, and heat-reflective facades."',
          highlight: 'Dùng cấu trúc liệt kê nhịp 3 (Rule of Three) tạo âm hưởng cực kỳ thuyết phục và chuyên nghiệp!',
        },
      },
      {
        startSec: 280,
        tag: 'Quản trị nhịp điệu phòng thi',
        heading: '5 dấu hiệu của thí sinh đạt Band 8.0+ trước mặt giám khảo',
        bullets: [
          'Nghe tự nhiên như một cuộc trò chuyện trí tuệ — KHÔNG có cảm giác đang trả bài kiểm tra.',
          'Biết tự phát triển ý mà không đợi giám khảo phải gặng hỏi "Why?" nhiều lần.',
          'Dùng từ vựng chính xác (precision) kết hợp vài cụm thành ngữ hoàn toàn đúng ngữ cảnh.',
          'Phát âm rõ ràng từ đầu đến phút thứ 14, không bị hụt hơi hay vấp ở cuối bài.',
        ],
      },
      {
        startSec: 540,
        tag: 'Phòng thi Speaking ảo',
        heading: 'Khai thác tối đa AI Whisper & Feedback 4 tiêu chí',
        bullets: [
          'Thu âm bài nói 1–2 phút, đọc kỹ transcript nhận diện giọng nói để soi các từ phát âm chưa rõ khiến AI nghe nhầm.',
          'Luyện nói lại lần 2 ngay lập tức sau khi sửa 2–3 điểm yếu để thấy rõ Band điểm tăng lên.',
        ],
      },
      {
        startSec: 740,
        tag: 'Thực chiến Mock Test',
        heading: 'Bấm vào bài Intensive Speaking Full Mock ngay bên dưới',
        bullets: [
          'Kết hợp Camera AI giám sát thần thái + micro thu âm trả lời 2 câu hỏi Climate Policy & Future Cities.',
        ],
      },
    ],
    studySections: [
      {
        heading: '1. Bí quyết giữ bình tĩnh khi giám khảo ngắt lời',
        body: 'Trong phòng thi IELTS thật, giám khảo thường xuyên ngắt lời khi hết thời gian 2 phút Part 2 hoặc muốn chuyển sang câu hỏi khó hơn ở Part 3. Đó là dấu hiệu TỐT (bạn nói trôi chảy và đủ ý), tuyệt đối không phải bạn nói sai!',
        tips: [
          'Luôn mỉm cười, gật đầu nhẹ và lập tức chuyển sang lắng nghe câu hỏi kế tiếp.',
        ],
      },
    ],
    vocab: [
      { term: 'congestion charge', phonetic: '/kənˈdʒes.tʃən tʃɑːdʒ/', meaning: 'phí chống ùn tắc vào khu vực trung tâm', example: 'London’s congestion charge generated funds to modernize its bus fleet.' },
      { term: 'ring-fence', phonetic: '/ˈrɪŋ.fens/', meaning: 'dành riêng ngân sách cho một mục tiêu cố định', example: 'Road levies work best when revenues are strictly ring-fenced for clean rail.' },
      { term: 'sponge city', phonetic: '/spʌndʒ ˈsɪt.i/', meaning: 'đô thị bọt biển (thấm giữ nước chống ngập)', example: 'Coastal megacities are adopting sponge-city wetlands to absorb extreme rainfall.' },
      { term: 'urban resilience', phonetic: '/ˈɜː.bən rɪˈzɪl.jəns/', meaning: 'sức chống chịu và thích ứng của đô thị', example: 'Green corridors strengthen urban resilience against intensifying heatwaves.' },
    ],
    quickCheck: {
      question: 'Trong phòng thi IELTS Speaking thật, nếu giám khảo ngắt lời bạn ở phút thứ 2 của Part 2, bạn nên phản ứng ra sao?',
      options: [
        'Hoảng loạn vì nghĩ mình vừa nói sai ngữ pháp nặng',
        'Cố nói chèn thêm 30 giây nữa bất chấp giám khảo ra hiệu',
        'Giữ bình tĩnh và mỉm cười — đó chỉ là quy trình quản lý thời gian chuẩn và cho thấy bạn nói đủ dài',
        'Im lặng không trả lời các câu hỏi Part 3 sau đó',
      ],
      answerIndex: 2,
      explanation: 'Giám khảo bắt buộc ngắt đúng mốc 2 phút để đảm bảo công bằng thời lượng cho mọi thí sinh; bị ngắt đúng giờ chứng tỏ bạn kiểm soát tốt độ trôi chảy.',
    },
  },
}
