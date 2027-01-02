import axios from 'axios'
import { DEMO_ACCOUNTS, mockDb } from '@/mocks/mockDb'
import { mockFlashcards } from '@/mocks/mockFlashcards'
import { useAuthStore } from '@/stores/auth'
import {
  adaptCourse,
  adaptCourseDetail,
  adaptExercisePractice,
  adaptExerciseSummary,
  adaptFinalExamSession,
  adaptFinalExamStatus,
  adaptLessonDetail,
  adaptMyCourse,
  adaptSubmissionDetail,
  adaptSubmissionSummary,
  adaptUserProfile,
} from './adapters'
import type {
  AdminRevenueResponse,
  AdminUserItem,
  Answers,
  AuthProvider,
  CertificateItem,
  CertificateVerifyResponse,
  Course,
  CourseDetail,
  CourseReviewsResponse,
  CreateCoursePayload,
  CreateExercisePayload,
  CreateLessonPayload,
  CreateSectionPayload,
  DeckScope,
  DifficultyLevel,
  DiscussionItem,
  ExercisePractice,
  ExerciseSummary,
  FinalExamSession,
  FinalExamStatus,
  FlashcardDeckDetail,
  FlashcardDeckSummary,
  FlashcardItem,
  FlashcardQuiz,
  FlashcardQuizResult,
  FlashcardQuizType,
  FlashcardRating,
  FlashcardTopicSummary,
  ForgotPasswordResponse,
  LessonDetail,
  LessonProgress,
  LessonProgressStatus,
  MediaUploadResponse,
  MyCourse,
  MyEngagementSummary,
  MyLearningAnalytics,
  NotificationItem,
  NotificationListResponse,
  OAuthProviderStatus,
  OrderItem,
  OrderType,
  PaymentMethod,
  PlacementAttemptItem,
  PlansOverviewResponse,
  PlanTier,
  PublicCatalogResponse,
  ReviewItem,
  Role,
  SaveFlashcardDeckPayload,
  SaveFlashcardPayload,
  SessionEngagementPayload,
  SessionFeedbackPayload,
  SessionFeedbackResult,
  StudySession,
  SubmissionDetail,
  SubmissionSummary,
  SystemHealthStatus,
  TeacherAnalytics,
  UpdateCoursePayload,
  UpdateProfilePayload,
  User,
  ExerciseManageDetail,
  VocabLookupItem,
  VocabLookupPayload,
  VocabSummary,
  VoucherItem,
  VoucherValidationResult,
} from './types'

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1'
const API_ORIGIN = /^https?:\/\//i.test(API_BASE_URL)
  ? API_BASE_URL.replace(/\/api\/v1\/?$/i, '')
  : ''

const PLACEHOLDER_HOST_RE = /^https?:\/\/([^/]+\.local|example\.com|cdn\.example\.com)(\/|$)/i

export function isPlaceholderMediaUrl(url?: string | null): boolean {
  if (!url) return false
  return PLACEHOLDER_HOST_RE.test(url.trim())
}

export function resolveMediaUrl(url?: string | null): string | undefined {
  if (!url) return undefined
  const clean = url.trim()
  if (!clean || isPlaceholderMediaUrl(clean)) return undefined
  if (/^(https?:|data:|blob:)/i.test(clean)) return clean
  if (clean.startsWith('/api/') && API_ORIGIN) {
    return `${API_ORIGIN}${clean}`
  }
  return clean
}

export interface BackendWakeStatus {
  waking: boolean
  startedAt: number | null
  attempt: number
}

let backendConfirmedAwake = false
let backendWakingState: BackendWakeStatus = { waking: false, startedAt: null, attempt: 0 }
let healthCheckPromise: Promise<boolean> | null = null
let slowWarmupTimer: number | null = null
let inFlightRequests = 0

function emitBackendStatus(next: BackendWakeStatus) {
  const prev = backendWakingState
  backendWakingState = next
  if (
    typeof window !== 'undefined' &&
    (prev.waking !== next.waking || prev.attempt !== next.attempt)
  ) {
    window.dispatchEvent(new CustomEvent<BackendWakeStatus>('backend:status', { detail: next }))
    if (prev.waking && !next.waking) {
      window.dispatchEvent(new CustomEvent('backend:ready'))
    }
  }
}

export function getBackendWakeStatus(): BackendWakeStatus {
  return backendWakingState
}

function markBackendWaking(attempt = 1) {
  if (USE_MOCK) return
  emitBackendStatus({
    waking: true,
    startedAt: backendWakingState.startedAt ?? Date.now(),
    attempt: Math.max(backendWakingState.attempt, attempt),
  })
}

function markBackendReady() {
  backendConfirmedAwake = true
  if (slowWarmupTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(slowWarmupTimer)
    slowWarmupTimer = null
  }
  if (backendWakingState.waking) {
    emitBackendStatus({ waking: false, startedAt: null, attempt: 0 })
  }
}

export function isTransientBackendError(err: unknown): boolean {
  if (!axios.isAxiosError(err)) return false
  if (err.code === 'ERR_CANCELED') return false
  const status = err.response?.status
  return !err.response || status === 502 || status === 503 || status === 504 || status === 522 || status === 524
}

export async function pingBackendHealth(timeoutMs = 20_000): Promise<boolean> {
  if (USE_MOCK) {
    markBackendReady()
    return true
  }
  if (healthCheckPromise) return healthCheckPromise
  const healthUrl = API_ORIGIN ? `${API_ORIGIN}/actuator/health` : '/actuator/health'
  healthCheckPromise = (async () => {
    const controller = new AbortController()
    const timer = typeof window !== 'undefined' ? window.setTimeout(() => controller.abort(), timeoutMs) : null
    try {
      const res = await fetch(healthUrl, {
        method: 'GET',
        mode: 'cors',
        cache: 'no-store',
        signal: controller.signal,
      })
      if (res.ok) {
        markBackendReady()
        return true
      }
      return false
    } catch {
      return false
    } finally {
      if (timer !== null && typeof window !== 'undefined') window.clearTimeout(timer)
      healthCheckPromise = null
    }
  })()
  return healthCheckPromise
}

let warmupStarted = false
export function warmupBackend(): void {
  if (USE_MOCK || warmupStarted || !API_ORIGIN) return
  warmupStarted = true
  void pingBackendHealth(90_000)
}

const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 95_000,
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
  },
})

const RETRYABLE_POST_PATHS = new Set([
  '/auth/login',
  '/auth/oauth/exchange',
  '/commerce/vouchers/validate',
])
const RETRY_DELAYS_MS = [2_000, 3_500, 5_000, 7_000, 9_000, 11_000]

function canRetryRequest(method: string, url: string): boolean {
  if (method === 'get' || method === 'head') return true
  if (method === 'post') {
    const normalized = url.split('?')[0]
    return RETRYABLE_POST_PATHS.has(normalized)
  }
  return false
}

http.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`
  }
  inFlightRequests += 1
  if (!USE_MOCK && !backendConfirmedAwake && slowWarmupTimer === null && typeof window !== 'undefined') {
    slowWarmupTimer = window.setTimeout(() => {
      slowWarmupTimer = null
      if (!backendConfirmedAwake && inFlightRequests > 0) {
        markBackendWaking(1)
      }
    }, 4_500)
  }
  return config
})

http.interceptors.response.use(
  (res) => {
    inFlightRequests = Math.max(0, inFlightRequests - 1)
    markBackendReady()
    return res
  },
  async (err) => {
    inFlightRequests = Math.max(0, inFlightRequests - 1)
    if (axios.isAxiosError(err)) {
      const status = err.response?.status
      const cfg = err.config as (typeof err.config & { _retryCount?: number }) | undefined
      const method = (cfg?.method ?? 'get').toLowerCase()
      const url = cfg?.url ?? ''
      const isTransient = isTransientBackendError(err)

      if (isTransient) {
        const nextAttempt = (cfg?._retryCount ?? 0) + 1
        markBackendWaking(nextAttempt)
        if (cfg && canRetryRequest(method, url) && nextAttempt <= RETRY_DELAYS_MS.length) {
          cfg._retryCount = nextAttempt
          const delayMs = RETRY_DELAYS_MS[nextAttempt - 1] ?? 10_000
          await sleep(delayMs)
          return http.request(cfg)
        }
      } else if (status) {
        // Any real Spring Boot HTTP response (400/401/403/404/429...) proves backend is awake
        markBackendReady()
      }

      if (status === 401) {
        if (!url.includes('/auth/login') && useAuthStore.getState().accessToken) {
          useAuthStore.getState().logout()
        }
      }
    }
    return Promise.reject(err)
  },
)

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

export function errorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string; error?: string } | undefined
    if (data?.message) return data.message
    if (data?.error) return data.error
    const status = err.response?.status
    if (status === 401) return 'Email hoặc mật khẩu không đúng.'
    if (status === 403) return 'Bạn không có quyền thực hiện thao tác này.'
    if (status === 404) return 'Không tìm thấy dữ liệu yêu cầu.'
    if (status === 429) return 'Bạn gửi yêu cầu quá nhanh. Vui lòng chờ giây lát rồi thử lại.'
    if (isTransientBackendError(err)) {
      return 'Máy chủ đang khởi động lại sau thời gian nghỉ (Render Free cần khoảng 30–75 giây). Hệ thống sẽ tự động tải lại ngay khi sẵn sàng.'
    }
    return err.message || 'Không thể kết nối tới máy chủ Backend.'
  }
  if (err instanceof Error) return err.message
  return 'Đã có lỗi xảy ra. Vui lòng thử lại.'
}

function unwrap<T>(res: { data: { data: T } }): T {
  return res.data.data
}

export const api = {
  async login(input: { account: string; password: string }): Promise<{ user: User; accessToken: string }> {
    if (USE_MOCK) {
      await sleep(220)
      const res = mockDb.login(input.account, input.password)
      return { user: res.user, accessToken: res.basicToken }
    }
    const email = input.account.trim().toLowerCase()
    const raw = unwrap<{ accessToken: string; user: Record<string, unknown> }>(
      await http.post('/auth/login', { email, password: input.password }),
    )
    return { user: adaptUserProfile(raw.user), accessToken: raw.accessToken }
  },

  async me(): Promise<User> {
    if (USE_MOCK) {
      await sleep(80)
      return useAuthStore.getState().user ?? DEMO_ACCOUNTS.STUDENT.user
    }
    const raw = unwrap<Record<string, unknown>>(await http.get('/auth/me'))
    return adaptUserProfile(raw)
  },

  async register(input: {
    fullName: string
    email: string
    password: string
  }): Promise<{ user: User; accessToken: string | null }> {
    if (USE_MOCK) {
      await sleep(220)
      return {
        user: {
          ...DEMO_ACCOUNTS.STUDENT.user,
          id: `u-${Date.now()}`,
          fullName: input.fullName.trim(),
          email: input.email.trim().toLowerCase(),
          username: input.email.split('@')[0],
        },
        accessToken: `mock-jwt-${Date.now()}`,
      }
    }
    const raw = unwrap<{ accessToken: string | null; user: Record<string, unknown> }>(
      await http.post('/auth/register', {
        fullName: input.fullName.trim(),
        email: input.email.trim().toLowerCase(),
        password: input.password,
      }),
    )
    return { user: adaptUserProfile(raw.user), accessToken: raw.accessToken ?? null }
  },

  async verifyEmail(payload: {
    email: string
    otpCode: string
  }): Promise<{ user: User; accessToken: string }> {
    const raw = unwrap<{ accessToken: string; user: Record<string, unknown> }>(
      await http.post('/auth/verify-email', payload),
    )
    return { user: adaptUserProfile(raw.user), accessToken: raw.accessToken }
  },

  async resendVerification(email: string): Promise<void> {
    await http.post('/auth/resend-verification', { email })
  },

  async listCourses(params?: {
    difficultyLevel?: DifficultyLevel
    keyword?: string
  }): Promise<Course[]> {
    if (USE_MOCK) {
      await sleep(160)
      return mockDb.listCourses().filter((c) => {
        if (params?.difficultyLevel && c.difficultyLevel !== params.difficultyLevel) return false
        if (params?.keyword) {
          const q = params.keyword.toLowerCase()
          return c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
        }
        return true
      })
    }
    const list = unwrap<Record<string, unknown>[]>(await http.get('/courses', { params }))
    return (list ?? []).map(adaptCourse)
  },

  async getMyCourses(): Promise<MyCourse[]> {
    if (USE_MOCK) {
      await sleep(150)
      return mockDb.getMyCourses()
    }
    const list = unwrap<Record<string, unknown>[]>(await http.get('/courses/my'))
    return (list ?? []).map(adaptMyCourse)
  },

  async getCourseDetail(courseId: string): Promise<CourseDetail> {
    if (USE_MOCK) {
      await sleep(160)
      return mockDb.getCourseDetail(courseId)
    }
    return adaptCourseDetail(unwrap<Record<string, unknown>>(await http.get(`/courses/${courseId}/detail`)))
  },

  async enrollCourse(courseId: string) {
    if (USE_MOCK) {
      await sleep(200)
      return mockDb.enrollCourse(courseId)
    }
    return unwrap(await http.post(`/courses/${courseId}/enroll`))
  },

  async listExercises(params?: { courseId?: string; lessonId?: string }): Promise<ExerciseSummary[]> {
    if (USE_MOCK) {
      await sleep(150)
      return mockDb.listExercises(params)
    }
    const list = unwrap<Record<string, unknown>[]>(
      await http.get('/exercises', { params: { ...params, page: 0, size: 100 } }),
    )
    return (list ?? []).map(adaptExerciseSummary)
  },

  async getSectionExercises(sectionId: string): Promise<ExerciseSummary[]> {
    if (USE_MOCK) {
      await sleep(140)
      return mockDb.getSectionExercises(sectionId)
    }
    const list = unwrap<Record<string, unknown>[]>(await http.get(`/sections/${sectionId}/exercises`))
    return (list ?? []).map(adaptExerciseSummary)
  },

  async getLesson(lessonId: string): Promise<LessonDetail> {
    if (USE_MOCK) {
      await sleep(150)
      return mockDb.getLessonDetail(lessonId)
    }
    return adaptLessonDetail(unwrap<Record<string, unknown>>(await http.get(`/lessons/${lessonId}`)))
  },

  async updateLessonProgress(
    lessonId: string,
    status: LessonProgressStatus,
    watchedSeconds?: number,
    lastPositionSeconds?: number,
  ): Promise<LessonProgress> {
    if (USE_MOCK) {
      await sleep(150)
      return mockDb.updateLessonProgress(lessonId, status)
    }
    const safeWatched =
      typeof watchedSeconds === 'number' && Number.isFinite(watchedSeconds) && watchedSeconds >= 0
        ? Math.round(watchedSeconds)
        : status === 'COMPLETED'
          ? 60
          : 0
    const safePos =
      typeof lastPositionSeconds === 'number' &&
      Number.isFinite(lastPositionSeconds) &&
      lastPositionSeconds >= 0
        ? Math.round(lastPositionSeconds)
        : 0
    return unwrap(
      await http.put(`/lessons/${lessonId}/progress`, {
        status,
        watchedSeconds: safeWatched,
        lastPositionSeconds: safePos,
      }),
    )
  },

  async getExercisePractice(exerciseId: string): Promise<ExercisePractice> {
    if (USE_MOCK) {
      await sleep(180)
      return mockDb.getExercisePractice(exerciseId)
    }
    return adaptExercisePractice(
      unwrap<Record<string, unknown>>(await http.get(`/exercises/${exerciseId}/practice`)),
    )
  },

  async submitObjective(
    exerciseId: string,
    answers: Answers,
    timeSpentSeconds: number,
  ): Promise<{ submissionId: string }> {
    if (USE_MOCK) {
      await sleep(300)
      const sub = mockDb.submitObjective(exerciseId, answers, timeSpentSeconds)
      return { submissionId: sub.id }
    }
    return unwrap<{ submissionId: string }>(
      await http.post(`/exercises/${exerciseId}/submit`, {
        answers,
        timeSpentSeconds,
      }),
    )
  },

  async submitWriting(
    exerciseId: string,
    essay: string,
    timeSpentSeconds: number,
  ): Promise<{ submissionId: string }> {
    if (USE_MOCK) {
      await sleep(1200)
      const sub = mockDb.submitWriting(exerciseId, essay, timeSpentSeconds)
      return { submissionId: sub.id }
    }
    return unwrap<{ submissionId: string }>(
      await http.post(`/exercises/${exerciseId}/submit/writing`, {
        essay,
        timeSpentSeconds,
      }),
    )
  },

  async getMe(): Promise<User> {
    if (USE_MOCK) {
      const cur = useAuthStore.getState().user
      if (!cur) throw new Error('Chưa đăng nhập')
      return cur
    }
    return adaptUserProfile(unwrap<Record<string, unknown>>(await http.get('/auth/me')))
  },

  async updateProfile(input: UpdateProfilePayload): Promise<User> {
    if (USE_MOCK) {
      await sleep(150)
      const cur = useAuthStore.getState().user
      return {
        ...(cur ?? {
          id: 'mock',
          email: '',
          username: '',
          role: 'STUDENT' as Role,
        }),
        fullName: input.fullName,
        avatarUrl: input.avatarUrl ?? cur?.avatarUrl ?? null,
        phone: input.phone ?? cur?.phone,
        targetBand: input.targetBand ?? cur?.targetBand,
        currentLevel: input.currentLevel ?? cur?.currentLevel,
        qualification: input.qualification ?? cur?.qualification,
        bio: input.bio ?? cur?.bio,
      }
    }
    return adaptUserProfile(
      unwrap<Record<string, unknown>>(await http.put('/auth/me', input)),
    )
  },

  async changePassword(input: { currentPassword: string; newPassword: string }): Promise<void> {
    if (USE_MOCK) {
      await sleep(150)
      return
    }
    await http.post('/auth/change-password', input)
  },

  async checkQuizAnswer(
    exerciseId: string,
    questionId: string,
    answer: unknown,
  ): Promise<{
    questionId: string
    correct: boolean
    explanation: string | null
    correctOptionTexts: string[]
  }> {
    return unwrap(
      await http.post(`/exercises/${exerciseId}/questions/${questionId}/check`, { answer }),
    )
  },

  async submitSpeaking(
    exerciseId: string,
    audio: Blob | null,
    durationSec: number,
    transcript?: string,
  ): Promise<{ submissionId: string }> {
    if (USE_MOCK) {
      await sleep(1200)
      const sub = mockDb.submitSpeaking(exerciseId, durationSec)
      return { submissionId: sub.id }
    }
    const resolveAudioFilename = (blob: Blob): string => {
      if (blob instanceof File && blob.name && /\.[a-z0-9]+$/i.test(blob.name)) {
        return blob.name
      }
      const mime = (blob.type || '').toLowerCase()
      if (mime.includes('mp4') || mime.includes('m4a')) return 'speaking.m4a'
      if (mime.includes('mpeg') || mime.includes('mp3')) return 'speaking.mp3'
      if (mime.includes('wav')) return 'speaking.wav'
      if (mime.includes('ogg')) return 'speaking.ogg'
      if (mime.includes('flac')) return 'speaking.flac'
      if (mime.includes('aac')) return 'speaking.aac'
      return 'speaking.webm'
    }
    const form = new FormData()
    if (audio) {
      form.append('audio', audio, resolveAudioFilename(audio))
    }
    form.append('timeSpentSeconds', String(Math.round(durationSec)))
    if (transcript && transcript.trim().length > 0) {
      form.append('transcript', transcript.trim())
    }
    return unwrap<{ submissionId: string }>(
      await http.post(`/exercises/${exerciseId}/submit/speaking`, form),
    )
  },

  async listMySubmissions(): Promise<SubmissionSummary[]> {
    if (USE_MOCK) {
      await sleep(150)
      return mockDb.listMySubmissions()
    }
    const list = unwrap<Record<string, unknown>[]>(await http.get('/submissions/me'))
    return (list ?? []).map(adaptSubmissionSummary)
  },

  async getSubmissionDetail(submissionId: string): Promise<SubmissionDetail> {
    if (USE_MOCK) {
      await sleep(150)
      return mockDb.getSubmissionDetail(submissionId)
    }
    return adaptSubmissionDetail(
      unwrap<Record<string, unknown>>(await http.get(`/submissions/${submissionId}`)),
    )
  },

  async fetchSpeakingAudioBlob(submissionId: string): Promise<Blob> {
    const res = await http.get<Blob>(`/submissions/${submissionId}/audio`, {
      responseType: 'blob',
    })
    return res.data
  },

  async appealSubmission(submissionId: string, reason: string): Promise<SubmissionDetail> {
    if (USE_MOCK) {
      await sleep(150)
      const detail = mockDb.getSubmissionDetail(submissionId)
      return {
        ...detail,
        appealStatus: 'PENDING',
        appealReason: reason,
        appealedAt: new Date().toISOString(),
      }
    }
    return adaptSubmissionDetail(
      unwrap<Record<string, unknown>>(
        await http.post(`/submissions/${submissionId}/appeal`, { reason }),
      ),
    )
  },

  async reviewSubmission(
    submissionId: string,
    payload: { overrideScore?: number | null; reviewNote: string },
  ): Promise<SubmissionDetail> {
    if (USE_MOCK) {
      await sleep(150)
      const detail = mockDb.getSubmissionDetail(submissionId)
      return {
        ...detail,
        appealStatus: 'RESOLVED',
        teacherOverrideScore: payload.overrideScore ?? detail.aiScore ?? detail.score,
        teacherReviewNote: payload.reviewNote,
        reviewedAt: new Date().toISOString(),
      }
    }
    return adaptSubmissionDetail(
      unwrap<Record<string, unknown>>(
        await http.post(`/teacher/submissions/${submissionId}/review`, payload),
      ),
    )
  },

  async getMyLearningAnalytics(): Promise<MyLearningAnalytics> {
    const empty: MyLearningAnalytics = {
      currentStreakDays: 0,
      longestStreakDays: 0,
      totalActiveDays: 0,
      last7Days: [],
      questionTypeStats: [],
    }
    if (USE_MOCK) {
      await sleep(100)
      return empty
    }
    try {
      return unwrap<MyLearningAnalytics>(await http.get('/submissions/me/analytics'))
    } catch (err) {
      if (isTransientBackendError(err)) throw err
      return empty
    }
  },

  async getFinalExamStatus(courseId: string): Promise<FinalExamStatus> {
    if (USE_MOCK) {
      await sleep(150)
      return mockDb.getFinalExamStatus(courseId)
    }
    return adaptFinalExamStatus(
      unwrap<Record<string, unknown>>(await http.get(`/courses/${courseId}/final-exam`)),
    )
  },

  async startFinalExam(courseId: string): Promise<FinalExamSession> {
    if (USE_MOCK) {
      await sleep(220)
      const status = mockDb.getFinalExamStatus(courseId)
      if (!status.exercise) throw new Error('Khóa học chưa có bài thi cuối khóa.')
      const practice = mockDb.getExercisePractice(status.exercise.id)
      return {
        sessionId: `fs-${Date.now()}`,
        courseId,
        exerciseId: practice.id,
        startedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + (practice.timeLimit ?? 1800) * 1000).toISOString(),
        remainingSeconds: practice.timeLimit ?? 1800,
        practice,
      }
    }
    return adaptFinalExamSession(
      unwrap<Record<string, unknown>>(await http.post(`/courses/${courseId}/final-exam/start`)),
    )
  },

  // Teacher & Admin endpoints
  async createCourse(payload: CreateCoursePayload): Promise<Course> {
    if (USE_MOCK) {
      await sleep(220)
      return mockDb.createCourse(payload)
    }
    return adaptCourse(unwrap<Record<string, unknown>>(await http.post('/courses', payload)))
  },

  async updateCourse(courseId: string, payload: UpdateCoursePayload): Promise<Course> {
    if (USE_MOCK) {
      await sleep(200)
      return {
        id: courseId,
        teacherId: useAuthStore.getState().user?.id ?? '',
        title: payload.title,
        description: payload.description ?? '',
        difficultyLevel: payload.difficultyLevel ?? 'INTERMEDIATE',
        estimatedDuration: payload.estimatedDuration ?? 20,
        passThreshold: payload.passThreshold ?? 6.0,
        active: payload.active ?? true,
        publishedAt: payload.active === false ? null : new Date().toISOString(),
        createdAt: new Date().toISOString(),
      }
    }
    return adaptCourse(
      unwrap<Record<string, unknown>>(await http.put(`/courses/${courseId}`, payload)),
    )
  },

  async deleteCourse(courseId: string): Promise<void> {
    if (USE_MOCK) {
      await sleep(180)
      mockDb.deleteCourse(courseId)
      return
    }
    await http.delete(`/courses/${courseId}`)
  },

  async createSection(courseId: string, payload: CreateSectionPayload) {
    if (USE_MOCK) {
      await sleep(200)
      return mockDb.createSection(courseId, payload)
    }
    return unwrap(await http.post(`/courses/${courseId}/sections`, payload))
  },

  async createLesson(sectionId: string, payload: CreateLessonPayload) {
    if (USE_MOCK) {
      await sleep(200)
      return mockDb.createLesson(sectionId, payload)
    }
    return unwrap(await http.post(`/sections/${sectionId}/lessons`, payload))
  },

  async deleteLesson(lessonId: string): Promise<void> {
    if (USE_MOCK) {
      await sleep(150)
      mockDb.deleteLesson(lessonId)
      return
    }
    await http.delete(`/lessons/${lessonId}`)
  },

  async createExercise(payload: CreateExercisePayload): Promise<ExerciseSummary> {
    if (USE_MOCK) {
      await sleep(240)
      return mockDb.createExercise(payload)
    }
    const { content: _unused, ...bePayload } = payload
    return adaptExerciseSummary(
      unwrap<Record<string, unknown>>(await http.post('/exercises', bePayload)),
    )
  },

  async getExerciseForManage(exerciseId: string): Promise<ExerciseManageDetail> {
    return unwrap<ExerciseManageDetail>(await http.get(`/exercises/${exerciseId}/manage`))
  },

  async updateExercise(
    exerciseId: string,
    payload: CreateExercisePayload,
  ): Promise<ExerciseSummary> {
    const { content: _unused, ...bePayload } = payload
    return adaptExerciseSummary(
      unwrap<Record<string, unknown>>(await http.put(`/exercises/${exerciseId}`, bePayload)),
    )
  },

  async deleteExercise(exerciseId: string): Promise<void> {
    if (USE_MOCK) {
      await sleep(150)
      return
    }
    await http.delete(`/exercises/${exerciseId}`)
  },

  async getTeacherAnalytics(courseId?: string): Promise<TeacherAnalytics> {
    if (USE_MOCK) {
      await sleep(160)
      return {
        summary: {
          totalCourses: 0,
          totalEnrolledStudents: 0,
          totalStudySessions: 0,
          avgFocusScore: null,
          avgSatisfactionIndex: null,
          totalDistractions: 0,
          totalSubmissions: 0,
          avgAiBand: null,
          pendingAppealsCount: 0,
        },
        sentimentCounts: { positive: 0, neutral: 0, negative: 0 },
        courseStats: [],
        lessonStats: [],
        recentSessions: [],
        recentSubmissions: [],
      }
    }
    return unwrap<TeacherAnalytics>(
      await http.get('/teacher/analytics', {
        params: courseId ? { courseId } : undefined,
      }),
    )
  },

  // Admin user management
  async listAdminUsers(): Promise<AdminUserItem[]> {
    if (USE_MOCK) {
      await sleep(150)
      return mockDb.listAdminUsers()
    }
    return unwrap<AdminUserItem[]>(await http.get('/admin/users'))
  },

  async createAdminUser(input: { fullName: string; email: string; role: Role; password?: string }) {
    if (USE_MOCK) {
      await sleep(180)
      return mockDb.createAdminUser(input)
    }
    return unwrap<AdminUserItem>(
      await http.post('/admin/users', {
        fullName: input.fullName,
        email: input.email,
        role: input.role,
        password: input.password || 'ChangeMe123!',
      }),
    )
  },

  async toggleUserActive(userId: string) {
    if (USE_MOCK) {
      await sleep(150)
      return mockDb.toggleUserActive(userId)
    }
    return unwrap<AdminUserItem>(await http.patch(`/admin/users/${userId}/active`))
  },

  async getSystemHealth(): Promise<SystemHealthStatus> {
    if (USE_MOCK) {
      await sleep(100)
      return {
        checkedAt: new Date().toISOString(),
        services: [
          {
            name: 'Core LMS Backend',
            endpoint: 'Mock Mode',
            status: 'UP',
            latencyMs: 1,
            detail: 'Đang chạy chế độ Demo Mock',
          },
        ],
      }
    }
    return unwrap<SystemHealthStatus>(await http.get('/admin/system-health'))
  },
  async getMyEngagementSummary(): Promise<MyEngagementSummary> {
    if (USE_MOCK) {
      await sleep(100)
      return {
        totalSessions: 0,
        totalStudySeconds: 0,
        avgFocusScore: null,
        avgSatisfactionIndex: null,
        totalDistractions: 0,
        recentSessions: [],
      }
    }
    try {
      return unwrap<MyEngagementSummary>(await http.get('/sessions/me/summary'))
    } catch (err) {
      if (isTransientBackendError(err)) throw err
      return {
        totalSessions: 0,
        totalStudySeconds: 0,
        avgFocusScore: null,
        avgSatisfactionIndex: null,
        totalDistractions: 0,
        recentSessions: [],
      }
    }
  },

  async startStudySession(payload: {
    userId: string
    lessonId?: string
    submissionId?: string
  }): Promise<StudySession> {
    if (USE_MOCK) {
      await sleep(120)
      return {
        id: `mock-session-${Date.now()}`,
        userId: payload.userId,
        lessonId: payload.lessonId ?? null,
        submissionId: payload.submissionId ?? null,
        startedAt: new Date().toISOString(),
        endedAt: null,
        totalDurationSec: null,
        focusedDurationSec: null,
        focusScore: null,
        distractionCount: 0,
        eFaceScore: null,
        sentimentLabel: null,
        satisfactionIndex: null,
      }
    }
    return unwrap<StudySession>(await http.post('/sessions', payload))
  },

  async saveSessionEngagement(
    sessionId: string,
    payload: SessionEngagementPayload,
  ): Promise<StudySession> {
    if (USE_MOCK) {
      await sleep(100)
      return {
        id: sessionId,
        userId: useAuthStore.getState().user?.id ?? 'mock-user',
        lessonId: null,
        submissionId: null,
        startedAt: new Date().toISOString(),
        endedAt: payload.endedAt ?? new Date().toISOString(),
        totalDurationSec: payload.totalDurationSec ?? null,
        focusedDurationSec: payload.focusedDurationSec ?? null,
        focusScore: payload.focusScore ?? null,
        distractionCount: payload.distractionCount ?? 0,
        eFaceScore: payload.eFaceScore ?? null,
        sentimentLabel: null,
        satisfactionIndex: null,
      }
    }
    return unwrap<StudySession>(await http.post(`/sessions/${sessionId}/engagement`, payload))
  },

  async submitSessionFeedback(
    sessionId: string,
    payload: SessionFeedbackPayload,
  ): Promise<SessionFeedbackResult> {
    if (USE_MOCK) {
      await sleep(180)
      const eface = payload.eFaceScore ?? null
      const stars = payload.stars ?? null
      const parts: { w: number; v: number }[] = []
      if (eface != null) parts.push({ w: 0.3, v: eface })
      if (stars != null) parts.push({ w: 0.3, v: stars / 5 })
      const totalW = parts.reduce((a, b) => a + b.w, 0)
      const sindex =
        totalW > 0
          ? Math.round(((100 * parts.reduce((a, b) => a + b.w * b.v, 0)) / totalW) * 100) / 100
          : 50
      const level = sindex >= 70 ? 'SATISFIED' : sindex >= 40 ? 'NEUTRAL' : 'UNSATISFIED'
      return {
        sessionId,
        sindex,
        level,
        eface,
        etext: null,
        stars,
        sentimentLabel: null,
        model: 'mock-local',
        fallbackUsed: true,
        session: {
          id: sessionId,
          userId: useAuthStore.getState().user?.id ?? 'mock-user',
          lessonId: null,
          submissionId: null,
          startedAt: new Date().toISOString(),
          endedAt: new Date().toISOString(),
          totalDurationSec: null,
          focusedDurationSec: null,
          focusScore: null,
          distractionCount: 0,
          eFaceScore: eface,
          sentimentLabel: level,
          satisfactionIndex: Math.round((sindex / 100) * 10000) / 10000,
        },
      }
    }
    return unwrap<SessionFeedbackResult>(
      await http.post(`/sessions/${sessionId}/feedback`, payload),
    )
  },

  // Flashcards: topics, personal & course learning + quiz completion
  async listFlashcardTopics(): Promise<FlashcardTopicSummary[]> {
    if (USE_MOCK) {
      await sleep(100)
      return mockFlashcards.listTopics()
    }
    return unwrap<FlashcardTopicSummary[]>(await http.get('/flashcard-decks/topics'))
  },

  async listFlashcardDecks(params?: {
    tab?: 'system' | 'my'
    topic?: string
    difficulty?: DifficultyLevel
  }): Promise<FlashcardDeckSummary[]> {
    if (USE_MOCK) {
      await sleep(140)
      return mockFlashcards.listDecks(params?.tab ?? 'system', params?.topic, params?.difficulty)
    }
    return unwrap<FlashcardDeckSummary[]>(await http.get('/flashcard-decks', { params }))
  },

  async listCourseFlashcardDecks(
    courseId: string,
    sectionId?: string,
  ): Promise<FlashcardDeckSummary[]> {
    if (USE_MOCK) {
      await sleep(140)
      return mockFlashcards.listCourseDecks(courseId, sectionId)
    }
    return unwrap<FlashcardDeckSummary[]>(
      await http.get(`/courses/${courseId}/flashcard-decks`, {
        params: sectionId ? { sectionId } : undefined,
      }),
    )
  },

  async getFlashcardDeckDetail(deckId: string): Promise<FlashcardDeckDetail> {
    if (USE_MOCK) {
      await sleep(120)
      return mockFlashcards.getDeckDetail(deckId)
    }
    return unwrap<FlashcardDeckDetail>(await http.get(`/flashcard-decks/${deckId}`))
  },

  async rateFlashcard(
    deckId: string,
    cardId: string,
    rating: FlashcardRating,
  ): Promise<FlashcardItem> {
    if (USE_MOCK) {
      await sleep(80)
      return mockFlashcards.rateCard(deckId, cardId, rating)
    }
    return unwrap<FlashcardItem>(
      await http.post(`/flashcard-decks/${deckId}/cards/${cardId}/review`, { rating }),
    )
  },

  async generateFlashcardQuiz(deckId: string): Promise<FlashcardQuiz> {
    if (USE_MOCK) {
      await sleep(140)
      return mockFlashcards.generateQuiz(deckId)
    }
    return unwrap<FlashcardQuiz>(await http.get(`/flashcard-decks/${deckId}/quiz`))
  },

  async submitFlashcardQuiz(
    deckId: string,
    items: { cardId: string; questionType: FlashcardQuizType; answer: string }[],
    quizToken?: string,
  ): Promise<FlashcardQuizResult> {
    if (USE_MOCK) {
      await sleep(180)
      return mockFlashcards.submitQuiz(deckId, items)
    }
    return unwrap<FlashcardQuizResult>(
      await http.post(`/flashcard-decks/${deckId}/quiz/submit`, { quizToken, items }),
    )
  },

  async createPersonalDeck(payload: SaveFlashcardDeckPayload): Promise<FlashcardDeckSummary> {
    if (USE_MOCK) {
      await sleep(140)
      return mockFlashcards.createDeck(payload, 'PERSONAL')
    }
    return unwrap<FlashcardDeckSummary>(await http.post('/flashcard-decks/personal', payload))
  },

  async updatePersonalDeck(
    deckId: string,
    payload: SaveFlashcardDeckPayload,
  ): Promise<FlashcardDeckSummary> {
    if (USE_MOCK) {
      await sleep(120)
      return mockFlashcards.updateDeck(deckId, payload)
    }
    return unwrap<FlashcardDeckSummary>(await http.put(`/flashcard-decks/${deckId}`, payload))
  },

  async deletePersonalDeck(deckId: string): Promise<void> {
    if (USE_MOCK) {
      await sleep(120)
      mockFlashcards.deleteDeck(deckId)
      return
    }
    await http.delete(`/flashcard-decks/${deckId}`)
  },

  async createPersonalCard(
    deckId: string,
    payload: SaveFlashcardPayload,
  ): Promise<FlashcardItem> {
    if (USE_MOCK) {
      await sleep(120)
      return mockFlashcards.createCard(deckId, payload)
    }
    return unwrap<FlashcardItem>(await http.post(`/flashcard-decks/${deckId}/cards`, payload))
  },

  async updatePersonalCard(
    deckId: string,
    cardId: string,
    payload: SaveFlashcardPayload,
  ): Promise<FlashcardItem> {
    if (USE_MOCK) {
      await sleep(120)
      return mockFlashcards.updateCard(deckId, cardId, payload)
    }
    return unwrap<FlashcardItem>(
      await http.put(`/flashcard-decks/${deckId}/cards/${cardId}`, payload),
    )
  },

  async deletePersonalCard(deckId: string, cardId: string): Promise<void> {
    if (USE_MOCK) {
      await sleep(100)
      mockFlashcards.deleteCard(deckId, cardId)
      return
    }
    await http.delete(`/flashcard-decks/${deckId}/cards/${cardId}`)
  },

  // Teacher & Admin Flashcard Management
  async listManageFlashcardDecks(params?: {
    scope?: DeckScope
    courseId?: string
  }): Promise<FlashcardDeckSummary[]> {
    if (USE_MOCK) {
      await sleep(140)
      return mockFlashcards.listManageDecks()
    }
    return unwrap<FlashcardDeckSummary[]>(await http.get('/manage/flashcard-decks', { params }))
  },

  async createManageDeck(payload: SaveFlashcardDeckPayload): Promise<FlashcardDeckSummary> {
    if (USE_MOCK) {
      await sleep(140)
      return mockFlashcards.createDeck(payload, payload.scope === 'COURSE' ? 'COURSE' : 'SYSTEM')
    }
    return unwrap<FlashcardDeckSummary>(await http.post('/manage/flashcard-decks', payload))
  },

  async updateManageDeck(
    deckId: string,
    payload: SaveFlashcardDeckPayload,
  ): Promise<FlashcardDeckSummary> {
    if (USE_MOCK) {
      await sleep(120)
      return mockFlashcards.updateDeck(deckId, payload)
    }
    return unwrap<FlashcardDeckSummary>(
      await http.put(`/manage/flashcard-decks/${deckId}`, payload),
    )
  },

  async deleteManageDeck(deckId: string): Promise<void> {
    if (USE_MOCK) {
      await sleep(120)
      mockFlashcards.deleteDeck(deckId)
      return
    }
    await http.delete(`/manage/flashcard-decks/${deckId}`)
  },

  async createManageCard(deckId: string, payload: SaveFlashcardPayload): Promise<FlashcardItem> {
    if (USE_MOCK) {
      await sleep(120)
      return mockFlashcards.createCard(deckId, payload)
    }
    return unwrap<FlashcardItem>(
      await http.post(`/manage/flashcard-decks/${deckId}/cards`, payload),
    )
  },

  async bulkCreateManageCards(
    deckId: string,
    cards: SaveFlashcardPayload[],
  ): Promise<FlashcardItem[]> {
    if (USE_MOCK) {
      await sleep(160)
      return cards.map((c) => mockFlashcards.createCard(deckId, c))
    }
    return unwrap<FlashcardItem[]>(
      await http.post(`/manage/flashcard-decks/${deckId}/cards/bulk`, { cards }),
    )
  },

  async updateManageCard(
    deckId: string,
    cardId: string,
    payload: SaveFlashcardPayload,
  ): Promise<FlashcardItem> {
    if (USE_MOCK) {
      await sleep(120)
      return mockFlashcards.updateCard(deckId, cardId, payload)
    }
    return unwrap<FlashcardItem>(
      await http.put(`/manage/flashcard-decks/${deckId}/cards/${cardId}`, payload),
    )
  },

  async deleteManageCard(deckId: string, cardId: string): Promise<void> {
    if (USE_MOCK) {
      await sleep(100)
      mockFlashcards.deleteCard(deckId, cardId)
      return
    }
    await http.delete(`/manage/flashcard-decks/${deckId}/cards/${cardId}`)
  },

  async lookupVocab(payload: VocabLookupPayload): Promise<VocabLookupItem> {
    if (USE_MOCK) {
      await sleep(150)
      const now = new Date().toISOString()
      const norm = payload.term.trim().toLowerCase()
      const item: VocabLookupItem = {
        id: `mock-vocab-${Date.now()}`,
        queryTerm: payload.term.trim(),
        normalizedTerm: norm,
        entryType: norm.includes(' ') ? 'IDIOM' : 'WORD',
        phonetic: '',
        partOfSpeech: norm.includes(' ') ? 'idiom' : 'noun',
        meaningVi: `Nghĩa mẫu cho "${payload.term.trim()}" (chế độ mock)`,
        usageNote: 'Bật Backend + Gemini để tra nghĩa chuẩn IELTS.',
        exampleEn: `Practice using "${payload.term.trim()}" in an IELTS sentence.`,
        contextSentence: payload.contextSentence ?? null,
        lookupCount: 1,
        lastLookedUpAt: now,
        cached: false,
      }
      const key = 'mock_vocab_today'
      const cur: VocabLookupItem[] = JSON.parse(sessionStorage.getItem(key) || '[]')
      const idx = cur.findIndex((x) => x.normalizedTerm === norm)
      if (idx >= 0) {
        cur[idx].lookupCount += 1
        cur[idx].lastLookedUpAt = now
        sessionStorage.setItem(key, JSON.stringify(cur))
        return { ...cur[idx], cached: true }
      }
      sessionStorage.setItem(key, JSON.stringify([item, ...cur]))
      return item
    }
    return unwrap<VocabLookupItem>(await http.post('/vocab/lookup', payload))
  },

  async getVocabSummary(params?: {
    studySessionId?: string | null
    date?: string
  }): Promise<VocabSummary> {
    if (USE_MOCK) {
      await sleep(100)
      const items: VocabLookupItem[] = JSON.parse(sessionStorage.getItem('mock_vocab_today') || '[]')
      const idiomCount = items.filter((i) => i.entryType !== 'WORD').length
      return {
        date: new Date().toISOString().slice(0, 10),
        totalEntries: items.length,
        idiomCount,
        wordCount: items.length - idiomCount,
        items,
      }
    }
    return unwrap<VocabSummary>(await http.get('/vocab/summary', { params }))
  },

  async deleteVocabLookup(id: string): Promise<void> {
    if (USE_MOCK) {
      const key = 'mock_vocab_today'
      const cur: VocabLookupItem[] = JSON.parse(sessionStorage.getItem(key) || '[]')
      sessionStorage.setItem(key, JSON.stringify(cur.filter((x) => x.id !== id)))
      return
    }
    await http.delete(`/vocab/${id}`)
  },

  // ─── Forgot / Reset Password ─────────────────────────────────────────────

  async forgotPassword(email: string): Promise<ForgotPasswordResponse> {
    return unwrap<ForgotPasswordResponse>(await http.post('/auth/forgot-password', { email }))
  },

  async resetPassword(payload: {
    email: string
    otpCode: string
    newPassword: string
  }): Promise<void> {
    await http.post('/auth/reset-password', payload)
  },

  // ─── Social & HUST Office 365 OAuth2 Login ───────────────────────────────

  async getOAuthProviders(): Promise<OAuthProviderStatus[]> {
    return unwrap<OAuthProviderStatus[]>(await http.get('/auth/oauth/providers'))
  },

  async oauthDemoLogin(payload: {
    provider: AuthProvider
    email: string
    fullName?: string
  }): Promise<{ user: User; accessToken: string }> {
    const raw = unwrap<{ accessToken: string; user: Record<string, unknown> }>(
      await http.post('/auth/oauth/demo', payload),
    )
    return { user: adaptUserProfile(raw.user), accessToken: raw.accessToken }
  },

  async exchangeOAuthCode(code: string): Promise<{ user: User; accessToken: string }> {
    const raw = unwrap<{ accessToken: string; user: Record<string, unknown> }>(
      await http.post('/auth/oauth/exchange', { code }),
    )
    return { user: adaptUserProfile(raw.user), accessToken: raw.accessToken }
  },

  async requestEduOtp(payload: {
    email: string
    fullName?: string
  }): Promise<{ email: string; message: string; expiresInMinutes: number }> {
    return unwrap<{ email: string; message: string; expiresInMinutes: number }>(
      await http.post('/auth/oauth/edu-otp/request', payload),
    )
  },

  async verifyEduOtp(payload: {
    email: string
    code: string
    fullName?: string
  }): Promise<{ user: User; accessToken: string }> {
    const raw = unwrap<{ accessToken: string; user: Record<string, unknown> }>(
      await http.post('/auth/oauth/edu-otp/verify', payload),
    )
    return { user: adaptUserProfile(raw.user), accessToken: raw.accessToken }
  },

  // ─── Public Catalog & Certificate Verification ───────────────────────────

  async getPublicCatalog(): Promise<PublicCatalogResponse> {
    return unwrap<PublicCatalogResponse>(await http.get('/public/catalog'))
  },

  async verifyCertificate(code: string): Promise<CertificateVerifyResponse> {
    return unwrap<CertificateVerifyResponse>(
      await http.get(`/public/certificates/${encodeURIComponent(code.trim())}`),
    )
  },

  // ─── Commerce: Plans, Vouchers, VietQR Orders, Admin Revenue ─────────────

  async getPlansOverview(): Promise<PlansOverviewResponse> {
    return unwrap<PlansOverviewResponse>(await http.get('/commerce/plans'))
  },

  async validateVoucher(code: string, amountVnd: number): Promise<VoucherValidationResult> {
    return unwrap<VoucherValidationResult>(
      await http.post('/commerce/vouchers/validate', { code, amountVnd }),
    )
  },

  async createOrder(payload: {
    orderType: OrderType
    courseId?: string | null
    voucherCode?: string | null
    paymentMethod?: PaymentMethod
  }): Promise<OrderItem> {
    return unwrap<OrderItem>(await http.post('/commerce/orders', payload))
  },

  async getMyOrders(): Promise<OrderItem[]> {
    return unwrap<OrderItem[]>(await http.get('/commerce/orders/me'))
  },

  async confirmDemoOrder(orderId: string): Promise<OrderItem> {
    return unwrap<OrderItem>(await http.post(`/commerce/orders/${orderId}/confirm-demo`))
  },

  async getAdminRevenue(): Promise<AdminRevenueResponse> {
    return unwrap<AdminRevenueResponse>(await http.get('/admin/commerce/revenue'))
  },

  async adminApproveOrder(orderId: string): Promise<OrderItem> {
    return unwrap<OrderItem>(await http.post(`/admin/commerce/orders/${orderId}/approve`))
  },

  async adminCancelOrder(orderId: string): Promise<OrderItem> {
    return unwrap<OrderItem>(await http.post(`/admin/commerce/orders/${orderId}/cancel`))
  },

  async createVoucher(payload: {
    code: string
    description?: string
    discountPercent: number
    maxDiscountVnd: number
    minOrderVnd: number
    maxUses: number
    validDays?: number
  }): Promise<VoucherItem> {
    return unwrap<VoucherItem>(await http.post('/admin/commerce/vouchers', payload))
  },

  async toggleVoucher(voucherId: string): Promise<VoucherItem> {
    return unwrap<VoucherItem>(await http.patch(`/admin/commerce/vouchers/${voucherId}/toggle`))
  },

  // ─── Admin User Extended Controls ────────────────────────────────────────

  async adminUpdateUserRole(userId: string, role: Role): Promise<AdminUserItem> {
    return unwrap<AdminUserItem>(await http.patch(`/admin/users/${userId}/role`, { role }))
  },

  async adminResetUserPassword(userId: string, newPassword: string): Promise<void> {
    await http.post(`/admin/users/${userId}/reset-password`, { newPassword })
  },

  async adminUpdateUserPlan(userId: string, planTier: PlanTier): Promise<AdminUserItem> {
    return unwrap<AdminUserItem>(await http.patch(`/admin/users/${userId}/plan`, { planTier }))
  },

  // ─── Media Upload (Avatar / Audio / PDF) ─────────────────────────────────

  async uploadMedia(
    file: File,
    category: 'avatars' | 'audio' | 'documents',
  ): Promise<MediaUploadResponse> {
    const fd = new FormData()
    fd.append('file', file)
    fd.append('category', category)
    return unwrap<MediaUploadResponse>(
      await http.post('/media/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }),
    )
  },

  // ─── Notifications ───────────────────────────────────────────────────────

  async getNotifications(): Promise<NotificationListResponse> {
    return unwrap<NotificationListResponse>(await http.get('/notifications'))
  },

  async markNotificationRead(id: string): Promise<NotificationItem> {
    return unwrap<NotificationItem>(await http.patch(`/notifications/${id}/read`))
  },

  async markAllNotificationsRead(): Promise<void> {
    await http.post('/notifications/read-all')
  },

  // ─── Course Reviews & Lesson Q&A Discussions ─────────────────────────────

  async getCourseReviews(courseId: string): Promise<CourseReviewsResponse> {
    return unwrap<CourseReviewsResponse>(await http.get(`/courses/${courseId}/reviews`))
  },

  async upsertCourseReview(
    courseId: string,
    payload: { rating: number; comment?: string },
  ): Promise<ReviewItem> {
    return unwrap<ReviewItem>(await http.post(`/courses/${courseId}/reviews`, payload))
  },

  async getLessonDiscussions(lessonId: string): Promise<DiscussionItem[]> {
    return unwrap<DiscussionItem[]>(await http.get(`/lessons/${lessonId}/discussions`))
  },

  async postLessonDiscussion(
    lessonId: string,
    payload: { parentId?: string | null; content: string },
  ): Promise<DiscussionItem> {
    return unwrap<DiscussionItem>(await http.post(`/lessons/${lessonId}/discussions`, payload))
  },

  // ─── Certificates & Placement Persistence ────────────────────────────────

  async getMyCertificates(): Promise<CertificateItem[]> {
    return unwrap<CertificateItem[]>(await http.get('/certificates/me'))
  },

  async issueCourseCertificate(courseId: string): Promise<CertificateItem> {
    return unwrap<CertificateItem>(await http.post(`/courses/${courseId}/certificate/issue`))
  },

  async getMyPlacementAttempts(): Promise<PlacementAttemptItem[]> {
    return unwrap<PlacementAttemptItem[]>(await http.get('/placement/attempts/me'))
  },

  async savePlacementAttempt(payload: {
    grammarScore: number
    vocabScore: number
    readingScore: number
    listeningScore: number
    totalCorrect: number
    totalQuestions: number
    estimatedBand: number
    recommendedLevel: DifficultyLevel
  }): Promise<PlacementAttemptItem> {
    return unwrap<PlacementAttemptItem>(await http.post('/placement/attempts', payload))
  },
}