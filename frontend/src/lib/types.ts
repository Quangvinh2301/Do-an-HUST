export type Role = 'STUDENT' | 'TEACHER' | 'ADMIN'

export type DifficultyLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'

export type SkillType = 'LISTENING' | 'READING' | 'WRITING' | 'SPEAKING'

export type ExerciseType = 'PRACTICE' | 'QUIZ' | 'FINAL_EXAM'

export type LessonType = 'VIDEO' | 'DOCUMENT' | 'MIXED'

export type LessonProgressStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED'

export type QuestionType =
  | 'MULTIPLE_CHOICE'
  | 'MULTIPLE_SELECT'
  | 'TRUE_FALSE_NOT_GIVEN'
  | 'FILL_IN_BLANK'
  | 'MATCHING'
  | 'SHORT_ANSWER'
  | 'ESSAY'
  | 'SPEAKING'

export type GradingMethod = 'AUTO' | 'AI'

export type SubmissionStatus = 'IN_PROGRESS' | 'SUBMITTED' | 'GRADING' | 'GRADED' | 'FAILED'

export type AppealStatus = 'NONE' | 'PENDING' | 'RESOLVED'

export type PlanTier = 'FREE' | 'PRO' | 'VIP'

export type OrderType = 'COURSE' | 'PRO_PLAN' | 'VIP_PLAN'

export type OrderStatus = 'PENDING' | 'PAID' | 'CANCELLED' | 'REFUNDED'

export type PaymentMethod = 'VIETQR' | 'VNPAY_SANDBOX' | 'ADMIN_GRANT'

export type NotificationType = 'SYSTEM' | 'ORDER' | 'APPEAL' | 'CERTIFICATE' | 'DISCUSSION'

export type AuthProvider = 'LOCAL' | 'GOOGLE' | 'FACEBOOK' | 'MICROSOFT_HUST'

export interface OAuthProviderStatus {
  provider: AuthProvider
  label: string
  configured: boolean
  demoEnabled: boolean
  authorizeUrl: string
  authMethod?: 'OAUTH2' | 'EDU_OTP'
}

export interface User {
  id: string
  email: string
  username: string
  fullName: string
  role: Role
  avatarUrl?: string | null
  targetBand?: number
  currentLevel?: DifficultyLevel
  phone?: string
  bio?: string
  qualification?: string
  coverAdded?: boolean
  planTier?: PlanTier
  planExpiresAt?: string | null
  aiQuotaUsed?: number
  aiQuotaLimit?: number
  authProvider?: AuthProvider
  emailVerified?: boolean
  studentOrg?: string | null
}

export interface ApiMeta {
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface Course {
  id: string
  teacherId: string
  teacherName?: string
  title: string
  description: string
  difficultyLevel: DifficultyLevel
  estimatedDuration: number
  passThreshold: number
  active: boolean
  publishedAt: string | null
  createdAt: string
  priceVnd?: number
  originalPriceVnd?: number
  featured?: boolean
  thumbnailUrl?: string | null
}

export interface MyCourse {
  courseId: string
  title: string
  difficultyLevel: DifficultyLevel
  passThreshold: number
  progressPercentage: number
  completedLessons: number
  totalLessons: number
  finalExamScore: number | null
  passed: boolean | null
  enrollmentDate: string
  completionDate: string | null
}

export interface LessonProgressItem {
  id: string
  title: string
  lessonType: LessonType
  videoUrl: string | null
  videoDuration: number | null
  documentUrl: string | null
  ordering: number
  progressStatus: LessonProgressStatus
}

export interface SectionWithLessons {
  id: string
  skillType: SkillType | null
  title: string
  description: string
  ordering: number
  lessons: LessonProgressItem[]
}

export interface CourseDetail {
  id: string
  teacherId: string
  teacherName: string
  title: string
  description: string
  difficultyLevel: DifficultyLevel
  estimatedDuration: number
  passThreshold: number
  active: boolean
  publishedAt: string | null
  enrolled: boolean
  enrollment: {
    id: string
    progressPercentage: number
    finalExamScore: number | null
    passed: boolean | null
    enrollmentDate: string
    completionDate: string | null
  } | null
  completedFlashcardDecks?: number
  totalFlashcardDecks?: number
  sections: SectionWithLessons[]
  priceVnd?: number
  originalPriceVnd?: number
  featured?: boolean
  thumbnailUrl?: string | null
}

export interface ExerciseSummary {
  id: string
  courseId: string
  sectionId?: string | null
  lessonId: string | null
  title: string
  exerciseType: ExerciseType
  skillType: SkillType
  timeLimit: number | null
  maxAttempts: number | null
  passingScore: number | null
  mandatory: boolean
  ordering: number
  questionCount: number
  attemptsUsed: number
  bestScore: number | null
}

export interface QuestionOption {
  id: string
  optionText: string
  ordering: number
  correct?: boolean
  explanation?: string | null
}

export interface Question {
  id: string
  number: number
  questionText: string
  questionType: QuestionType
  imageUrl: string | null
  audioUrl: string | null
  points: number
  ordering: number
  explanation?: string | null
  options: QuestionOption[]
}

export interface QuestionGroup {
  id: string
  groupTitle: string | null
  groupInstruction: string | null
  passageReference: string | null
  imageUrl: string | null
  questionType: QuestionType
  ordering: number
  questionRange: string
  questions: Question[]
}

export interface ReadingContent {
  kind: 'READING'
  title: string
  paragraphs: string[]
  source?: string
}

export interface TranscriptTurn {
  speaker: string
  text: string
  timestamp?: string
}

export interface ListeningContent {
  kind: 'LISTENING'
  title: string
  transcript: TranscriptTurn[]
}

export interface WritingContent {
  kind: 'WRITING'
  taskType: 'TASK_1' | 'TASK_2'
  prompt: string
  minWords: number
  imageUrl?: string | null
}

export interface SpeakingContent {
  kind: 'SPEAKING'
  part: 'PART_1' | 'PART_2' | 'PART_3'
  prompt: string
  cueCardBullets?: string[]
  prepSeconds?: number
}

export type ExerciseContent = ReadingContent | ListeningContent | WritingContent | SpeakingContent

export interface ExercisePractice {
  id: string
  courseId: string
  sectionId?: string | null
  lessonId: string | null
  title: string
  instruction: string
  exerciseType: ExerciseType
  skillType: SkillType
  audioUrl: string | null
  timeLimit: number | null
  maxAttempts: number | null
  passingScore: number | null
  content?: ExerciseContent | null
  questionGroups: QuestionGroup[]
}

export interface LessonProgress {
  id: string
  lessonId: string
  status: LessonProgressStatus
  watchedSeconds: number
  lastPositionSeconds: number
  completedAt: string | null
  courseProgressPercentage: number
}

export interface LessonDetail {
  id: string
  sectionId: string
  courseId: string
  title: string
  lessonType: LessonType
  videoUrl: string | null
  videoDuration: number | null
  documentUrl: string | null
  ordering: number
  progress: LessonProgress | null
  exercises: ExerciseSummary[]
}

export type AnswerValue = string | string[] | Record<string, string>
export type Answers = Record<string, AnswerValue>

export interface CriterionFeedback {
  id: string
  name: string
  band: number
  comment: string
  evidence: {
    errorType: string
    quote: string
    suggestion: string
  }[]
}

export interface SubmissionSummary {
  id: string
  exerciseId: string
  exerciseTitle: string
  exerciseType: ExerciseType
  skillType: SkillType
  attemptNumber: number
  score: number | null
  maxScore: number | null
  aiScore: number | null
  gradingMethod: GradingMethod
  status: SubmissionStatus
  submittedAt: string
  gradedAt: string | null
  timeSpentSeconds?: number
}

export interface AnswerDetail {
  questionId: string
  questionText: string
  questionType: QuestionType
  answerText: string | null
  selectedOptions: string[]
  selectedOptionTexts?: string[]
  mediaUrl: string | null
  correct: boolean | null
  pointsEarned: number | null
  aiPoints: number | null
  aiFeedback: string | null
  explanation: string | null
  correctOptionTexts: string[]
}

export interface SubmissionDetail {
  id: string
  userId: string
  exerciseId: string
  exerciseTitle: string
  exerciseType: ExerciseType
  skillType: SkillType
  attemptNumber: number
  score: number | null
  maxScore: number | null
  aiScore: number | null
  aiFeedback: string | null
  gradingMethod: GradingMethod
  status: SubmissionStatus
  submittedAt: string
  gradedAt: string | null
  timeSpentSeconds?: number
  essayText?: string
  wordCount?: number
  transcript?: string
  durationSec?: number
  mediaUrl?: string | null
  summary?: string
  strengths?: string[]
  improvements?: string[]
  upgradedVersion?: string
  sampleAnswer?: string
  criteria?: CriterionFeedback[]
  appealStatus?: AppealStatus
  appealReason?: string | null
  appealedAt?: string | null
  teacherOverrideScore?: number | null
  teacherReviewNote?: string | null
  reviewedBy?: string | null
  reviewedAt?: string | null
  answers: AnswerDetail[]
}

export interface MyLearningAnalytics {
  currentStreakDays: number
  longestStreakDays: number
  totalActiveDays: number
  last7Days: {
    date: string
    active: boolean
  }[]
  questionTypeStats: {
    questionType: QuestionType
    totalAnswered: number
    correctCount: number
    accuracyPct: number
  }[]
}

export interface FinalExamSession {
  sessionId: string
  courseId: string
  exerciseId: string
  startedAt: string
  expiresAt: string
  remainingSeconds: number
  practice: ExercisePractice
}

export interface FinalExamStatus {
  courseId: string
  exercise: ExerciseSummary | null
  enrolled: boolean
  eligible: boolean
  completedLessons: number
  totalLessons: number
  remainingLessons: number
  attemptsUsed: number
  maxAttempts: number | null
  passThreshold: number | null
  bestScore: number | null
  passed: boolean
  activeSession: FinalExamSession | null
}

export interface ChecklistItem {
  id: string
  label: string
  done: number
  total: number
  to: string
}

export interface AdminUserItem {
  id: string
  fullName: string
  email: string
  username: string
  role: Role
  active: boolean
  planTier?: PlanTier
  aiQuotaUsed?: number
  aiQuotaLimit?: number
  createdAt: string
  courseCount?: number
  submissionCount?: number
}

export interface CreateCoursePayload {
  teacherId: string
  title: string
  description: string
  difficultyLevel: DifficultyLevel
  estimatedDuration: number
  passThreshold: number
  priceVnd?: number
  originalPriceVnd?: number
  featured?: boolean
}

export interface CreateSectionPayload {
  title: string
  skillType?: SkillType | null
  description: string
  ordering: number
}

export interface CreateLessonPayload {
  title: string
  lessonType: LessonType
  videoUrl?: string | null
  videoDuration?: number | null
  documentUrl?: string | null
  ordering: number
}

export interface CreateExercisePayload {
  courseId: string
  lessonId?: string | null
  title: string
  instruction: string
  exerciseType: ExerciseType
  skillType: SkillType
  audioUrl?: string | null
  timeLimit?: number | null
  maxAttempts?: number | null
  passingScore?: number | null
  mandatory: boolean
  ordering: number
  content?: ExerciseContent | null
  questionGroups?: {
    groupTitle: string
    groupInstruction: string
    passageReference?: string | null
    questionType: QuestionType
    ordering: number
    questions: {
      questionText: string
      questionType: QuestionType
      explanation?: string | null
      points: number
      ordering: number
      options: {
        optionText: string
        correct: boolean
        point: number
        explanation?: string | null
        ordering: number
      }[]
    }[]
  }[]
}

export interface StudySession {
  id: string
  userId: string
  lessonId: string | null
  submissionId: string | null
  startedAt: string
  endedAt: string | null
  totalDurationSec: number | null
  focusedDurationSec: number | null
  focusScore: number | null
  distractionCount: number
  eFaceScore: number | null
  sentimentLabel: string | null
  satisfactionIndex: number | null
}

export interface SessionEngagementPayload {
  totalDurationSec?: number | null
  focusedDurationSec?: number | null
  focusScore?: number | null
  distractionCount?: number | null
  eFaceScore?: number | null
  endedAt?: string | null
  focusTimeline?: Record<string, unknown>[]
  events?: {
    eventType: string
    occurredAt?: string
    durationSeconds?: number
    confidence?: number
  }[]
}

export interface SessionFeedbackPayload {
  stars?: number | null
  comment?: string | null
  eFaceScore?: number | null
  expressionWindows?: {
    valence_mean?: number | null
    frames: number
    face_present_ratio?: number | null
    expression?: {
      positive: number
      neutral: number
      negative: number
      confused: number
    } | null
  }[]
}

export interface SessionFeedbackResult {
  sessionId: string
  sindex: number
  level: 'SATISFIED' | 'NEUTRAL' | 'UNSATISFIED'
  eface: number | null
  etext: number | null
  stars: number | null
  sentimentLabel: string | null
  model: string
  fallbackUsed: boolean
  session: StudySession
}

export type DeckScope = 'SYSTEM' | 'COURSE' | 'PERSONAL'
export type FlashcardMastery = 'NEW' | 'LEARNING' | 'REVIEW' | 'MASTERED'
export type FlashcardRating = 'AGAIN' | 'HARD' | 'GOOD' | 'EASY'
export type FlashcardQuizType = 'PRONUNCIATION_MC' | 'FILL_BLANK'

export interface FlashcardTopicSummary {
  topic: string
  deckCount: number
  cardCount: number
}

export interface FlashcardDeckSummary {
  id: string
  title: string
  description: string | null
  topic: string
  difficultyLevel: DifficultyLevel | null
  scope: DeckScope
  ownerId: string
  ownerName: string
  courseId: string | null
  sectionId: string | null
  passThreshold: number
  mandatory: boolean
  published: boolean
  ordering: number
  cardCount: number
  studiedCards: number
  masteredCards: number
  completed: boolean
  bestScorePct: number | null
}

export interface FlashcardItem {
  id: string
  deckId: string
  frontText: string
  phonetic: string | null
  partOfSpeech: string | null
  backMeaning: string
  exampleSentence: string | null
  ordering: number
  masteryStatus: FlashcardMastery
  boxLevel: number
  reviewCount: number
}

export interface FlashcardDeckDetail {
  deck: FlashcardDeckSummary
  cards: FlashcardItem[]
}

export interface FlashcardQuizOption {
  optionKey: string
  label: string
  speakWord: string
}

export interface FlashcardQuizQuestion {
  cardId: string
  questionType: FlashcardQuizType
  prompt: string
  maskedSentence: string | null
  vietnameseHint: string | null
  posHint: string | null
  phoneticHint: string | null
  options: FlashcardQuizOption[]
}

export interface FlashcardQuiz {
  deckId: string
  deckTitle: string
  passThreshold: number
  quizToken?: string
  questions: FlashcardQuizQuestion[]
}

export interface FlashcardQuizResult {
  deckId: string
  correctCount: number
  totalQuestions: number
  scorePct: number
  passThreshold: number
  passed: boolean
  deckCompleted: boolean
  courseProgressPercentage: number | null
  details: {
    cardId: string
    questionType: FlashcardQuizType
    word: string
    phonetic: string | null
    backMeaning: string
    correct: boolean
    userAnswer: string
    correctAnswer: string
  }[]
}

export interface SaveFlashcardDeckPayload {
  title: string
  description?: string | null
  topic?: string | null
  difficultyLevel?: DifficultyLevel | null
  scope?: DeckScope
  courseId?: string | null
  sectionId?: string | null
  passThreshold?: number
  mandatory?: boolean
  published?: boolean
  ordering?: number
}

export interface SaveFlashcardPayload {
  frontText: string
  phonetic?: string | null
  partOfSpeech?: string | null
  backMeaning: string
  exampleSentence?: string | null
  ordering?: number
}

export type VocabEntryType = 'WORD' | 'IDIOM' | 'PHRASAL_VERB' | 'COLLOCATION' | 'PHRASE'

export interface VocabLookupItem {
  id: string
  queryTerm: string
  normalizedTerm: string
  entryType: VocabEntryType
  phonetic: string | null
  partOfSpeech: string | null
  meaningVi: string
  usageNote: string | null
  exampleEn: string | null
  contextSentence: string | null
  lookupCount: number
  lastLookedUpAt: string
  cached?: boolean
}

export interface VocabLookupPayload {
  term: string
  contextSentence?: string | null
  studySessionId?: string | null
  lessonId?: string | null
  exerciseId?: string | null
}

export interface VocabSummary {
  date: string
  totalEntries: number
  idiomCount: number
  wordCount: number
  items: VocabLookupItem[]
}

export interface UpdateProfilePayload {
  fullName: string
  avatarUrl?: string | null
  phone?: string | null
  targetBand?: number | null
  currentLevel?: DifficultyLevel | null
  qualification?: string | null
  bio?: string | null
}

export interface UpdateCoursePayload {
  title: string
  description?: string
  difficultyLevel?: DifficultyLevel
  estimatedDuration?: number
  passThreshold?: number
  active?: boolean
}

export interface ExerciseManageDetail {
  id: string
  courseId: string
  lessonId: string | null
  title: string
  instruction: string | null
  exerciseType: ExerciseType
  skillType: SkillType
  audioUrl: string | null
  timeLimit: number | null
  maxAttempts: number | null
  passingScore: number | null
  mandatory: boolean
  ordering: number
  questionGroups: {
    id: string
    groupTitle: string | null
    groupInstruction: string | null
    passageReference: string | null
    imageUrl: string | null
    questionType: QuestionType
    ordering: number
    questions: {
      id: string
      questionText: string
      questionType: QuestionType
      imageUrl: string | null
      audioUrl: string | null
      explanation: string | null
      points: number
      ordering: number
      options: {
        id: string
        optionText: string
        correct: boolean
        point: number
        explanation: string | null
        ordering: number
      }[]
    }[]
  }[]
  ungroupedQuestions: {
    id: string
    questionText: string
    questionType: QuestionType
    explanation: string | null
    points: number
    ordering: number
    options: {
      id: string
      optionText: string
      correct: boolean
      ordering: number
    }[]
  }[]
}

export interface MyEngagementSummary {
  totalSessions: number
  totalStudySeconds: number
  avgFocusScore: number | null
  avgSatisfactionIndex: number | null
  totalDistractions: number
  recentSessions: {
    sessionId: string
    focusScore: number | null
    satisfactionIndex: number | null
    totalDurationSec: number | null
    startedAt: string
  }[]
}

export interface TeacherAnalytics {
  summary: {
    totalCourses: number
    totalEnrolledStudents: number
    totalStudySessions: number
    avgFocusScore: number | null
    avgSatisfactionIndex: number | null
    totalDistractions: number
    totalSubmissions: number
    avgAiBand: number | null
    pendingAppealsCount: number
  }
  sentimentCounts: {
    positive: number
    neutral: number
    negative: number
  }
  courseStats: {
    courseId: string
    title: string
    difficultyLevel: DifficultyLevel
    enrolledCount: number
    avgProgressPct: number
    sessionsCount: number
    avgFocusScore: number | null
    avgSatisfactionIndex: number | null
    submissionsCount: number
  }[]
  lessonStats: {
    lessonId: string
    lessonTitle: string
    courseTitle: string
    sessionsCount: number
    avgFocusScore: number | null
    avgSatisfactionIndex: number | null
    totalDistractions: number
  }[]
  recentSessions: {
    sessionId: string
    studentName: string
    studentEmail: string
    courseTitle: string
    lessonTitle: string
    focusScore: number | null
    eFaceScore: number | null
    satisfactionIndex: number | null
    sentimentLabel: string | null
    feedbackComment: string | null
    distractionCount: number | null
    totalDurationSec: number | null
    startedAt: string
  }[]
  recentSubmissions: {
    submissionId: string
    studentName: string
    studentEmail: string
    courseId: string
    courseTitle: string
    exerciseId: string
    exerciseTitle: string
    skillType: SkillType
    exerciseType: ExerciseType
    score: number | null
    maxScore: number | null
    aiScore: number | null
    status: SubmissionStatus
    attemptNumber: number
    submittedAt: string
    appealStatus: AppealStatus
    appealReason: string | null
    teacherOverrideScore: number | null
    teacherReviewNote: string | null
  }[]
}

export interface SystemHealthItem {
  name: string
  endpoint: string
  status: 'UP' | 'DEGRADED' | 'DOWN' | 'OFFLINE'
  latencyMs: number
  detail: string
}

export interface SystemHealthStatus {
  checkedAt: string
  services: SystemHealthItem[]
}

export interface BankInfo {
  bankId: string
  accountNo: string
  accountName: string
}

export interface PlanOffer {
  id: string
  tier: PlanTier
  name: string
  tagline: string
  priceVnd: number
  originalPriceVnd: number
  aiQuotaMonthly: number
  durationDays: number
  popular: boolean
  features: string[]
}

export interface VoucherItem {
  id: string
  code: string
  description: string | null
  discountPercent: number
  maxDiscountVnd: number
  minOrderVnd: number
  maxUses: number
  usedCount: number
  active: boolean
  expiresAt: string | null
}

export interface PlansOverviewResponse {
  currentTier: PlanTier
  planExpiresAt: string | null
  aiQuotaUsed: number
  aiQuotaLimit: number
  demoWebhookEnabled: boolean
  bankInfo: BankInfo
  plans: PlanOffer[]
  activeVouchers: VoucherItem[]
}

export interface VoucherValidationResult {
  valid: boolean
  code: string
  message: string
  discountPercent: number
  discountVnd: number
  finalAmountVnd: number
}

export interface OrderItem {
  id: string
  orderCode: string
  userId: string
  userFullName: string
  userEmail: string
  orderType: OrderType
  courseId: string | null
  courseTitle: string | null
  amountVnd: number
  discountVnd: number
  finalAmountVnd: number
  voucherCode: string | null
  paymentMethod: PaymentMethod
  status: OrderStatus
  qrUrl: string | null
  transferContent: string | null
  bankInfo: BankInfo
  paidAt: string | null
  createdAt: string
}

export interface AdminRevenueResponse {
  totalRevenueVnd: number
  paidOrdersCount: number
  pendingOrdersCount: number
  proUsersCount: number
  vipUsersCount: number
  totalUsersCount: number
  revenueTrend: { label: string; revenueVnd: number; orderCount: number }[]
  orders: OrderItem[]
  vouchers: VoucherItem[]
}

export interface PublicCourseCard {
  id: string
  title: string
  description: string
  difficultyLevel: DifficultyLevel
  estimatedDuration: number
  passThreshold: number
  teacherName: string
  priceVnd: number
  originalPriceVnd: number
  featured: boolean
  lessonCount: number
  enrollmentCount: number
  averageRating: number
  reviewCount: number
  sectionTitles: string[]
}

export interface PublicCatalogResponse {
  stats: {
    totalCourses: number
    totalLessons: number
    totalExercises: number
    totalLearners: number
  }
  courses: PublicCourseCard[]
  plans: PlanOffer[]
  featuredReviews: {
    id: string
    courseTitle: string
    studentName: string
    rating: number
    comment: string
    createdAt: string
  }[]
}

export interface NotificationItem {
  id: string
  title: string
  message: string
  type: NotificationType
  linkUrl: string | null
  read: boolean
  createdAt: string
}

export interface NotificationListResponse {
  unreadCount: number
  items: NotificationItem[]
}

export interface ReviewItem {
  id: string
  userId: string
  userFullName: string
  userAvatarUrl: string | null
  rating: number
  comment: string | null
  createdAt: string
}

export interface CourseReviewsResponse {
  averageRating: number
  totalReviews: number
  myReview: ReviewItem | null
  reviews: ReviewItem[]
}

export interface DiscussionItem {
  id: string
  lessonId: string
  parentId: string | null
  userId: string
  userFullName: string
  userAvatarUrl: string | null
  userRole: Role
  content: string
  createdAt: string
}

export interface CertificateItem {
  id: string
  certificateCode: string
  courseId: string
  courseTitle: string
  studentName: string
  teacherName: string
  overallBand: number | null
  cefrLevel: string | null
  issuedAt: string
}

export interface CertificateVerifyResponse {
  verified: boolean
  certificateCode: string
  studentName: string
  courseTitle: string
  teacherName: string
  overallBand: number | null
  cefrLevel: string | null
  issuedAt: string
}

export interface PlacementAttemptItem {
  id: string
  grammarScore: number
  vocabScore: number
  readingScore: number
  listeningScore: number
  totalCorrect: number
  totalQuestions: number
  estimatedBand: number
  recommendedLevel: DifficultyLevel
  createdAt: string
}

export interface MediaUploadResponse {
  url: string
  category: string
  filename: string
  contentType: string
  sizeBytes: number
}

export interface ForgotPasswordResponse {
  message: string
  expiresInMinutes: number
  demoOtp: string | null
}