import axios from 'axios'
import { DEMO_ACCOUNTS, mockDb } from '@/mocks/mockDb'
import { mockDb } from '@/mocks/mockDb'
import { DEMO_ACCOUNTS } from '@/mocks/mockDb'
import { mockFlashcards } from '@/mocks/mockFlashcards'
import { mockNotifications } from '@/mocks/mockNotifications'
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
  AdminUserItem,
  Answers,
  Course,
  CourseDetail,
  CourseStudentOption,
  CreateCoursePayload,
  CreateExercisePayload,
  CreateLessonPayload,
  CreateSectionPayload,
  DeckScope,
  DifficultyLevel,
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
  LessonDetail,
  LessonProgress,
  LessonProgressStatus,
  MyCourse,
  NotificationItem,
  NotificationPreferences,
  Role,
  SaveFlashcardDeckPayload,
  SaveFlashcardPayload,
  SendNotificationPayload,
  SendNotificationResult,
  SessionEngagementPayload,
  SessionFeedbackPayload,
  SessionFeedbackResult,
  StudySession,
  SubmissionDetail,
  SubmissionSummary,
  UpdateNotificationPreferencesPayload,
  User,
} from './types'

export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 60_000,
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
  },
})

http.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (res) => res,
  (err) => {
    if (axios.isAxiosError(err) && err.response?.status === 401) {
      const url = err.config?.url ?? ''
      if (!url.includes('/auth/login') && useAuthStore.getState().accessToken) {
        useAuthStore.getState().logout()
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
    if (err.response?.status === 401) return 'Email hoặc mật khẩu không đúng.'
    if (err.response?.status === 403) return 'Bạn không có quyền thực hiện thao tác này.'
    if (err.response?.status === 404) return 'Không tìm thấy dữ liệu yêu cầu.'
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

  async register(input: {
    fullName: string
    email: string
    password: string
  }): Promise<{ user: User; accessToken: string }> {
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
    const raw = unwrap<{ accessToken: string; user: Record<string, unknown> }>(
      await http.post('/auth/register', {
        fullName: input.fullName.trim(),
        email: input.email.trim().toLowerCase(),
        password: input.password,
      }),
    )
    return { user: adaptUserProfile(raw.user), accessToken: raw.accessToken }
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
  ): Promise<LessonProgress> {
    if (USE_MOCK) {
      await sleep(150)
      return mockDb.updateLessonProgress(lessonId, status)
    }
    return unwrap(
      await http.put(`/lessons/${lessonId}/progress`, {
        status,
        watchedSeconds: status === 'COMPLETED' ? 300 : 0,
        lastPositionSeconds: 0,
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

  async submitSpeaking(
    exerciseId: string,
    audio: Blob,
    durationSec: number,
  ): Promise<{ submissionId: string }> {
    if (USE_MOCK) {
      await sleep(1200)
      const sub = mockDb.submitSpeaking(exerciseId, durationSec)
      return { submissionId: sub.id }
    }
    const form = new FormData()
    form.append('audio', audio, 'speaking.webm')
    form.append('timeSpentSeconds', String(Math.round(durationSec)))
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

  // Admin user management (Mock-backed until backend exposes /api/v1/admin/users)
  async listAdminUsers(): Promise<AdminUserItem[]> {
    await sleep(150)
    return mockDb.listAdminUsers()
  },

  async createAdminUser(input: { fullName: string; email: string; role: Role }) {
    await sleep(180)
    return mockDb.createAdminUser(input)
  },

  async toggleUserActive(userId: string) {
    await sleep(150)
    return mockDb.toggleUserActive(userId)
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
  ): Promise<FlashcardQuizResult> {
    if (USE_MOCK) {
      await sleep(180)
      return mockFlashcards.submitQuiz(deckId, items)
    }
    return unwrap<FlashcardQuizResult>(
      await http.post(`/flashcard-decks/${deckId}/quiz/submit`, { items }),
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

  // Notifications & Gmail endpoints
  async listNotifications(params?: {
    unreadOnly?: boolean
    page?: number
    size?: number
  }): Promise<NotificationItem[]> {
    if (USE_MOCK) {
      await sleep(100)
      return mockNotifications.listMine(params?.unreadOnly)
    }
    return unwrap<NotificationItem[]>(
      await http.get('/notifications', {
        params: {
          unreadOnly: params?.unreadOnly || undefined,
          page: params?.page ?? 0,
          size: params?.size ?? 30,
        },
      }),
    )
  },

  async getUnreadNotificationCount(): Promise<number> {
    if (USE_MOCK) {
      return mockNotifications.unreadCount()
    }
    const res = unwrap<{ unreadCount: number }>(
      await http.get('/notifications/unread-count'),
    )
    return res.unreadCount
  },

  async markNotificationRead(id: string): Promise<NotificationItem> {
    if (USE_MOCK) {
      return mockNotifications.markRead(id)
    }
    return unwrap<NotificationItem>(await http.patch(`/notifications/${id}/read`))
  },

  async markAllNotificationsRead(): Promise<number> {
    if (USE_MOCK) {
      return mockNotifications.markAllRead()
    }
    const res = unwrap<{ unreadCount: number }>(
      await http.patch('/notifications/read-all'),
    )
    return res.unreadCount
  },

  async deleteNotification(id: string): Promise<void> {
    if (USE_MOCK) {
      mockNotifications.deleteMine(id)
      return
    }
    await http.delete(`/notifications/${id}`)
  },

  async getNotificationPreferences(): Promise<NotificationPreferences> {
    if (USE_MOCK) {
      await sleep(100)
      return mockNotifications.getPreferences()
    }
    return unwrap<NotificationPreferences>(
      await http.get('/notifications/preferences'),
    )
  },

  async updateNotificationPreferences(
    payload: UpdateNotificationPreferencesPayload,
  ): Promise<NotificationPreferences> {
    if (USE_MOCK) {
      await sleep(120)
      return mockNotifications.updatePreferences(payload)
    }
    return unwrap<NotificationPreferences>(
      await http.put('/notifications/preferences', payload),
    )
  },

  async listSentNotifications(params?: {
    page?: number
    size?: number
  }): Promise<NotificationItem[]> {
    if (USE_MOCK) {
      await sleep(120)
      return mockNotifications.listSent()
    }
    return unwrap<NotificationItem[]>(
      await http.get('/manage/notifications/sent', {
        params: { page: params?.page ?? 0, size: params?.size ?? 40 },
      }),
    )
  },

  async listManageCourseStudents(courseId: string): Promise<CourseStudentOption[]> {
    if (USE_MOCK) {
      await sleep(100)
      return mockNotifications.listStudents()
    }
    return unwrap<CourseStudentOption[]>(
      await http.get(`/manage/notifications/courses/${courseId}/students`),
    )
  },

  async listManageAllStudents(): Promise<CourseStudentOption[]> {
    if (USE_MOCK) {
      await sleep(100)
      return mockNotifications.listStudents()
    }
    return unwrap<CourseStudentOption[]>(
      await http.get('/manage/notifications/students'),
    )
  },

  async sendNotification(
    payload: SendNotificationPayload,
  ): Promise<SendNotificationResult> {
    if (USE_MOCK) {
      await sleep(180)
      return mockNotifications.sendManual(payload)
    }
    return unwrap<SendNotificationResult>(
      await http.post('/manage/notifications/send', payload),
    )
  },

  async retryNotificationEmail(notificationId: string): Promise<NotificationItem> {
    if (USE_MOCK) {
      await sleep(160)
      return mockNotifications.retryEmail(notificationId)
    }
    return unwrap<NotificationItem>(
      await http.post(`/manage/notifications/${notificationId}/retry-email`),
    )
  },
}