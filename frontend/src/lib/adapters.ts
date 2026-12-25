import type {
  Course,
  CourseDetail,
  CriterionFeedback,
  DifficultyLevel,
  ExerciseContent,
  ExercisePractice,
  ExerciseSummary,
  FinalExamSession,
  FinalExamStatus,
  LessonDetail,
  MyCourse,
  QuestionGroup,
  SkillType,
  SubmissionDetail,
  SubmissionSummary,
  User,
} from './types'
import { countWords } from './utils'

type RawRecord = Record<string, any>

const CRITERION_LABELS: Record<string, string> = {
  TR: 'Task Response (Đáp ứng đề bài)',
  TA: 'Task Achievement (Hoàn thành nhiệm vụ)',
  CC: 'Coherence & Cohesion (Mạch lạc & Liên kết)',
  LR: 'Lexical Resource (Vốn từ vựng)',
  GRA: 'Grammatical Range & Accuracy (Ngữ pháp)',
  FC: 'Fluency & Coherence (Độ trôi chảy)',
  P: 'Pronunciation (Phát âm)',
  CRIT_W_TR: 'Task Response (Đáp ứng đề bài)',
  CRIT_W_TA: 'Task Achievement (Hoàn thành nhiệm vụ)',
  CRIT_W_CC: 'Coherence & Cohesion (Mạch lạc & Liên kết)',
  CRIT_W_LR: 'Lexical Resource (Vốn từ vựng)',
  CRIT_W_GRA: 'Grammatical Range & Accuracy (Ngữ pháp)',
  CRIT_S_FC: 'Fluency & Coherence (Độ trôi chảy)',
  CRIT_S_LR: 'Lexical Resource (Vốn từ vựng)',
  CRIT_S_GRA: 'Grammatical Range & Accuracy (Ngữ pháp)',
  CRIT_S_P: 'Pronunciation (Phát âm)',
}

function num(v: unknown, fallback = 0): number {
  if (v === null || v === undefined || v === '') return fallback
  const n = Number(v)
  return Number.isFinite(n) ? n : fallback
}

function optNum(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

function toTimeLimitSeconds(v: unknown): number | null {
  const n = optNum(v)
  if (n === null || n <= 0) return null
  // Backend & PostgreSQL l?u time_limit theo PH?T (<= 180), Frontend d?ng GI?Y
  return n <= 180 ? n * 60 : n
}
export function adaptUserProfile(raw: RawRecord): User {
  const email = String(raw.email ?? '')
  return {
    id: String(raw.id),
    email,
    username: email.includes('@') ? email.split('@')[0] : email,
    fullName: String(raw.fullName ?? email),
    role: raw.role ?? 'STUDENT',
    avatarUrl: raw.avatarUrl ?? null,
    phone: raw.phone ?? undefined,
    targetBand: optNum(raw.targetBand) ?? 7.5,
    currentLevel: (raw.currentLevel as DifficultyLevel) ?? 'INTERMEDIATE',
    qualification: raw.qualification ?? undefined,
    bio: raw.bio ?? undefined,
    planTier: raw.planTier ?? 'FREE',
    planExpiresAt: raw.planExpiresAt ?? null,
    aiQuotaUsed: num(raw.aiQuotaUsed, 0),
    aiQuotaLimit: raw.aiQuotaLimit !== undefined && raw.aiQuotaLimit !== null ? Number(raw.aiQuotaLimit) : 10,
    authProvider: raw.authProvider ?? 'LOCAL',
    emailVerified: Boolean(raw.emailVerified),
    studentOrg: raw.studentOrg ?? null,
  }
}

export function adaptCourse(raw: RawRecord): Course {
  return {
    id: String(raw.id),
    teacherId: String(raw.teacherId ?? ''),
    teacherName: raw.teacherName ?? 'Giảng viên IELTS',
    title: String(raw.title ?? ''),
    description: String(raw.description ?? ''),
    difficultyLevel: (raw.difficultyLevel as DifficultyLevel) ?? 'INTERMEDIATE',
    estimatedDuration: num(raw.estimatedDuration, 0),
    passThreshold: num(raw.passThreshold, 6.0),
    active: raw.active !== false,
    publishedAt: raw.publishedAt ?? null,
    createdAt: raw.createdAt ?? new Date().toISOString(),
    priceVnd: num(raw.priceVnd, 0),
    originalPriceVnd: num(raw.originalPriceVnd, 0),
    featured: Boolean(raw.featured),
    thumbnailUrl: raw.thumbnailUrl ?? null,
  }
}

export function adaptMyCourse(raw: RawRecord): MyCourse {
  return {
    courseId: String(raw.courseId),
    title: String(raw.title ?? ''),
    difficultyLevel: (raw.difficultyLevel as DifficultyLevel) ?? 'INTERMEDIATE',
    passThreshold: num(raw.passThreshold, 6.0),
    progressPercentage: num(raw.progressPercentage, 0),
    completedLessons: num(raw.completedLessons, 0),
    totalLessons: num(raw.totalLessons, 0),
    finalExamScore: optNum(raw.finalExamScore),
    passed: raw.passed ?? null,
    enrollmentDate: raw.enrollmentDate ?? new Date().toISOString(),
    completionDate: raw.completionDate ?? null,
  }
}

export function adaptCourseDetail(raw: RawRecord): CourseDetail {
  const sections = Array.isArray(raw.sections)
    ? raw.sections
        .map((s: RawRecord) => ({
          id: String(s.id),
          skillType: s.skillType ?? null,
          title: String(s.title ?? ''),
          description: String(s.description ?? ''),
          ordering: num(s.ordering, 0),
          lessons: Array.isArray(s.lessons)
            ? s.lessons
                .map((l: RawRecord) => ({
                  id: String(l.id),
                  title: String(l.title ?? ''),
                  lessonType: l.lessonType ?? 'DOCUMENT',
                  videoUrl: l.videoUrl ?? null,
                  videoDuration: optNum(l.videoDuration),
                  documentUrl: l.documentUrl ?? null,
                  ordering: num(l.ordering, 0),
                  progressStatus: l.progressStatus ?? 'NOT_STARTED',
                }))
                .sort((a: { ordering: number }, b: { ordering: number }) => a.ordering - b.ordering)
            : [],
        }))
        .sort((a: { ordering: number }, b: { ordering: number }) => a.ordering - b.ordering)
    : []

  const enroll = raw.enrollment
    ? {
        id: String(raw.enrollment.id),
        progressPercentage: num(raw.enrollment.progressPercentage, 0),
        finalExamScore: optNum(raw.enrollment.finalExamScore),
        passed: raw.enrollment.passed ?? null,
        enrollmentDate: raw.enrollment.enrollmentDate ?? new Date().toISOString(),
        completionDate: raw.enrollment.completionDate ?? null,
      }
    : null

  return {
    id: String(raw.id),
    teacherId: String(raw.teacherId ?? ''),
    teacherName: String(raw.teacherName ?? 'Giảng viên IELTS'),
    title: String(raw.title ?? ''),
    description: String(raw.description ?? ''),
    difficultyLevel: (raw.difficultyLevel as DifficultyLevel) ?? 'INTERMEDIATE',
    estimatedDuration: num(raw.estimatedDuration, 0),
    passThreshold: num(raw.passThreshold, 6.0),
    active: raw.active !== false,
    publishedAt: raw.publishedAt ?? null,
    enrolled: Boolean(raw.enrolled),
    enrollment: enroll,
    completedFlashcardDecks: num(raw.completedFlashcardDecks, 0),
    totalFlashcardDecks: num(raw.totalFlashcardDecks, 0),
    sections,
    priceVnd: num(raw.priceVnd, 0),
    originalPriceVnd: num(raw.originalPriceVnd, 0),
    featured: Boolean(raw.featured),
    thumbnailUrl: raw.thumbnailUrl ?? null,
  }
}

export function adaptExerciseSummary(raw: RawRecord): ExerciseSummary {
  return {
    id: String(raw.id),
    courseId: String(raw.courseId ?? ''),
    sectionId: raw.sectionId ?? null,
    lessonId: raw.lessonId ?? null,
    title: String(raw.title ?? ''),
    exerciseType: raw.exerciseType ?? 'PRACTICE',
    skillType: (raw.skillType as SkillType) ?? 'READING',
    timeLimit: toTimeLimitSeconds(raw.timeLimit),
    maxAttempts: optNum(raw.maxAttempts),
    passingScore: optNum(raw.passingScore),
    mandatory: Boolean(raw.mandatory),
    ordering: num(raw.ordering, 0),
    questionCount: num(raw.questionCount, 0),
    attemptsUsed: num(raw.attemptsUsed, 0),
    bestScore: optNum(raw.bestScore),
  }
}

export function adaptLessonDetail(raw: RawRecord): LessonDetail {
  return {
    id: String(raw.id),
    sectionId: String(raw.sectionId ?? ''),
    courseId: String(raw.courseId ?? ''),
    title: String(raw.title ?? ''),
    lessonType: raw.lessonType ?? 'DOCUMENT',
    videoUrl: raw.videoUrl ?? null,
    videoDuration: optNum(raw.videoDuration),
    documentUrl: raw.documentUrl ?? null,
    ordering: num(raw.ordering, 0),
    progress: raw.progress
      ? {
          id: String(raw.progress.id),
          lessonId: String(raw.progress.lessonId),
          status: raw.progress.status ?? 'NOT_STARTED',
          watchedSeconds: num(raw.progress.watchedSeconds, 0),
          lastPositionSeconds: num(raw.progress.lastPositionSeconds, 0),
          completedAt: raw.progress.completedAt ?? null,
          courseProgressPercentage: num(raw.progress.courseProgressPercentage, 0),
        }
      : null,
    exercises: Array.isArray(raw.exercises) ? raw.exercises.map(adaptExerciseSummary) : [],
  }
}

function buildQuestionRange(numbers: number[], fallback: string): string {
  if (!numbers.length) return fallback
  if (numbers.length === 1) return `Câu ${numbers[0]}`
  return `Câu ${numbers[0]}–${numbers[numbers.length - 1]}`
}

export function adaptExercisePractice(raw: RawRecord): ExercisePractice {
  let runningNum = 1

  const mapQuestion = (q: RawRecord) => ({
    id: String(q.id),
    number: runningNum++,
    questionText: String(q.questionText ?? ''),
    questionType: q.questionType ?? 'MULTIPLE_CHOICE',
    imageUrl: q.imageUrl ?? null,
    audioUrl: q.audioUrl ?? null,
    points: num(q.points, 1),
    ordering: num(q.ordering, 0),
    explanation: q.explanation ?? null,
    options: Array.isArray(q.options)
      ? q.options
          .map((o: RawRecord) => ({
            id: String(o.id),
            optionText: String(o.optionText ?? ''),
            ordering: num(o.ordering, 0),
          }))
          .sort((a: { ordering: number }, b: { ordering: number }) => a.ordering - b.ordering)
      : [],
  })

  const rawGroups: RawRecord[] = Array.isArray(raw.questionGroups)
    ? [...raw.questionGroups].sort((a, b) => num(a.ordering, 0) - num(b.ordering, 0))
    : []

  const groups: QuestionGroup[] = rawGroups.map((g, gi) => {
    const sortedQs = Array.isArray(g.questions)
      ? [...g.questions].sort((a, b) => num(a.ordering, 0) - num(b.ordering, 0)).map(mapQuestion)
      : []
    const nums = sortedQs.map((q) => q.number)
    return {
      id: String(g.id),
      groupTitle: g.groupTitle ?? `Phần ${gi + 1}`,
      groupInstruction: g.groupInstruction ?? null,
      passageReference: g.passageReference ?? null,
      imageUrl: g.imageUrl ?? null,
      questionType: g.questionType ?? sortedQs[0]?.questionType ?? 'MULTIPLE_CHOICE',
      ordering: num(g.ordering, gi + 1),
      questionRange: buildQuestionRange(nums, g.groupTitle ?? `Phần ${gi + 1}`),
      questions: sortedQs,
    }
  })

  if (Array.isArray(raw.ungroupedQuestions) && raw.ungroupedQuestions.length > 0) {
    const sortedUngrouped = [...raw.ungroupedQuestions]
      .sort((a, b) => num(a.ordering, 0) - num(b.ordering, 0))
      .map(mapQuestion)
    const nums = sortedUngrouped.map((q) => q.number)
    groups.push({
      id: `${raw.id}-ungrouped`,
      groupTitle: groups.length ? 'Câu hỏi bổ sung' : 'Danh sách câu hỏi',
      groupInstruction: raw.instruction ?? null,
      passageReference: null,
      imageUrl: null,
      questionType: sortedUngrouped[0]?.questionType ?? 'MULTIPLE_CHOICE',
      ordering: groups.length + 1,
      questionRange: buildQuestionRange(nums, 'Câu hỏi'),
      questions: sortedUngrouped,
    })
  }

  const skill: SkillType = raw.skillType ?? 'READING'
  const firstPrompt = groups[0]?.questions[0]?.questionText ?? ''
  const passageTexts = groups
    .map((g) => g.passageReference?.trim())
    .filter((t): t is string => Boolean(t && t.length > 40))

  let content: ExerciseContent | null = raw.content ?? null
  if (!content) {
    if (skill === 'READING') {
      const sourceText =
        passageTexts.join('\n\n') ||
        (raw.instruction && String(raw.instruction).trim().length > 120
          ? String(raw.instruction).trim()
          : '')
      if (sourceText) {
        content = {
          kind: 'READING',
          title: String(raw.title ?? 'Bài đọc học thuật'),
          paragraphs: sourceText
            .split(/\n\s*\n/)
            .map((p) => p.trim())
            .filter(Boolean),
        }
      }
    } else if (skill === 'LISTENING') {
      content = {
        kind: 'LISTENING',
        title: String(raw.title ?? 'Bài nghe IELTS'),
        transcript: [],
      }
    } else if (skill === 'WRITING') {
      content = {
        kind: 'WRITING',
        taskType: 'TASK_2',
        prompt: String(raw.instruction || firstPrompt || raw.title || ''),
        minWords: 250,
      }
    } else if (skill === 'SPEAKING') {
      content = {
        kind: 'SPEAKING',
        part: 'PART_2',
        prompt: String(raw.instruction || firstPrompt || raw.title || ''),
      }
    }
  }

  return {
    id: String(raw.id),
    courseId: String(raw.courseId ?? ''),
    sectionId: raw.sectionId ?? null,
    lessonId: raw.lessonId ?? null,
    title: String(raw.title ?? ''),
    instruction: String(raw.instruction ?? ''),
    exerciseType: raw.exerciseType ?? 'PRACTICE',
    skillType: skill,
    audioUrl: raw.audioUrl ?? null,
    timeLimit: toTimeLimitSeconds(raw.timeLimit),
    maxAttempts: optNum(raw.maxAttempts),
    passingScore: optNum(raw.passingScore),
    content,
    questionGroups: groups,
  }
}

export function adaptSubmissionSummary(raw: RawRecord): SubmissionSummary {
  return {
    id: String(raw.id),
    exerciseId: String(raw.exerciseId),
    exerciseTitle: String(raw.exerciseTitle ?? ''),
    exerciseType: raw.exerciseType ?? 'PRACTICE',
    skillType: raw.skillType ?? 'READING',
    attemptNumber: num(raw.attemptNumber, 1),
    score: optNum(raw.score),
    maxScore: optNum(raw.maxScore),
    aiScore: optNum(raw.aiScore),
    gradingMethod: raw.gradingMethod ?? 'AUTO',
    status: raw.status ?? 'GRADED',
    submittedAt: raw.submittedAt ?? new Date().toISOString(),
    gradedAt: raw.gradedAt ?? null,
    timeSpentSeconds: optNum(raw.timeSpentSeconds) ?? undefined,
  }
}

function adaptCriteria(rawCriteria: unknown): CriterionFeedback[] | undefined {
  if (!Array.isArray(rawCriteria)) return undefined
  return rawCriteria.map((item: RawRecord) => {
    const id = String(item.criterion_id ?? item.criterionId ?? item.id ?? 'CR')
    const evidence = Array.isArray(item.evidence)
      ? item.evidence.map((ev: RawRecord) => ({
          errorType: String(ev.error_type ?? ev.errorType ?? 'Gợi ý'),
          quote: String(ev.quote ?? ''),
          suggestion: String(ev.comment ?? ev.suggestion ?? ''),
        }))
      : []
    return {
      id,
      name: CRITERION_LABELS[id] ?? id,
      band: num(item.band, 0),
      comment: String(item.feedback ?? item.comment ?? ''),
      evidence,
    }
  })
}

export function adaptSubmissionDetail(raw: RawRecord): SubmissionDetail {
  const answers = Array.isArray(raw.answers)
    ? raw.answers.map((a: RawRecord) => ({
        questionId: String(a.questionId),
        questionText: String(a.questionText ?? ''),
        questionType: a.questionType ?? 'MULTIPLE_CHOICE',
        answerText: a.answerText ?? null,
        selectedOptions: Array.isArray(a.selectedOptions) ? a.selectedOptions.map(String) : [],
        selectedOptionTexts: Array.isArray(a.selectedOptionTexts)
          ? a.selectedOptionTexts.map(String)
          : [],
        mediaUrl: a.mediaUrl ?? null,
        correct: a.correct ?? null,
        pointsEarned: optNum(a.pointsEarned),
        aiPoints: optNum(a.aiPoints),
        aiFeedback: a.aiFeedback ?? null,
        explanation: a.explanation ?? null,
        correctOptionTexts: Array.isArray(a.correctOptionTexts)
          ? a.correctOptionTexts.map(String)
          : [],
        _aiMeta: a.aiEvaluationMeta as RawRecord | undefined,
      }))
    : []

  const firstAnswer = answers[0]
  const meta = firstAnswer?._aiMeta
  const skill: SkillType = raw.skillType ?? 'READING'
  const strengths = Array.isArray(meta?.strengths) ? meta.strengths.map(String) : undefined
  const improvements = Array.isArray(meta?.improvements)
    ? meta.improvements.map(String)
    : undefined
  const upgradedVersion =
    typeof meta?.upgraded_version === 'string' && meta.upgraded_version.trim()
      ? meta.upgraded_version.trim()
      : undefined
  const sampleAnswer =
    typeof meta?.sample_answer === 'string' && meta.sample_answer.trim()
      ? meta.sample_answer.trim()
      : undefined

  return {
    id: String(raw.id),
    userId: String(raw.userId),
    exerciseId: String(raw.exerciseId),
    exerciseTitle: String(raw.exerciseTitle ?? ''),
    exerciseType: raw.exerciseType ?? 'PRACTICE',
    skillType: skill,
    attemptNumber: num(raw.attemptNumber, 1),
    score: optNum(raw.score),
    maxScore: optNum(raw.maxScore),
    aiScore: optNum(raw.aiScore),
    aiFeedback: raw.aiFeedback ?? null,
    gradingMethod: raw.gradingMethod ?? 'AUTO',
    status: raw.status ?? 'GRADED',
    submittedAt: raw.submittedAt ?? new Date().toISOString(),
    gradedAt: raw.gradedAt ?? null,
    timeSpentSeconds: optNum(raw.timeSpentSeconds) ?? undefined,
    essayText: skill === 'WRITING' ? firstAnswer?.answerText ?? undefined : undefined,
    wordCount:
      skill === 'WRITING' && firstAnswer?.answerText
        ? countWords(firstAnswer.answerText)
        : undefined,
    transcript: skill === 'SPEAKING' ? firstAnswer?.answerText ?? undefined : undefined,
    durationSec: skill === 'SPEAKING' ? optNum(meta?.duration_sec) ?? undefined : undefined,
    mediaUrl: firstAnswer?.mediaUrl ?? null,
    summary: (meta?.summary as string | undefined) ?? raw.aiFeedback ?? undefined,
    strengths,
    improvements,
    upgradedVersion,
    sampleAnswer,
    criteria: adaptCriteria(meta?.criteria),
    appealStatus: raw.appealStatus ?? 'NONE',
    appealReason: raw.appealReason ?? null,
    appealedAt: raw.appealedAt ?? null,
    teacherOverrideScore: optNum(raw.teacherOverrideScore),
    teacherReviewNote: raw.teacherReviewNote ?? null,
    reviewedBy: raw.reviewedBy ?? null,
    reviewedAt: raw.reviewedAt ?? null,
    answers: answers.map(({ _aiMeta: _, ...clean }) => clean),
  }
}

export function adaptFinalExamStatus(raw: RawRecord): FinalExamStatus {
  return {
    courseId: String(raw.courseId),
    exercise: raw.exercise ? adaptExerciseSummary(raw.exercise) : null,
    enrolled: Boolean(raw.enrolled),
    eligible: Boolean(raw.eligible),
    completedLessons: num(raw.completedLessons, 0),
    totalLessons: num(raw.totalLessons, 0),
    remainingLessons: num(raw.remainingLessons, 0),
    attemptsUsed: num(raw.attemptsUsed, 0),
    maxAttempts: optNum(raw.maxAttempts),
    passThreshold: optNum(raw.passThreshold),
    bestScore: optNum(raw.bestScore),
    passed: Boolean(raw.passed),
    activeSession: raw.activeSession ? adaptFinalExamSession(raw.activeSession) : null,
  }
}

export function adaptFinalExamSession(raw: RawRecord): FinalExamSession {
  return {
    sessionId: String(raw.sessionId),
    courseId: String(raw.courseId),
    exerciseId: String(raw.exerciseId),
    startedAt: raw.startedAt ?? new Date().toISOString(),
    expiresAt: raw.expiresAt ?? new Date().toISOString(),
    remainingSeconds: num(raw.remainingSeconds, 1800),
    practice: adaptExercisePractice(raw.practice ?? {}),
  }
}
