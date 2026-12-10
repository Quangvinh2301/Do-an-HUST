import { estimateBand, roundToHalfBand } from '@/lib/band'
import type {
  AdminUserItem,
  Answers,
  Course,
  CourseDetail,
  CreateCoursePayload,
  CreateExercisePayload,
  CreateLessonPayload,
  CreateSectionPayload,
  ExercisePractice,
  ExerciseSummary,
  FinalExamStatus,
  LessonDetail,
  LessonProgress,
  LessonProgressStatus,
  MyCourse,
  QuestionGroup,
  Role,
  SubmissionDetail,
  SubmissionSummary,
  User,
} from '@/lib/types'
import { countWords } from '@/lib/utils'

interface StoredDb {
  users: AdminUserItem[]
  courses: Course[]
  details: Record<string, CourseDetail>
  exercises: Record<string, ExercisePractice>
  exerciseSummaries: ExerciseSummary[]
  submissions: SubmissionDetail[]
  finalPassed: Record<string, boolean>
}

const STORAGE_KEY = 'ielts-hust-mock-db-v1'

export const DEMO_ACCOUNTS: Record<
  Role,
  { email: string; password: string; user: User }
> = {
  STUDENT: {
    email: 'student@hust.edu.vn',
    password: '123456',
    user: {
      id: 'u-student-1',
      email: 'student@hust.edu.vn',
      username: 'student_hust',
      fullName: 'Nguyễn Minh Quân',
      role: 'STUDENT',
      targetBand: 7.5,
      currentLevel: 'INTERMEDIATE',
      phone: '0912 345 678',
      bio: 'Sinh viên năm 3 ĐHBK Hà Nội — Mục tiêu IELTS 7.5 trong học kỳ này.',
      qualification: '',
      coverAdded: true,
    },
  },
  TEACHER: {
    email: 'teacher@hust.edu.vn',
    password: '123456',
    user: {
      id: 'u-teacher-1',
      email: 'teacher@hust.edu.vn',
      username: 'teacher_hust',
      fullName: 'TS. Trần Thị Lan',
      role: 'TEACHER',
      targetBand: 8.5,
      bio: 'Giảng viên IELTS Academic — Chuyên sâu Writing & Speaking.',
      qualification: 'IELTS 8.5 · TESOL',
      coverAdded: true,
    },
  },
  ADMIN: {
    email: 'admin@hust.edu.vn',
    password: '123456',
    user: {
      id: 'u-admin-1',
      email: 'admin@hust.edu.vn',
      username: 'admin_hust',
      fullName: 'Quản trị viên HUST',
      role: 'ADMIN',
      coverAdded: true,
    },
  },
}

function buildInitialDb(): StoredDb {
  const now = new Date().toISOString()
  const dayAgo = new Date(Date.now() - 86400_000).toISOString()
  const twoDaysAgo = new Date(Date.now() - 2 * 86400_000).toISOString()

  const courses: Course[] = [
    {
      id: 'course-1',
      teacherId: 'u-teacher-1',
      teacherName: 'TS. Trần Thị Lan',
      title: 'IELTS Intensive 6.5 – 7.5 Toàn Diện',
      description:
        'Lộ trình luyện thi 4 kỹ năng chuyên sâu theo từng giai đoạn, kết hợp bài giảng chiến lược và phòng thi chuẩn máy tính có AI chấm điểm.',
      difficultyLevel: 'INTERMEDIATE',
      estimatedDuration: 42,
      passThreshold: 6.5,
      active: true,
      publishedAt: twoDaysAgo,
      createdAt: twoDaysAgo,
    },
    {
      id: 'course-2',
      teacherId: 'u-teacher-1',
      teacherName: 'TS. Trần Thị Lan',
      title: 'IELTS Foundation 5.0 – 6.0 (Nền tảng Học thuật)',
      description:
        'Xây dựng nền tảng ngữ âm Listening, kỹ năng đọc hiểu Skimming/Scanning và cấu trúc bài viết Task 2 mạch lạc.',
      difficultyLevel: 'BEGINNER',
      estimatedDuration: 30,
      passThreshold: 5.5,
      active: true,
      publishedAt: twoDaysAgo,
      createdAt: twoDaysAgo,
    },
    {
      id: 'course-3',
      teacherId: 'u-teacher-1',
      teacherName: 'TS. Trần Thị Lan',
      title: 'IELTS Writing & Speaking AI Masterclass',
      description:
        'Luyện chuyên sâu 2 kỹ năng sản sinh với phản hồi AI theo 4 tiêu chí chấm thi IELTS chính thức và sửa lỗi trực tiếp theo ngữ cảnh.',
      difficultyLevel: 'ADVANCED',
      estimatedDuration: 24,
      passThreshold: 7.0,
      active: true,
      publishedAt: dayAgo,
      createdAt: dayAgo,
    },
  ]

  const details: Record<string, CourseDetail> = {
    'course-1': {
      id: 'course-1',
      teacherId: 'u-teacher-1',
      teacherName: 'TS. Trần Thị Lan',
      title: courses[0].title,
      description: courses[0].description,
      difficultyLevel: 'INTERMEDIATE',
      estimatedDuration: 42,
      passThreshold: 6.5,
      active: true,
      publishedAt: courses[0].publishedAt,
      enrolled: true,
      enrollment: {
        id: 'enroll-1',
        progressPercentage: 50,
        finalExamScore: null,
        passed: null,
        enrollmentDate: twoDaysAgo,
        completionDate: null,
      },
      sections: [
        {
          id: 'sec-1-1',
          skillType: 'LISTENING',
          title: 'Chiến lược Nghe & Đọc hiểu cốt lõi',
          description: 'Làm chủ kỹ năng Note Completion, True/False/Not Given và viết mở bài Task 2.',
          ordering: 1,
          lessons: [
            {
              id: 'les-1-1',
              title: 'Listening Section 1 & 2: Dự đoán từ khóa và bẫy số liệu',
              lessonType: 'VIDEO',
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
              videoDuration: 920,
              documentUrl: null,
              ordering: 1,
              progressStatus: 'COMPLETED',
            },
            {
              id: 'les-1-2',
              title: 'Reading Academic: True / False / Not Given không mất điểm oan',
              lessonType: 'DOCUMENT',
              videoUrl: null,
              videoDuration: null,
              documentUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              ordering: 2,
              progressStatus: 'COMPLETED',
            },
          ],
        },
        {
          id: 'sec-1-2',
          skillType: 'WRITING',
          title: 'Tăng tốc Writing Task 2 & Speaking Part 2',
          description: 'Phát triển lập luận phản biện, từ vựng học thuật và phản xạ nói trôi chảy.',
          ordering: 2,
          lessons: [
            {
              id: 'les-1-3',
              title: 'Writing Task 2: Cấu trúc đoạn văn PEEL đạt Band 7.0+',
              lessonType: 'MIXED',
              videoUrl: null,
              videoDuration: 780,
              documentUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              ordering: 1,
              progressStatus: 'IN_PROGRESS',
            },
            {
              id: 'les-1-4',
              title: 'Speaking Part 2: Kể chuyện tự nhiên với Cue Card 2 phút',
              lessonType: 'DOCUMENT',
              videoUrl: null,
              videoDuration: null,
              documentUrl: null,
              ordering: 2,
              progressStatus: 'NOT_STARTED',
            },
          ],
        },
      ],
    },
    'course-2': {
      id: 'course-2',
      teacherId: 'u-teacher-1',
      teacherName: 'TS. Trần Thị Lan',
      title: courses[1].title,
      description: courses[1].description,
      difficultyLevel: 'BEGINNER',
      estimatedDuration: 30,
      passThreshold: 5.5,
      active: true,
      publishedAt: courses[1].publishedAt,
      enrolled: true,
      enrollment: {
        id: 'enroll-2',
        progressPercentage: 100,
        finalExamScore: 6.5,
        passed: true,
        enrollmentDate: twoDaysAgo,
        completionDate: dayAgo,
      },
      sections: [
        {
          id: 'sec-2-1',
          skillType: 'READING',
          title: 'Nền tảng Đọc & Từ vựng học thuật',
          description: 'Kỹ thuật đọc lướt nắm ý chính và xử lý câu hỏi điền từ.',
          ordering: 1,
          lessons: [
            {
              id: 'les-2-1',
              title: 'Skimming & Scanning trong bài đọc 900 từ',
              lessonType: 'DOCUMENT',
              videoUrl: null,
              videoDuration: null,
              documentUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
              ordering: 1,
              progressStatus: 'COMPLETED',
            },
          ],
        },
      ],
    },
    'course-3': {
      id: 'course-3',
      teacherId: 'u-teacher-1',
      teacherName: 'TS. Trần Thị Lan',
      title: courses[2].title,
      description: courses[2].description,
      difficultyLevel: 'ADVANCED',
      estimatedDuration: 24,
      passThreshold: 7.0,
      active: true,
      publishedAt: courses[2].publishedAt,
      enrolled: false,
      enrollment: null,
      sections: [
        {
          id: 'sec-3-1',
          skillType: 'WRITING',
          title: 'Lập luận nâng cao & Từ vựng Band 8.0',
          description: 'Chinh phục các dạng đề Discuss Both Views và Two-part Question.',
          ordering: 1,
          lessons: [
            {
              id: 'les-3-1',
              title: 'Paraphrasing & Collocations học thuật cho Task 2',
              lessonType: 'DOCUMENT',
              videoUrl: null,
              videoDuration: null,
              documentUrl: null,
              ordering: 1,
              progressStatus: 'NOT_STARTED',
            },
          ],
        },
      ],
    },
  }

  const exercises: Record<string, ExercisePractice> = {
    'ex-listening-1': {
      id: 'ex-listening-1',
      courseId: 'course-1',
      sectionId: 'sec-1-1',
      lessonId: 'les-1-1',
      title: 'Listening Test 1 — University Library Orientation',
      instruction:
        'Nghe đoạn hội thoại giữa thủ thư và tân sinh viên về quy định mượn sách và khu vực tự học, sau đó trả lời các câu hỏi từ 1 đến 4.',
      exerciseType: 'PRACTICE',
      skillType: 'LISTENING',
      audioUrl: null,
      timeLimit: 900,
      maxAttempts: 5,
      passingScore: 60,
      content: {
        kind: 'LISTENING',
        title: 'University Central Library Orientation',
        transcript: [
          {
            speaker: 'Librarian',
            timestamp: '00:00',
            text: 'Good morning! Welcome to the Central Library orientation. How can I help you today?',
          },
          {
            speaker: 'Student',
            timestamp: '00:08',
            text: 'Hi! I am a first-year engineering student and I would like to activate my library borrowing card.',
          },
          {
            speaker: 'Librarian',
            timestamp: '00:17',
            text: 'Certainly. Undergraduate students can borrow up to 12 books at a time for a standard period of 21 days. However, high-demand textbooks from the Red Spot collection can only be borrowed overnight.',
          },
          {
            speaker: 'Student',
            timestamp: '00:34',
            text: 'Got it. Where is the quiet study zone located? I heard the ground floor is quite noisy.',
          },
          {
            speaker: 'Librarian',
            timestamp: '00:43',
            text: 'Yes, the ground floor is for group collaboration. For silent individual study, please go to Level 3, and the multimedia lab with 40 workstations is on Level 2.',
          },
          {
            speaker: 'Student',
            timestamp: '00:58',
            text: 'Do I need to book a study pod in advance?',
          },
          {
            speaker: 'Librarian',
            timestamp: '01:03',
            text: 'Yes, group pods must be reserved via the student portal at least 24 hours ahead. The library stays open until 11 PM on weekdays.',
          },
        ],
      },
      questionGroups: [
        {
          id: 'qg-l1-1',
          groupTitle: 'Questions 1–2',
          groupInstruction: 'Chọn đáp án đúng nhất A, B hoặc C dựa trên nội dung đoạn nghe.',
          passageReference: 'Section 1',
          imageUrl: null,
          questionType: 'MULTIPLE_CHOICE',
          ordering: 1,
          questionRange: 'Câu 1–2',
          questions: [
            {
              id: 'q-l1-1',
              number: 1,
              questionText: 'Sinh viên đại học được phép mượn tối đa bao nhiêu cuốn sách cùng lúc?',
              questionType: 'MULTIPLE_CHOICE',
              imageUrl: null,
              audioUrl: null,
              points: 1,
              ordering: 1,
              explanation: 'Thủ thư nói rõ: "Undergraduate students can borrow up to 12 books at a time".',
              options: [
                { id: 'o-l1-1a', optionText: '8 books', ordering: 1, correct: false },
                { id: 'o-l1-1b', optionText: '12 books', ordering: 2, correct: true },
                { id: 'o-l1-1c', optionText: '21 books', ordering: 3, correct: false },
              ],
            },
            {
              id: 'q-l1-2',
              number: 2,
              questionText: 'Khu vực tự học yên tĩnh tuyệt đối (silent study) nằm ở tầng nào?',
              questionType: 'MULTIPLE_CHOICE',
              imageUrl: null,
              audioUrl: null,
              points: 1,
              ordering: 2,
              explanation: 'Trong đoạn thoại: "For silent individual study, please go to Level 3".',
              options: [
                { id: 'o-l1-2a', optionText: 'Ground floor', ordering: 1, correct: false },
                { id: 'o-l1-2b', optionText: 'Level 2', ordering: 2, correct: false },
                { id: 'o-l1-2c', optionText: 'Level 3', ordering: 3, correct: true },
              ],
            },
          ],
        },
        {
          id: 'qg-l1-2',
          groupTitle: 'Questions 3–4',
          groupInstruction: 'Điền MỘT TỪ HOẶC MỘT SỐ vào chỗ trống.',
          passageReference: 'Section 1',
          imageUrl: null,
          questionType: 'FILL_IN_BLANK',
          ordering: 2,
          questionRange: 'Câu 3–4',
          questions: [
            {
              id: 'q-l1-3',
              number: 3,
              questionText: 'Sách thuộc bộ sưu tập Red Spot chỉ được mượn _____.',
              questionType: 'FILL_IN_BLANK',
              imageUrl: null,
              audioUrl: null,
              points: 1,
              ordering: 3,
              explanation: 'Đáp án là "overnight" (chỉ được mượn qua đêm).',
              options: [{ id: 'o-l1-3', optionText: 'overnight', ordering: 1, correct: true }],
            },
            {
              id: 'q-l1-4',
              number: 4,
              questionText: 'Phòng học nhóm cần được đặt trước tối thiểu _____ giờ qua cổng sinh viên.',
              questionType: 'FILL_IN_BLANK',
              imageUrl: null,
              audioUrl: null,
              points: 1,
              ordering: 4,
              explanation: 'Đáp án là "24" ("at least 24 hours ahead").',
              options: [{ id: 'o-l1-4', optionText: '24', ordering: 1, correct: true }],
            },
          ],
        },
      ],
    },
    'ex-reading-1': {
      id: 'ex-reading-1',
      courseId: 'course-1',
      sectionId: 'sec-1-1',
      lessonId: 'les-1-2',
      title: 'Reading Test 1 — Urban Microforests & Climate Resilience',
      instruction:
        'Đọc kỹ bài đọc học thuật bên trái và hoàn thành các câu hỏi True / False / Not Given và Điền từ.',
      exerciseType: 'PRACTICE',
      skillType: 'READING',
      audioUrl: null,
      timeLimit: 1200,
      maxAttempts: 5,
      passingScore: 60,
      content: {
        kind: 'READING',
        title: 'The Rise of Urban Microforests',
        source: 'Adapted from Environmental Urbanism Journal',
        paragraphs: [
          'As metropolitan areas continue to expand, concrete surfaces increasingly trap solar radiation, creating what climatologists term the urban heat island effect. In response, city planners across Asia and Europe have begun adopting the Miyawaki method—a technique pioneered by Japanese botanist Akira Miyawaki in the 1970s—to cultivate dense, self-sustaining "microforests" on plots no larger than a tennis court.',
          'Unlike conventional park landscaping, which relies on a small number of ornamental species spaced far apart, the Miyawaki approach packs up to thirty native tree and shrub varieties into a single square meter. Because the young saplings must compete intensely for sunlight from the outset, they grow up to ten times faster than trees in standard monoculture plantations and develop richer soil microbiomes within just three years.',
          'Empirical measurements conducted in Rotterdam and Bengaluru revealed that neighborhoods adjacent to mature microforests recorded afternoon air temperatures up to 2.4 degrees Celsius lower than comparable paved blocks. Furthermore, the multi-layered canopy intercepts heavy monsoon rainfall, reducing localized flash flooding by slowing stormwater runoff into municipal drains.',
          'Critics, however, caution that microforests are not a universal remedy. Establishing them requires thorough soil preparation, organic compost enrichment, and careful selection of indigenous seeds, driving initial planting costs higher than laying simple turf grass. Nevertheless, because these miniature ecosystems become largely maintenance-free after their third year, municipal audits suggest their ten-year lifecycle cost is substantially lower than manicured lawns.',
        ],
      },
      questionGroups: [
        {
          id: 'qg-r1-1',
          groupTitle: 'Questions 1–3',
          groupInstruction:
            'Xác định các nhận định sau là TRUE (đúng với bài đọc), FALSE (trái với bài đọc) hay NOT GIVEN (không có thông tin).',
          passageReference: 'Đoạn 1–3',
          imageUrl: null,
          questionType: 'TRUE_FALSE_NOT_GIVEN',
          ordering: 1,
          questionRange: 'Câu 1–3',
          questions: [
            {
              id: 'q-r1-1',
              number: 1,
              questionText:
                'Phương pháp trồng rừng nhỏ Miyawaki yêu cầu diện tích đất tối thiểu tương đương một công viên lớn.',
              questionType: 'TRUE_FALSE_NOT_GIVEN',
              imageUrl: null,
              audioUrl: null,
              points: 1,
              ordering: 1,
              explanation:
                'Đoạn 1 nêu rõ có thể trồng trên mảnh đất không lớn hơn một sân tennis ("plots no larger than a tennis court") → FALSE.',
              options: [
                { id: 'o-r1-1t', optionText: 'TRUE', ordering: 1, correct: false },
                { id: 'o-r1-1f', optionText: 'FALSE', ordering: 2, correct: true },
                { id: 'o-r1-1n', optionText: 'NOT GIVEN', ordering: 3, correct: false },
              ],
            },
            {
              id: 'q-r1-2',
              number: 2,
              questionText:
                'Cây non trồng theo phương pháp Miyawaki mọc nhanh hơn đáng kể do phải cạnh tranh ánh sáng.',
              questionType: 'TRUE_FALSE_NOT_GIVEN',
              imageUrl: null,
              audioUrl: null,
              points: 1,
              ordering: 2,
              explanation:
                'Đoạn 2: "Because the young saplings must compete intensely for sunlight... they grow up to ten times faster" → TRUE.',
              options: [
                { id: 'o-r1-2t', optionText: 'TRUE', ordering: 1, correct: true },
                { id: 'o-r1-2f', optionText: 'FALSE', ordering: 2, correct: false },
                { id: 'o-r1-2n', optionText: 'NOT GIVEN', ordering: 3, correct: false },
              ],
            },
            {
              id: 'q-r1-3',
              number: 3,
              questionText:
                'Chính quyền Rotterdam đã tài trợ hoàn toàn miễn phí dự án microforest cho các trường học địa phương.',
              questionType: 'TRUE_FALSE_NOT_GIVEN',
              imageUrl: null,
              audioUrl: null,
              points: 1,
              ordering: 3,
              explanation:
                'Bài đọc chỉ nhắc tới đo đạc nhiệt độ ở Rotterdam và Bengaluru, không đề cập tài trợ cho trường học → NOT GIVEN.',
              options: [
                { id: 'o-r1-3t', optionText: 'TRUE', ordering: 1, correct: false },
                { id: 'o-r1-3f', optionText: 'FALSE', ordering: 2, correct: false },
                { id: 'o-r1-3n', optionText: 'NOT GIVEN', ordering: 3, correct: true },
              ],
            },
          ],
        },
        {
          id: 'qg-r1-2',
          groupTitle: 'Question 4',
          groupInstruction: 'Hoàn thành câu sau bằng MỘT TỪ lấy từ đoạn cuối bài đọc.',
          passageReference: 'Đoạn 4',
          imageUrl: null,
          questionType: 'FILL_IN_BLANK',
          ordering: 2,
          questionRange: 'Câu 4',
          questions: [
            {
              id: 'q-r1-4',
              number: 4,
              questionText:
                'Mặc dù chi phí ban đầu cao hơn trồng cỏ thường, tổng chi phí vòng đời 10 năm của microforest lại thấp hơn vì gần như không cần bảo trì sau năm thứ _____.',
              questionType: 'FILL_IN_BLANK',
              imageUrl: null,
              audioUrl: null,
              points: 1,
              ordering: 4,
              explanation: 'Đoạn 4: "maintenance-free after their third year" → đáp án "third" (hoặc "3").',
              options: [{ id: 'o-r1-4', optionText: 'third', ordering: 1, correct: true }],
            },
          ],
        },
      ],
    },
    'ex-writing-1': {
      id: 'ex-writing-1',
      courseId: 'course-1',
      sectionId: 'sec-1-2',
      lessonId: 'les-1-3',
      title: 'Writing Task 2 — Remote Work & Urban Sustainability',
      instruction:
        'Many companies now allow employees to work remotely from home several days a week. Do the advantages of this trend outweigh the disadvantages? Write at least 250 words.',
      exerciseType: 'PRACTICE',
      skillType: 'WRITING',
      audioUrl: null,
      timeLimit: 2400,
      maxAttempts: 5,
      passingScore: 6.0,
      content: {
        kind: 'WRITING',
        taskType: 'TASK_2',
        prompt:
          'Many companies now allow employees to work remotely from home several days a week. Do the advantages of this trend outweigh the disadvantages?',
        minWords: 250,
      },
      questionGroups: [
        {
          id: 'qg-w1',
          groupTitle: 'Writing Task 2',
          groupInstruction: 'Viết bài luận học thuật tối thiểu 250 từ.',
          passageReference: null,
          imageUrl: null,
          questionType: 'ESSAY',
          ordering: 1,
          questionRange: 'Essay',
          questions: [
            {
              id: 'q-w1-1',
              number: 1,
              questionText:
                'Many companies now allow employees to work remotely from home several days a week. Do the advantages of this trend outweigh the disadvantages?',
              questionType: 'ESSAY',
              imageUrl: null,
              audioUrl: null,
              points: 9,
              ordering: 1,
              options: [],
            },
          ],
        },
      ],
    },
    'ex-speaking-1': {
      id: 'ex-speaking-1',
      courseId: 'course-1',
      sectionId: 'sec-1-2',
      lessonId: 'les-1-4',
      title: 'Speaking Part 2 — Describe a Skill You Learned Recently',
      instruction:
        'Describe a useful skill you learned recently. You should say: what the skill is, how you learned it, why you decided to learn it, and explain how it helps you.',
      exerciseType: 'PRACTICE',
      skillType: 'SPEAKING',
      audioUrl: null,
      timeLimit: 300,
      maxAttempts: 5,
      passingScore: 6.0,
      content: {
        kind: 'SPEAKING',
        part: 'PART_2',
        prompt: 'Describe a useful skill you learned recently.',
        cueCardBullets: [
          'What the skill is',
          'How and where you learned it',
          'What difficulties you faced at first',
          'And explain how this skill has been useful in your daily life or studies',
        ],
        prepSeconds: 60,
      },
      questionGroups: [
        {
          id: 'qg-s1',
          groupTitle: 'Speaking Part 2',
          groupInstruction: 'Ghi âm tối thiểu 15 giây hoặc tải lên file âm thanh câu trả lời của bạn.',
          passageReference: null,
          imageUrl: null,
          questionType: 'SPEAKING',
          ordering: 1,
          questionRange: 'Part 2',
          questions: [
            {
              id: 'q-s1-1',
              number: 1,
              questionText: 'Describe a useful skill you learned recently.',
              questionType: 'SPEAKING',
              imageUrl: null,
              audioUrl: null,
              points: 9,
              ordering: 1,
              options: [],
            },
          ],
        },
      ],
    },
    'ex-quiz-1': {
      id: 'ex-quiz-1',
      courseId: 'course-1',
      sectionId: 'sec-1-1',
      lessonId: 'les-1-2',
      title: 'Quiz Nhanh — Academic Vocabulary & Connectors',
      instruction: 'Kiểm tra nhanh khả năng sử dụng từ nối học thuật và collocations.',
      exerciseType: 'QUIZ',
      skillType: 'READING',
      audioUrl: null,
      timeLimit: 300,
      maxAttempts: 10,
      passingScore: 60,
      content: null,
      questionGroups: [
        {
          id: 'qg-qz-1',
          groupTitle: 'Từ nối & Collocations',
          groupInstruction: 'Chọn phương án phù hợp nhất để hoàn thành câu.',
          passageReference: null,
          imageUrl: null,
          questionType: 'MULTIPLE_CHOICE',
          ordering: 1,
          questionRange: 'Câu 1–2',
          questions: [
            {
              id: 'q-qz-1',
              number: 1,
              questionText: '_____ the substantial initial investment, solar energy reduces long-term electricity costs.',
              questionType: 'MULTIPLE_CHOICE',
              imageUrl: null,
              audioUrl: null,
              points: 1,
              ordering: 1,
              explanation: '"Despite + cụm danh từ" diễn tả sự nhượng bộ; "Although" cần mệnh đề theo sau.',
              options: [
                { id: 'o-qz-1a', optionText: 'Although', ordering: 1, correct: false },
                { id: 'o-qz-1b', optionText: 'Despite', ordering: 2, correct: true },
                { id: 'o-qz-1c', optionText: 'However', ordering: 3, correct: false },
              ],
            },
            {
              id: 'q-qz-2',
              number: 2,
              questionText: 'Public transit plays a _____ role in curbing urban air pollution.',
              questionType: 'MULTIPLE_CHOICE',
              imageUrl: null,
              audioUrl: null,
              points: 1,
              ordering: 2,
              explanation: 'Collocation chuẩn học thuật: "play a pivotal role in...".',
              options: [
                { id: 'o-qz-2a', optionText: 'pivotal', ordering: 1, correct: true },
                { id: 'o-qz-2b', optionText: 'heavy', ordering: 2, correct: false },
                { id: 'o-qz-2c', optionText: 'tall', ordering: 3, correct: false },
              ],
            },
          ],
        },
      ],
    },
    'ex-final-1': {
      id: 'ex-final-1',
      courseId: 'course-1',
      sectionId: 'sec-1-2',
      lessonId: null,
      title: 'Final Exam — Đánh giá Tổng hợp Khóa IELTS 6.5–7.5',
      instruction:
        'Bài thi cuối khóa tổng hợp đánh giá năng lực đọc hiểu và xử lý câu hỏi học thuật trong thời gian quy định.',
      exerciseType: 'FINAL_EXAM',
      skillType: 'READING',
      audioUrl: null,
      timeLimit: 1800,
      maxAttempts: 3,
      passingScore: 65,
      content: {
        kind: 'READING',
        title: 'AI Diagnostics in Modern Healthcare',
        source: 'Final Assessment Passage',
        paragraphs: [
          'Machine-learning diagnostic systems have recently achieved parity with experienced radiologists in identifying early-stage pulmonary anomalies on chest scans. Rather than replacing clinicians, these systems serve as rapid triage tools that flag urgent cases within seconds.',
          'Nevertheless, hospital administrators emphasize that algorithmic accuracy depends heavily on training data diversity. Models trained exclusively on urban hospital archives often underperform when deployed in rural clinics with older imaging hardware.',
        ],
      },
      questionGroups: [
        {
          id: 'qg-f1',
          groupTitle: 'Final Exam Questions',
          groupInstruction: 'Chọn đáp án chính xác nhất.',
          passageReference: 'Đoạn 1–2',
          imageUrl: null,
          questionType: 'MULTIPLE_CHOICE',
          ordering: 1,
          questionRange: 'Câu 1–2',
          questions: [
            {
              id: 'q-f1-1',
              number: 1,
              questionText: 'Vai trò chính của hệ thống AI trong chẩn đoán hình ảnh được mô tả là gì?',
              questionType: 'MULTIPLE_CHOICE',
              imageUrl: null,
              audioUrl: null,
              points: 1,
              ordering: 1,
              explanation: 'Đoạn 1: "serve as rapid triage tools that flag urgent cases within seconds".',
              options: [
                { id: 'o-f1-1a', optionText: 'Thay thế hoàn toàn bác sĩ chuyên khoa', ordering: 1, correct: false },
                { id: 'o-f1-1b', optionText: 'Công cụ sàng lọc nhanh các ca khẩn cấp', ordering: 2, correct: true },
                { id: 'o-f1-1c', optionText: 'Lưu trữ hồ sơ bệnh án giấy', ordering: 3, correct: false },
              ],
            },
            {
              id: 'q-f1-2',
              number: 2,
              questionText: 'Nguyên nhân khiến mô hình AI giảm độ chính xác ở phòng khám tuyến cơ sở là gì?',
              questionType: 'MULTIPLE_CHOICE',
              imageUrl: null,
              audioUrl: null,
              points: 1,
              ordering: 2,
              explanation: 'Đoạn 2: dữ liệu huấn luyện thiếu đa dạng và thiết bị chụp cũ hơn.',
              options: [
                { id: 'o-f1-2a', optionText: 'Thiếu đa dạng dữ liệu huấn luyện và khác biệt thiết bị', ordering: 1, correct: true },
                { id: 'o-f1-2b', optionText: 'Bác sĩ không cho phép sử dụng phần mềm', ordering: 2, correct: false },
                { id: 'o-f1-2c', optionText: 'Chi phí điện năng quá cao', ordering: 3, correct: false },
              ],
            },
          ],
        },
      ],
    },
  }

  const exerciseSummaries: ExerciseSummary[] = [
    {
      id: 'ex-listening-1',
      courseId: 'course-1',
      sectionId: 'sec-1-1',
      lessonId: 'les-1-1',
      title: 'LISTENING 1 — Library Orientation',
      exerciseType: 'PRACTICE',
      skillType: 'LISTENING',
      timeLimit: 900,
      maxAttempts: 5,
      passingScore: 60,
      mandatory: true,
      ordering: 1,
      questionCount: 4,
      attemptsUsed: 2,
      bestScore: 75,
    },
    {
      id: 'ex-reading-1',
      courseId: 'course-1',
      sectionId: 'sec-1-1',
      lessonId: 'les-1-2',
      title: 'READING TEST 1 — Urban Microforests',
      exerciseType: 'PRACTICE',
      skillType: 'READING',
      timeLimit: 1200,
      maxAttempts: 5,
      passingScore: 60,
      mandatory: true,
      ordering: 2,
      questionCount: 4,
      attemptsUsed: 1,
      bestScore: 100,
    },
    {
      id: 'ex-writing-1',
      courseId: 'course-1',
      sectionId: 'sec-1-2',
      lessonId: 'les-1-3',
      title: 'Writing Task 2 — Remote Work',
      exerciseType: 'PRACTICE',
      skillType: 'WRITING',
      timeLimit: 2400,
      maxAttempts: 5,
      passingScore: 6.0,
      mandatory: true,
      ordering: 3,
      questionCount: 1,
      attemptsUsed: 1,
      bestScore: 7.0,
    },
    {
      id: 'ex-speaking-1',
      courseId: 'course-1',
      sectionId: 'sec-1-2',
      lessonId: 'les-1-4',
      title: 'Speaking Part 2 — Useful Skill',
      exerciseType: 'PRACTICE',
      skillType: 'SPEAKING',
      timeLimit: 300,
      maxAttempts: 5,
      passingScore: 6.0,
      mandatory: false,
      ordering: 4,
      questionCount: 1,
      attemptsUsed: 0,
      bestScore: null,
    },
    {
      id: 'ex-quiz-1',
      courseId: 'course-1',
      sectionId: 'sec-1-1',
      lessonId: 'les-1-2',
      title: 'Quiz — Academic Connectors',
      exerciseType: 'QUIZ',
      skillType: 'READING',
      timeLimit: 300,
      maxAttempts: 10,
      passingScore: 60,
      mandatory: false,
      ordering: 5,
      questionCount: 2,
      attemptsUsed: 0,
      bestScore: null,
    },
    {
      id: 'ex-final-1',
      courseId: 'course-1',
      sectionId: 'sec-1-2',
      lessonId: null,
      title: 'Final Exam — Đánh giá Cuối khóa',
      exerciseType: 'FINAL_EXAM',
      skillType: 'READING',
      timeLimit: 1800,
      maxAttempts: 3,
      passingScore: 65,
      mandatory: true,
      ordering: 6,
      questionCount: 2,
      attemptsUsed: 0,
      bestScore: null,
    },
  ]

  const submissions: SubmissionDetail[] = [
    {
      id: 'sub-1',
      userId: 'u-student-1',
      exerciseId: 'ex-reading-1',
      exerciseTitle: 'READING TEST 1 — Urban Microforests',
      exerciseType: 'PRACTICE',
      skillType: 'READING',
      attemptNumber: 1,
      score: 4,
      maxScore: 4,
      aiScore: null,
      aiFeedback: null,
      gradingMethod: 'AUTO',
      status: 'GRADED',
      submittedAt: dayAgo,
      gradedAt: dayAgo,
      timeSpentSeconds: 540,
      answers: [
        {
          questionId: 'q-r1-1',
          questionText:
            'Phương pháp trồng rừng nhỏ Miyawaki yêu cầu diện tích đất tối thiểu tương đương một công viên lớn.',
          questionType: 'TRUE_FALSE_NOT_GIVEN',
          answerText: 'FALSE',
          selectedOptions: ['o-r1-1f'],
          mediaUrl: null,
          correct: true,
          pointsEarned: 1,
          aiPoints: null,
          aiFeedback: null,
          explanation: 'Đoạn 1: kích thước mảnh đất chỉ bằng một sân tennis.',
          correctOptionTexts: ['FALSE'],
        },
        {
          questionId: 'q-r1-2',
          questionText:
            'Cây non trồng theo phương pháp Miyawaki mọc nhanh hơn đáng kể do phải cạnh tranh ánh sáng.',
          questionType: 'TRUE_FALSE_NOT_GIVEN',
          answerText: 'TRUE',
          selectedOptions: ['o-r1-2t'],
          mediaUrl: null,
          correct: true,
          pointsEarned: 1,
          aiPoints: null,
          aiFeedback: null,
          explanation: 'Đoạn 2: cạnh tranh ánh sáng giúp cây phát triển nhanh gấp 10 lần.',
          correctOptionTexts: ['TRUE'],
        },
        {
          questionId: 'q-r1-3',
          questionText:
            'Chính quyền Rotterdam đã tài trợ hoàn toàn miễn phí dự án microforest cho các trường học địa phương.',
          questionType: 'TRUE_FALSE_NOT_GIVEN',
          answerText: 'NOT GIVEN',
          selectedOptions: ['o-r1-3n'],
          mediaUrl: null,
          correct: true,
          pointsEarned: 1,
          aiPoints: null,
          aiFeedback: null,
          explanation: 'Không đề cập tới tài trợ trường học trong bài.',
          correctOptionTexts: ['NOT GIVEN'],
        },
        {
          questionId: 'q-r1-4',
          questionText:
            'Mặc dù chi phí ban đầu cao hơn trồng cỏ thường, tổng chi phí vòng đời 10 năm của microforest lại thấp hơn vì gần như không cần bảo trì sau năm thứ _____.',
          questionType: 'FILL_IN_BLANK',
          answerText: 'third',
          selectedOptions: [],
          mediaUrl: null,
          correct: true,
          pointsEarned: 1,
          aiPoints: null,
          aiFeedback: null,
          explanation: 'Đoạn 4: "maintenance-free after their third year".',
          correctOptionTexts: ['third'],
        },
      ],
    },
    {
      id: 'sub-2',
      userId: 'u-student-1',
      exerciseId: 'ex-writing-1',
      exerciseTitle: 'Writing Task 2 — Remote Work',
      exerciseType: 'PRACTICE',
      skillType: 'WRITING',
      attemptNumber: 1,
      score: 7.0,
      maxScore: 9.0,
      aiScore: 7.0,
      aiFeedback: 'Bài viết có bố cục rõ ràng, lập luận cân bằng giữa lợi ích và hạn chế.',
      gradingMethod: 'AI',
      status: 'GRADED',
      submittedAt: now,
      gradedAt: now,
      timeSpentSeconds: 1850,
      essayText:
        'In recent years, hybrid and remote working arrangements have transformed the modern workplace. While working from home can occasionally blur personal boundaries and reduce spontaneous teamwork, I firmly believe that its benefits for both employees and urban sustainability far outweigh these drawbacks...',
      wordCount: 278,
      summary:
        'Bài luận đạt Band 7.0 với luận điểm nhất quán và từ vựng chủ đề môi trường – công việc tự nhiên. Cần đa dạng hóa thêm mệnh đề quan hệ không xác định.',
      improvements: [
        'Bổ sung ví dụ cụ thể hơn ở đoạn thân bài thứ 2 để tăng tính thuyết phục cho Task Response.',
        'Tránh lặp cụm "working from home" quá 4 lần bằng cách thay bằng "telecommuting" hoặc "remote arrangements".',
      ],
      criteria: [
        {
          id: 'TR',
          name: 'Task Response (Đáp ứng đề bài)',
          band: 7.0,
          comment: 'Trả lời trực diện câu hỏi outweighs với quan điểm rõ ràng xuyên suốt.',
          evidence: [],
        },
        {
          id: 'CC',
          name: 'Coherence & Cohesion (Mạch lạc & Liên kết)',
          band: 7.5,
          comment: 'Chuyển đoạn hợp lý bằng các từ nối tự nhiên, không bị máy móc.',
          evidence: [],
        },
        {
          id: 'LR',
          name: 'Lexical Resource (Vốn từ vựng)',
          band: 7.0,
          comment: 'Dùng tốt collocations như "spontaneous teamwork", "urban sustainability".',
          evidence: [
            {
              errorType: 'Lặp từ vựng',
              quote: 'working from home',
              suggestion: 'Đa dạng bằng "telecommuting", "flexible remote schedules".',
            },
          ],
        },
        {
          id: 'GRA',
          name: 'Grammatical Range & Accuracy (Ngữ pháp)',
          band: 6.5,
          comment: 'Ít lỗi sai ngữ pháp nhưng cấu trúc câu phức còn an toàn.',
          evidence: [],
        },
      ],
      answers: [],
    },
    {
      id: 'sub-3',
      userId: 'u-student-1',
      exerciseId: 'ex-listening-1',
      exerciseTitle: 'Listening Test 1 — Library Orientation',
      exerciseType: 'PRACTICE',
      skillType: 'LISTENING',
      attemptNumber: 2,
      score: 3,
      maxScore: 4,
      aiScore: null,
      aiFeedback: null,
      gradingMethod: 'AUTO',
      status: 'GRADED',
      submittedAt: twoDaysAgo,
      gradedAt: twoDaysAgo,
      timeSpentSeconds: 420,
      answers: [],
    },
  ]

  const users: AdminUserItem[] = [
    {
      id: 'u-student-1',
      fullName: 'Nguyễn Minh Quân',
      email: 'student@hust.edu.vn',
      username: 'student_hust',
      role: 'STUDENT',
      active: true,
      createdAt: twoDaysAgo,
      courseCount: 2,
      submissionCount: 3,
    },
    {
      id: 'u-student-2',
      fullName: 'Lê Hoàng Thảo Vy',
      email: 'vy.le@hust.edu.vn',
      username: 'thaovy_ielts',
      role: 'STUDENT',
      active: true,
      createdAt: dayAgo,
      courseCount: 1,
      submissionCount: 5,
    },
    {
      id: 'u-teacher-1',
      fullName: 'TS. Trần Thị Lan',
      email: 'teacher@hust.edu.vn',
      username: 'teacher_hust',
      role: 'TEACHER',
      active: true,
      createdAt: twoDaysAgo,
      courseCount: 3,
    },
    {
      id: 'u-admin-1',
      fullName: 'Quản trị viên HUST',
      email: 'admin@hust.edu.vn',
      username: 'admin_hust',
      role: 'ADMIN',
      active: true,
      createdAt: twoDaysAgo,
    },
  ]

  return {
    users,
    courses,
    details,
    exercises,
    exerciseSummaries,
    submissions,
    finalPassed: { 'course-2': true },
  }
}

function loadDb(): StoredDb {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as StoredDb
  } catch {
    // ignore storage errors
  }
  const initial = buildInitialDb()
  saveDb(initial)
  return initial
}

function saveDb(db: StoredDb) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch {
    // ignore quota errors
  }
}

export const mockDb = {
  reset() {
    const fresh = buildInitialDb()
    saveDb(fresh)
    return fresh
  },

  login(emailOrUsername: string, password: string): { user: User; basicToken: string } {
    const normalized = emailOrUsername.trim().toLowerCase()
    const match = Object.values(DEMO_ACCOUNTS).find(
      (a) =>
        a.email.toLowerCase() === normalized ||
        a.user.username.toLowerCase() === normalized,
    )
    if (!match || password !== match.password) {
      throw new Error('Email/tên đăng nhập hoặc mật khẩu không đúng (Mật khẩu demo: 123456).')
    }
    return {
      user: match.user,
      basicToken: btoa(`${match.email}:${password}`),
    }
  },

  listCourses(): Course[] {
    return loadDb().courses
  },

  getCourseDetail(courseId: string): CourseDetail {
    const db = loadDb()
    const found = db.details[courseId]
    if (!found) throw new Error('Không tìm thấy khóa học.')
    return found
  },

  getMyCourses(): MyCourse[] {
    const db = loadDb()
    return Object.values(db.details)
      .filter((d) => d.enrolled && d.enrollment)
      .map((d) => {
        const allLessons = d.sections.flatMap((s) => s.lessons)
        const completed = allLessons.filter((l) => l.progressStatus === 'COMPLETED').length
        const total = allLessons.length
        const pct = total > 0 ? Math.round((completed / total) * 100) : d.enrollment!.progressPercentage
        return {
          courseId: d.id,
          title: d.title,
          difficultyLevel: d.difficultyLevel,
          passThreshold: d.passThreshold,
          progressPercentage: pct,
          completedLessons: completed,
          totalLessons: total,
          finalExamScore: d.enrollment!.finalExamScore,
          passed: d.enrollment!.passed,
          enrollmentDate: d.enrollment!.enrollmentDate,
          completionDate: d.enrollment!.completionDate,
        }
      })
  },

  enrollCourse(courseId: string) {
    const db = loadDb()
    const detail = db.details[courseId]
    if (!detail) throw new Error('Không tìm thấy khóa học.')
    if (!detail.enrolled) {
      detail.enrolled = true
      detail.enrollment = {
        id: `enroll-${Date.now()}`,
        progressPercentage: 0,
        finalExamScore: null,
        passed: null,
        enrollmentDate: new Date().toISOString(),
        completionDate: null,
      }
      saveDb(db)
    }
    return detail.enrollment
  },

  listExercises(filters?: { courseId?: string; lessonId?: string }): ExerciseSummary[] {
    const list = loadDb().exerciseSummaries
    return list.filter((e) => {
      if (filters?.courseId && e.courseId !== filters.courseId) return false
      if (filters?.lessonId && e.lessonId !== filters.lessonId) return false
      return true
    })
  },

  getSectionExercises(sectionId: string): ExerciseSummary[] {
    const db = loadDb()
    return db.exerciseSummaries.filter((e) => e.sectionId === sectionId)
  },

  getLessonDetail(lessonId: string): LessonDetail {
    const db = loadDb()
    for (const detail of Object.values(db.details)) {
      for (const sec of detail.sections) {
        const lesson = sec.lessons.find((l) => l.id === lessonId)
        if (lesson) {
          return {
            id: lesson.id,
            sectionId: sec.id,
            courseId: detail.id,
            title: lesson.title,
            lessonType: lesson.lessonType,
            videoUrl: lesson.videoUrl,
            videoDuration: lesson.videoDuration,
            documentUrl: lesson.documentUrl,
            ordering: lesson.ordering,
            progress: {
              id: `lp-${lesson.id}`,
              lessonId: lesson.id,
              status: lesson.progressStatus,
              watchedSeconds: lesson.progressStatus === 'COMPLETED' ? lesson.videoDuration ?? 300 : 0,
              lastPositionSeconds: 0,
              completedAt: lesson.progressStatus === 'COMPLETED' ? new Date().toISOString() : null,
              courseProgressPercentage: detail.enrollment?.progressPercentage ?? 0,
            },
            exercises: db.exerciseSummaries.filter((e) => e.lessonId === lesson.id),
          }
        }
      }
    }
    throw new Error('Không tìm thấy bài học.')
  },

  updateLessonProgress(lessonId: string, status: LessonProgressStatus): LessonProgress {
    const db = loadDb()
    for (const detail of Object.values(db.details)) {
      for (const sec of detail.sections) {
        const lesson = sec.lessons.find((l) => l.id === lessonId)
        if (lesson) {
          lesson.progressStatus = status
          const allLessons = detail.sections.flatMap((s) => s.lessons)
          const completed = allLessons.filter((l) => l.progressStatus === 'COMPLETED').length
          const pct = allLessons.length ? Math.round((completed / allLessons.length) * 100) : 0
          if (detail.enrollment) detail.enrollment.progressPercentage = pct
          saveDb(db)
          return {
            id: `lp-${lessonId}`,
            lessonId,
            status,
            watchedSeconds: lesson.videoDuration ?? 300,
            lastPositionSeconds: 0,
            completedAt: status === 'COMPLETED' ? new Date().toISOString() : null,
            courseProgressPercentage: pct,
          }
        }
      }
    }
    throw new Error('Không tìm thấy bài học.')
  },

  getExercisePractice(exerciseId: string): ExercisePractice {
    const db = loadDb()
    const ex = db.exercises[exerciseId]
    if (!ex) throw new Error('Không tìm thấy bài luyện.')
    return ex
  },

  submitObjective(
    exerciseId: string,
    answers: Answers,
    timeSpentSeconds: number,
  ): SubmissionDetail {
    const db = loadDb()
    const ex = db.exercises[exerciseId]
    if (!ex) throw new Error('Không tìm thấy bài luyện.')

    const allQuestions = ex.questionGroups.flatMap((g) => g.questions)
    let correctCount = 0
    const answerDetails = allQuestions.map((q) => {
      const val = answers[q.id]
      const correctOpts = q.options.filter((o) => o.correct)
      let isCorrect = false
      let answerText: string | null = null
      let selectedOptions: string[] = []

      if (q.questionType === 'FILL_IN_BLANK' || q.questionType === 'SHORT_ANSWER') {
        const text = typeof val === 'string' ? val.trim() : ''
        answerText = text || null
        isCorrect = correctOpts.some((o) => o.optionText.trim().toLowerCase() === text.toLowerCase())
      } else if (q.questionType === 'MULTIPLE_SELECT') {
        selectedOptions = Array.isArray(val) ? val : []
        const expectedIds = correctOpts.map((o) => o.id).sort()
        const actualIds = [...selectedOptions].sort()
        isCorrect =
          expectedIds.length === actualIds.length &&
          expectedIds.every((id, idx) => id === actualIds[idx])
        answerText = selectedOptions
          .map((id) => q.options.find((o) => o.id === id)?.optionText ?? id)
          .join(', ')
      } else {
        const pickedId = typeof val === 'string' ? val : ''
        selectedOptions = pickedId ? [pickedId] : []
        const pickedOpt = q.options.find((o) => o.id === pickedId)
        answerText = pickedOpt?.optionText ?? (pickedId || null)
        isCorrect = Boolean(pickedOpt?.correct)
      }

      if (isCorrect) correctCount += 1
      return {
        questionId: q.id,
        questionText: q.questionText,
        questionType: q.questionType,
        answerText,
        selectedOptions,
        mediaUrl: null,
        correct: isCorrect,
        pointsEarned: isCorrect ? q.points : 0,
        aiPoints: null,
        aiFeedback: null,
        explanation: q.explanation ?? null,
        correctOptionTexts: correctOpts.map((o) => o.optionText),
      }
    })

    const summary = db.exerciseSummaries.find((s) => s.id === exerciseId)
    const attemptNumber = (summary?.attemptsUsed ?? 0) + 1
    const pct = allQuestions.length ? Math.round((correctCount / allQuestions.length) * 100) : 0
    if (summary) {
      summary.attemptsUsed = attemptNumber
      summary.bestScore = Math.max(summary.bestScore ?? 0, pct)
    }

    if (ex.exerciseType === 'FINAL_EXAM' && db.details[ex.courseId]?.enrollment) {
      const band = estimateBand(correctCount, allQuestions.length)
      const enroll = db.details[ex.courseId].enrollment!
      enroll.finalExamScore = band
      enroll.passed = band >= db.details[ex.courseId].passThreshold
      db.finalPassed[ex.courseId] = Boolean(enroll.passed)
    }

    const sub: SubmissionDetail = {
      id: `sub-${Date.now()}`,
      userId: 'u-student-1',
      exerciseId,
      exerciseTitle: ex.title,
      exerciseType: ex.exerciseType,
      skillType: ex.skillType,
      attemptNumber,
      score: correctCount,
      maxScore: allQuestions.length,
      aiScore: null,
      aiFeedback: null,
      gradingMethod: 'AUTO',
      status: 'GRADED',
      submittedAt: new Date().toISOString(),
      gradedAt: new Date().toISOString(),
      timeSpentSeconds,
      answers: answerDetails,
    }

    db.submissions.unshift(sub)
    saveDb(db)
    return sub
  },

  submitWriting(exerciseId: string, essay: string, timeSpentSeconds: number): SubmissionDetail {
    const db = loadDb()
    const ex = db.exercises[exerciseId]
    if (!ex) throw new Error('Không tìm thấy bài viết.')
    const words = countWords(essay)
    const base = words >= 250 ? 7.0 : words >= 180 ? 6.0 : 5.0
    const band = roundToHalfBand(base + (essay.includes('However') || essay.includes('Moreover') ? 0.5 : 0))

    const summary = db.exerciseSummaries.find((s) => s.id === exerciseId)
    const attemptNumber = (summary?.attemptsUsed ?? 0) + 1
    if (summary) {
      summary.attemptsUsed = attemptNumber
      summary.bestScore = Math.max(summary.bestScore ?? 0, band)
    }

    const sub: SubmissionDetail = {
      id: `sub-${Date.now()}`,
      userId: 'u-student-1',
      exerciseId,
      exerciseTitle: ex.title,
      exerciseType: ex.exerciseType,
      skillType: 'WRITING',
      attemptNumber,
      score: band,
      maxScore: 9,
      aiScore: band,
      aiFeedback: 'AI đã hoàn tất phân tích bài viết theo 4 tiêu chí chấm điểm IELTS Writing.',
      gradingMethod: 'AI',
      status: 'GRADED',
      submittedAt: new Date().toISOString(),
      gradedAt: new Date().toISOString(),
      timeSpentSeconds,
      essayText: essay,
      wordCount: words,
      summary:
        words >= 250
          ? `Bài viết đạt ${words} từ, đáp ứng đầy đủ độ dài chuẩn Task 2 và triển khai luận điểm rõ ràng.`
          : `Bài viết hiện có ${words} từ (chưa đạt mốc tối thiểu 250 từ), cần mở rộng thêm lập luận và ví dụ.`,
      improvements: [
        'Kết hợp thêm cấu trúc đảo ngữ hoặc mệnh đề quan hệ để nâng điểm Grammatical Range.',
        'Sử dụng từ nối mạch lạc giữa luận điểm chính và ví dụ minh họa.',
      ],
      criteria: [
        {
          id: 'TR',
          name: 'Task Response (Đáp ứng đề bài)',
          band,
          comment: 'Lập trường rõ ràng, bám sát yêu cầu đề bài.',
          evidence: [],
        },
        {
          id: 'CC',
          name: 'Coherence & Cohesion (Mạch lạc & Liên kết)',
          band: roundToHalfBand(band),
          comment: 'Bố cục 4 đoạn tiêu chuẩn, mạch ý liên kết tốt.',
          evidence: [],
        },
        {
          id: 'LR',
          name: 'Lexical Resource (Vốn từ vựng)',
          band: roundToHalfBand(band - 0.5),
          comment: 'Từ vựng phù hợp chủ đề, có thể nâng cấp thêm collocations học thuật.',
          evidence: [],
        },
        {
          id: 'GRA',
          name: 'Grammatical Range & Accuracy (Ngữ pháp)',
          band: roundToHalfBand(band - 0.5),
          comment: 'Kiểm soát tốt thì động từ và cấu trúc câu ghép.',
          evidence: [],
        },
      ],
      answers: [],
    }
    db.submissions.unshift(sub)
    saveDb(db)
    return sub
  },

  submitSpeaking(exerciseId: string, durationSec: number): SubmissionDetail {
    const db = loadDb()
    const ex = db.exercises[exerciseId]
    if (!ex) throw new Error('Không tìm thấy bài nói.')
    const band = durationSec >= 45 ? 7.0 : 6.0

    const summary = db.exerciseSummaries.find((s) => s.id === exerciseId)
    const attemptNumber = (summary?.attemptsUsed ?? 0) + 1
    if (summary) {
      summary.attemptsUsed = attemptNumber
      summary.bestScore = Math.max(summary.bestScore ?? 0, band)
    }

    const sub: SubmissionDetail = {
      id: `sub-${Date.now()}`,
      userId: 'u-student-1',
      exerciseId,
      exerciseTitle: ex.title,
      exerciseType: ex.exerciseType,
      skillType: 'SPEAKING',
      attemptNumber,
      score: band,
      maxScore: 9,
      aiScore: band,
      aiFeedback: 'AI đã nhận diện giọng nói và chấm theo 4 tiêu chí IELTS Speaking.',
      gradingMethod: 'AI',
      status: 'GRADED',
      submittedAt: new Date().toISOString(),
      gradedAt: new Date().toISOString(),
      durationSec,
      transcript:
        'Well, one practical skill that I picked up over the past few months is data visualization using Python. I initially struggled with choosing the right chart types, but after practicing weekly on university projects, it has saved me hours when presenting research results.',
      summary:
        'Phát âm rõ ràng, nhịp độ nói ổn định và câu trả lời bám sát các gợi ý của Cue Card.',
      improvements: [
        'Kéo dài phần mở rộng ý cuối với 1–2 ví dụ thực tế để đạt từ 90 giây trở lên.',
        'Sử dụng thêm thành ngữ tự nhiên ở mức vừa phải (ví dụ: "get the hang of it").',
      ],
      criteria: [
        {
          id: 'FC',
          name: 'Fluency & Coherence (Độ trôi chảy)',
          band,
          comment: 'Trình bày liền mạch, ít ngập ngừng.',
          evidence: [],
        },
        {
          id: 'LR',
          name: 'Lexical Resource (Vốn từ vựng)',
          band: 7.0,
          comment: 'Dùng tốt cụm "picked up", "data visualization".',
          evidence: [],
        },
        {
          id: 'GRA',
          name: 'Grammatical Range & Accuracy (Ngữ pháp)',
          band: 6.5,
          comment: 'Phối hợp chuẩn giữa quá khứ đơn và hiện tại hoàn thành.',
          evidence: [],
        },
        {
          id: 'P',
          name: 'Pronunciation (Phát âm)',
          band: 7.0,
          comment: 'Ngữ điệu tự nhiên, âm cuối rõ.',
          evidence: [],
        },
      ],
      answers: [],
    }
    db.submissions.unshift(sub)
    saveDb(db)
    return sub
  },

  listMySubmissions(): SubmissionSummary[] {
    return loadDb().submissions.map((s) => ({
      id: s.id,
      exerciseId: s.exerciseId,
      exerciseTitle: s.exerciseTitle,
      exerciseType: s.exerciseType,
      skillType: s.skillType,
      attemptNumber: s.attemptNumber,
      score: s.score,
      maxScore: s.maxScore,
      aiScore: s.aiScore,
      gradingMethod: s.gradingMethod,
      status: s.status,
      submittedAt: s.submittedAt,
      gradedAt: s.gradedAt,
    }))
  },

  getSubmissionDetail(id: string): SubmissionDetail {
    const found = loadDb().submissions.find((s) => s.id === id)
    if (!found) throw new Error('Không tìm thấy bài nộp.')
    return found
  },

  getFinalExamStatus(courseId: string): FinalExamStatus {
    const db = loadDb()
    const detail = db.details[courseId]
    if (!detail) throw new Error('Không tìm thấy khóa học.')
    const allLessons = detail.sections.flatMap((s) => s.lessons)
    const completed = allLessons.filter((l) => l.progressStatus === 'COMPLETED').length
    const finalSummary = db.exerciseSummaries.find(
      (e) => e.courseId === courseId && e.exerciseType === 'FINAL_EXAM',
    ) ?? null
    return {
      courseId,
      exercise: finalSummary,
      enrolled: detail.enrolled,
      eligible: detail.enrolled && completed >= Math.max(1, allLessons.length - 1),
      completedLessons: completed,
      totalLessons: allLessons.length,
      remainingLessons: Math.max(0, allLessons.length - completed),
      attemptsUsed: finalSummary?.attemptsUsed ?? 0,
      maxAttempts: finalSummary?.maxAttempts ?? 3,
      passThreshold: detail.passThreshold,
      bestScore: detail.enrollment?.finalExamScore ?? null,
      passed: Boolean(detail.enrollment?.passed),
      activeSession: null,
    }
  },

  createCourse(payload: CreateCoursePayload): Course {
    const db = loadDb()
    const id = `course-${Date.now()}`
    const now = new Date().toISOString()
    const course: Course = {
      id,
      teacherId: payload.teacherId,
      teacherName: 'TS. Trần Thị Lan',
      title: payload.title,
      description: payload.description,
      difficultyLevel: payload.difficultyLevel,
      estimatedDuration: payload.estimatedDuration,
      passThreshold: payload.passThreshold,
      active: true,
      publishedAt: now,
      createdAt: now,
    }
    db.courses.unshift(course)
    db.details[id] = {
      ...course,
      teacherName: 'TS. Trần Thị Lan',
      enrolled: false,
      enrollment: null,
      sections: [],
    }
    saveDb(db)
    return course
  },

  deleteCourse(courseId: string) {
    const db = loadDb()
    db.courses = db.courses.filter((c) => c.id !== courseId)
    delete db.details[courseId]
    db.exerciseSummaries = db.exerciseSummaries.filter((e) => e.courseId !== courseId)
    saveDb(db)
  },

  createSection(courseId: string, payload: CreateSectionPayload) {
    const db = loadDb()
    const detail = db.details[courseId]
    if (!detail) throw new Error('Không tìm thấy khóa học.')
    const sec = {
      id: `sec-${Date.now()}`,
      skillType: payload.skillType ?? null,
      title: payload.title,
      description: payload.description,
      ordering: payload.ordering,
      lessons: [],
    }
    detail.sections.push(sec)
    saveDb(db)
    return sec
  },

  createLesson(sectionId: string, payload: CreateLessonPayload) {
    const db = loadDb()
    for (const detail of Object.values(db.details)) {
      const sec = detail.sections.find((s) => s.id === sectionId)
      if (sec) {
        const lesson = {
          id: `les-${Date.now()}`,
          title: payload.title,
          lessonType: payload.lessonType,
          videoUrl: payload.videoUrl ?? null,
          videoDuration: payload.videoDuration ?? null,
          documentUrl: payload.documentUrl ?? null,
          ordering: payload.ordering,
          progressStatus: 'NOT_STARTED' as const,
        }
        sec.lessons.push(lesson)
        saveDb(db)
        return lesson
      }
    }
    throw new Error('Không tìm thấy giai đoạn.')
  },

  deleteLesson(lessonId: string) {
    const db = loadDb()
    for (const detail of Object.values(db.details)) {
      for (const sec of detail.sections) {
        sec.lessons = sec.lessons.filter((l) => l.id !== lessonId)
      }
    }
    saveDb(db)
  },

  createExercise(payload: CreateExercisePayload): ExerciseSummary {
    const db = loadDb()
    const id = `ex-${Date.now()}`
    const groups: QuestionGroup[] = (payload.questionGroups ?? []).map((g, gi) => ({
      id: `qg-${id}-${gi}`,
      groupTitle: g.groupTitle,
      groupInstruction: g.groupInstruction,
      passageReference: g.passageReference ?? null,
      imageUrl: null,
      questionType: g.questionType,
      ordering: g.ordering,
      questionRange: `Câu ${gi + 1}`,
      questions: g.questions.map((q, qi) => ({
        id: `q-${id}-${gi}-${qi}`,
        number: qi + 1,
        questionText: q.questionText,
        questionType: q.questionType,
        imageUrl: null,
        audioUrl: null,
        points: q.points,
        ordering: q.ordering,
        explanation: q.explanation ?? null,
        options: q.options.map((o, oi) => ({
          id: `opt-${id}-${gi}-${qi}-${oi}`,
          optionText: o.optionText,
          ordering: o.ordering,
          correct: o.correct,
          explanation: o.explanation ?? null,
        })),
      })),
    }))
    const totalQuestions = groups.reduce((n, g) => n + g.questions.length, 0) || 1
    db.exercises[id] = {
      id,
      courseId: payload.courseId,
      lessonId: payload.lessonId ?? null,
      title: payload.title,
      instruction: payload.instruction,
      exerciseType: payload.exerciseType,
      skillType: payload.skillType,
      audioUrl: payload.audioUrl ?? null,
      timeLimit: payload.timeLimit ?? null,
      maxAttempts: payload.maxAttempts ?? null,
      passingScore: payload.passingScore ?? null,
      content: payload.content ?? null,
      questionGroups: groups,
    }
    const summary: ExerciseSummary = {
      id,
      courseId: payload.courseId,
      lessonId: payload.lessonId ?? null,
      title: payload.title,
      exerciseType: payload.exerciseType,
      skillType: payload.skillType,
      timeLimit: payload.timeLimit ?? null,
      maxAttempts: payload.maxAttempts ?? null,
      passingScore: payload.passingScore ?? null,
      mandatory: payload.mandatory,
      ordering: payload.ordering,
      questionCount: totalQuestions,
      attemptsUsed: 0,
      bestScore: null,
    }
    db.exerciseSummaries.unshift(summary)
    saveDb(db)
    return summary
  },

  listAdminUsers(): AdminUserItem[] {
    return loadDb().users
  },

  createAdminUser(input: { fullName: string; email: string; role: Role }): AdminUserItem {
    const db = loadDb()
    const item: AdminUserItem = {
      id: `u-${Date.now()}`,
      fullName: input.fullName,
      email: input.email,
      username: input.email.split('@')[0],
      role: input.role,
      active: true,
      createdAt: new Date().toISOString(),
      courseCount: 0,
      submissionCount: 0,
    }
    db.users.unshift(item)
    saveDb(db)
    return item
  },

  toggleUserActive(userId: string) {
    const db = loadDb()
    const target = db.users.find((u) => u.id === userId)
    if (target) {
      target.active = !target.active
      saveDb(db)
    }
    return target
  },
}
