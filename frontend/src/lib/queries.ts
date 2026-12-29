import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './api'
import type {
  Answers,
  CreateCoursePayload,
  CreateExercisePayload,
  CreateLessonPayload,
  CreateSectionPayload,
  DeckScope,
  DifficultyLevel,
  FlashcardQuizType,
  FlashcardRating,
  LessonProgressStatus,
  Role,
  SaveFlashcardDeckPayload,
  SaveFlashcardPayload,
  UpdateCoursePayload,
} from './types'

export const queryKeys = {
  courses: (params?: { difficultyLevel?: DifficultyLevel; keyword?: string }) =>
    ['courses', params] as const,
  myCourses: ['my-courses'] as const,
  courseDetail: (id?: string) => ['course-detail', id] as const,
  exercises: (params?: { courseId?: string; lessonId?: string }) => ['exercises', params] as const,
  sectionExercises: (sectionId?: string) => ['section-exercises', sectionId] as const,
  lesson: (lessonId?: string) => ['lesson', lessonId] as const,
  exercisePractice: (exerciseId?: string) => ['exercise-practice', exerciseId] as const,
  mySubmissions: ['my-submissions'] as const,
  submission: (id?: string) => ['submission', id] as const,
  finalExam: (courseId?: string) => ['final-exam', courseId] as const,
  adminUsers: ['admin-users'] as const,
  flashcardTopics: ['flashcard-topics'] as const,
  flashcardDecks: (params?: { tab?: 'system' | 'my'; topic?: string; difficulty?: DifficultyLevel }) =>
    ['flashcard-decks', params] as const,
  courseFlashcards: (courseId?: string, sectionId?: string) =>
    ['course-flashcards', courseId, sectionId] as const,
  flashcardDeckDetail: (deckId?: string) => ['flashcard-deck', deckId] as const,
  flashcardQuiz: (deckId?: string) => ['flashcard-quiz', deckId] as const,
  manageFlashcards: (params?: { scope?: DeckScope; courseId?: string }) =>
    ['manage-flashcards', params] as const,
}

export function useCourses(params?: { difficultyLevel?: DifficultyLevel; keyword?: string }) {
  return useQuery({
    queryKey: queryKeys.courses(params),
    queryFn: () => api.listCourses(params),
    staleTime: 5 * 60_000,
  })
}

export function useMyCourses() {
  return useQuery({
    queryKey: queryKeys.myCourses,
    queryFn: () => api.getMyCourses(),
  })
}

export function useCourseDetail(courseId?: string) {
  return useQuery({
    queryKey: queryKeys.courseDetail(courseId),
    queryFn: () => api.getCourseDetail(courseId!),
    enabled: Boolean(courseId),
  })
}

export function useEnrollCourse() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (courseId: string) => api.enrollCourse(courseId),
    onSuccess: (_, courseId) => {
      qc.invalidateQueries({ queryKey: queryKeys.courseDetail(courseId) })
      qc.invalidateQueries({ queryKey: queryKeys.myCourses })
    },
  })
}

export function useExercises(params?: { courseId?: string; lessonId?: string }) {
  return useQuery({
    queryKey: queryKeys.exercises(params),
    queryFn: () => api.listExercises(params),
    staleTime: 5 * 60_000,
  })
}

export function useSectionExercises(sectionId?: string) {
  return useQuery({
    queryKey: queryKeys.sectionExercises(sectionId),
    queryFn: () => api.getSectionExercises(sectionId!),
    enabled: Boolean(sectionId),
  })
}

export function useLesson(lessonId?: string) {
  return useQuery({
    queryKey: queryKeys.lesson(lessonId),
    queryFn: () => api.getLesson(lessonId!),
    enabled: Boolean(lessonId),
  })
}

export function useUpdateLessonProgress(courseId?: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      lessonId,
      status,
      watchedSeconds,
      lastPositionSeconds,
    }: {
      lessonId: string
      status: LessonProgressStatus
      watchedSeconds?: number
      lastPositionSeconds?: number
    }) => api.updateLessonProgress(lessonId, status, watchedSeconds, lastPositionSeconds),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.lesson(vars.lessonId) })
      if (courseId) {
        qc.invalidateQueries({ queryKey: queryKeys.courseDetail(courseId) })
        qc.invalidateQueries({ queryKey: queryKeys.finalExam(courseId) })
      }
      qc.invalidateQueries({ queryKey: queryKeys.myCourses })
    },
  })
}

export function useExercisePractice(exerciseId?: string) {
  return useQuery({
    queryKey: queryKeys.exercisePractice(exerciseId),
    queryFn: () => api.getExercisePractice(exerciseId!),
    enabled: Boolean(exerciseId),
  })
}

export function useSubmitObjective() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      exerciseId,
      answers,
      timeSpentSeconds,
    }: {
      exerciseId: string
      answers: Answers
      timeSpentSeconds: number
    }) => api.submitObjective(exerciseId, answers, timeSpentSeconds),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.mySubmissions })
      qc.invalidateQueries({ queryKey: ['exercises'] })
      qc.invalidateQueries({ queryKey: ['section-exercises'] })
      qc.invalidateQueries({ queryKey: ['final-exam'] })
    },
  })
}

export function useSubmitWriting() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      exerciseId,
      essay,
      timeSpentSeconds,
    }: {
      exerciseId: string
      essay: string
      timeSpentSeconds: number
    }) => api.submitWriting(exerciseId, essay, timeSpentSeconds),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.mySubmissions })
      qc.invalidateQueries({ queryKey: ['exercises'] })
    },
  })
}

export function useSubmitSpeaking() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      exerciseId,
      audio,
      durationSec,
      transcript,
    }: {
      exerciseId: string
      audio: Blob | null
      durationSec: number
      transcript?: string
    }) => api.submitSpeaking(exerciseId, audio, durationSec, transcript),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.mySubmissions })
      qc.invalidateQueries({ queryKey: ['exercises'] })
    },
  })
}

export function useMySubmissions() {
  return useQuery({
    queryKey: queryKeys.mySubmissions,
    queryFn: () => api.listMySubmissions(),
  })
}

export function useSubmission(submissionId?: string) {
  return useQuery({
    queryKey: queryKeys.submission(submissionId),
    queryFn: () => api.getSubmissionDetail(submissionId!),
    enabled: Boolean(submissionId),
  })
}

export function useFinalExamStatus(courseId?: string) {
  return useQuery({
    queryKey: queryKeys.finalExam(courseId),
    queryFn: () => api.getFinalExamStatus(courseId!),
    enabled: Boolean(courseId),
  })
}

export function useStartFinalExam() {
  return useMutation({
    mutationFn: (courseId: string) => api.startFinalExam(courseId),
  })
}

export function useCreateCourse() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateCoursePayload) => api.createCourse(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['courses'] }),
  })
}

export function useUpdateCourse() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ courseId, payload }: { courseId: string; payload: UpdateCoursePayload }) =>
      api.updateCourse(courseId, payload),
    onSuccess: (_, { courseId }) => {
      qc.invalidateQueries({ queryKey: ['courses'] })
      qc.invalidateQueries({ queryKey: queryKeys.courseDetail(courseId) })
    },
  })
}

export function useDeleteCourse() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (courseId: string) => api.deleteCourse(courseId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['courses'] }),
  })
}

export function useCreateSection(courseId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateSectionPayload) => api.createSection(courseId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.courseDetail(courseId) }),
  })
}

export function useCreateLesson(courseId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ sectionId, payload }: { sectionId: string; payload: CreateLessonPayload }) =>
      api.createLesson(sectionId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.courseDetail(courseId) }),
  })
}

export function useDeleteLesson(courseId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (lessonId: string) => api.deleteLesson(lessonId),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.courseDetail(courseId) }),
  })
}

export function useCreateExercise() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateExercisePayload) => api.createExercise(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['exercises'] }),
  })
}

export function useExerciseManage(exerciseId?: string) {
  return useQuery({
    queryKey: ['exercise-manage', exerciseId],
    queryFn: () => api.getExerciseForManage(exerciseId!),
    enabled: Boolean(exerciseId),
  })
}

export function useUpdateExercise() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ exerciseId, payload }: { exerciseId: string; payload: CreateExercisePayload }) =>
      api.updateExercise(exerciseId, payload),
    onSuccess: (_, { exerciseId }) => {
      qc.invalidateQueries({ queryKey: ['exercises'] })
      qc.invalidateQueries({ queryKey: ['exercise-manage', exerciseId] })
    },
  })
}

export function useDeleteExercise() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (exerciseId: string) => api.deleteExercise(exerciseId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['exercises'] }),
  })
}

export function useTeacherAnalytics(courseId?: string) {
  return useQuery({
    queryKey: ['teacher-analytics', courseId ?? 'all'],
    queryFn: () => api.getTeacherAnalytics(courseId),
  })
}

export function useMyEngagementSummary() {
  return useQuery({
    queryKey: ['my-engagement-summary'],
    queryFn: () => api.getMyEngagementSummary(),
  })
}

export function useMyLearningAnalytics() {
  return useQuery({
    queryKey: ['my-learning-analytics'],
    queryFn: () => api.getMyLearningAnalytics(),
  })
}

export function useAppealSubmission() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ submissionId, reason }: { submissionId: string; reason: string }) =>
      api.appealSubmission(submissionId, reason),
    onSuccess: (updated) => {
      qc.setQueryData(queryKeys.submission(updated.id), updated)
      qc.invalidateQueries({ queryKey: queryKeys.mySubmissions })
      qc.invalidateQueries({ queryKey: ['teacher-analytics'] })
    },
  })
}

export function useReviewSubmission() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      submissionId,
      overrideScore,
      reviewNote,
    }: {
      submissionId: string
      overrideScore?: number | null
      reviewNote: string
    }) => api.reviewSubmission(submissionId, { overrideScore, reviewNote }),
    onSuccess: (updated) => {
      qc.setQueryData(queryKeys.submission(updated.id), updated)
      qc.invalidateQueries({ queryKey: ['teacher-analytics'] })
    },
  })
}

export function useTodayVocabSummary() {
  return useQuery({
    queryKey: ['today-vocab-summary'],
    queryFn: () => api.getVocabSummary(),
  })
}

export function useAdminUsers() {
  return useQuery({
    queryKey: queryKeys.adminUsers,
    queryFn: () => api.listAdminUsers(),
  })
}

export function useSystemHealth() {
  return useQuery({
    queryKey: ['admin-system-health'],
    queryFn: () => api.getSystemHealth(),
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
  })
}

export function useCreateAdminUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: { fullName: string; email: string; role: Role; password?: string }) =>
      api.createAdminUser(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.adminUsers }),
  })
}

export function useToggleUserActive() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (userId: string) => api.toggleUserActive(userId),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.adminUsers }),
  })
}

export function useFlashcardTopics() {
  return useQuery({
    queryKey: queryKeys.flashcardTopics,
    queryFn: () => api.listFlashcardTopics(),
  })
}

export function useFlashcardDecks(params?: {
  tab?: 'system' | 'my'
  topic?: string
  difficulty?: DifficultyLevel
}) {
  return useQuery({
    queryKey: queryKeys.flashcardDecks(params),
    queryFn: () => api.listFlashcardDecks(params),
  })
}

export function useCourseFlashcardDecks(courseId?: string, sectionId?: string) {
  return useQuery({
    queryKey: queryKeys.courseFlashcards(courseId, sectionId),
    queryFn: () => api.listCourseFlashcardDecks(courseId!, sectionId),
    enabled: Boolean(courseId),
  })
}

export function useFlashcardDeckDetail(deckId?: string) {
  return useQuery({
    queryKey: queryKeys.flashcardDeckDetail(deckId),
    queryFn: () => api.getFlashcardDeckDetail(deckId!),
    enabled: Boolean(deckId),
  })
}

export function useRateFlashcard(deckId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ cardId, rating }: { cardId: string; rating: FlashcardRating }) =>
      api.rateFlashcard(deckId, cardId, rating),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.flashcardDeckDetail(deckId) })
      qc.invalidateQueries({ queryKey: ['flashcard-decks'] })
      qc.invalidateQueries({ queryKey: ['course-flashcards'] })
    },
  })
}

export function useSubmitFlashcardQuiz(deckId: string, courseId?: string | null) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: {
      items: { cardId: string; questionType: FlashcardQuizType; answer: string }[]
      quizToken?: string
    }) => api.submitFlashcardQuiz(deckId, payload.items, payload.quizToken),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.flashcardDeckDetail(deckId) })
      qc.invalidateQueries({ queryKey: ['flashcard-decks'] })
      qc.invalidateQueries({ queryKey: ['course-flashcards'] })
      if (courseId) {
        qc.invalidateQueries({ queryKey: queryKeys.courseDetail(courseId) })
      } else {
        qc.invalidateQueries({ queryKey: ['course-detail'] })
      }
      qc.invalidateQueries({ queryKey: queryKeys.myCourses })
    },
  })
}

export function useCreatePersonalDeck() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: SaveFlashcardDeckPayload) => api.createPersonalDeck(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['flashcard-decks'] }),
  })
}

export function useUpdatePersonalDeck() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ deckId, payload }: { deckId: string; payload: SaveFlashcardDeckPayload }) =>
      api.updatePersonalDeck(deckId, payload),
    onSuccess: (_, { deckId }) => {
      qc.invalidateQueries({ queryKey: ['flashcard-decks'] })
      qc.invalidateQueries({ queryKey: queryKeys.flashcardDeckDetail(deckId) })
    },
  })
}

export function useDeletePersonalDeck() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (deckId: string) => api.deletePersonalDeck(deckId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['flashcard-decks'] }),
  })
}

export function useCreatePersonalCard(deckId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: SaveFlashcardPayload) => api.createPersonalCard(deckId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.flashcardDeckDetail(deckId) })
      qc.invalidateQueries({ queryKey: ['flashcard-decks'] })
    },
  })
}

export function useUpdatePersonalCard(deckId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ cardId, payload }: { cardId: string; payload: SaveFlashcardPayload }) =>
      api.updatePersonalCard(deckId, cardId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.flashcardDeckDetail(deckId) }),
  })
}

export function useDeletePersonalCard(deckId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (cardId: string) => api.deletePersonalCard(deckId, cardId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.flashcardDeckDetail(deckId) })
      qc.invalidateQueries({ queryKey: ['flashcard-decks'] })
    },
  })
}

export function useManageFlashcardDecks(params?: { scope?: DeckScope; courseId?: string }) {
  return useQuery({
    queryKey: queryKeys.manageFlashcards(params),
    queryFn: () => api.listManageFlashcardDecks(params),
  })
}

export function useCreateManageDeck() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: SaveFlashcardDeckPayload) => api.createManageDeck(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['manage-flashcards'] })
      qc.invalidateQueries({ queryKey: queryKeys.flashcardTopics })
      qc.invalidateQueries({ queryKey: ['flashcard-decks'] })
      qc.invalidateQueries({ queryKey: ['course-flashcards'] })
      qc.invalidateQueries({ queryKey: ['course-detail'] })
    },
  })
}

export function useUpdateManageDeck() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ deckId, payload }: { deckId: string; payload: SaveFlashcardDeckPayload }) =>
      api.updateManageDeck(deckId, payload),
    onSuccess: (_, { deckId }) => {
      qc.invalidateQueries({ queryKey: ['manage-flashcards'] })
      qc.invalidateQueries({ queryKey: queryKeys.flashcardDeckDetail(deckId) })
      qc.invalidateQueries({ queryKey: queryKeys.flashcardTopics })
      qc.invalidateQueries({ queryKey: ['course-flashcards'] })
      qc.invalidateQueries({ queryKey: ['course-detail'] })
    },
  })
}

export function useDeleteManageDeck() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (deckId: string) => api.deleteManageDeck(deckId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['manage-flashcards'] })
      qc.invalidateQueries({ queryKey: queryKeys.flashcardTopics })
      qc.invalidateQueries({ queryKey: ['course-flashcards'] })
      qc.invalidateQueries({ queryKey: ['course-detail'] })
    },
  })
}

export function useCreateManageCard(deckId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: SaveFlashcardPayload) => api.createManageCard(deckId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.flashcardDeckDetail(deckId) })
      qc.invalidateQueries({ queryKey: ['manage-flashcards'] })
      qc.invalidateQueries({ queryKey: queryKeys.flashcardTopics })
    },
  })
}

export function useBulkCreateManageCards(deckId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (cards: SaveFlashcardPayload[]) => api.bulkCreateManageCards(deckId, cards),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.flashcardDeckDetail(deckId) })
      qc.invalidateQueries({ queryKey: ['manage-flashcards'] })
      qc.invalidateQueries({ queryKey: queryKeys.flashcardTopics })
    },
  })
}

export function useUpdateManageCard(deckId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ cardId, payload }: { cardId: string; payload: SaveFlashcardPayload }) =>
      api.updateManageCard(deckId, cardId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.flashcardDeckDetail(deckId) }),
  })
}

export function useDeleteManageCard(deckId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (cardId: string) => api.deleteManageCard(deckId, cardId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.flashcardDeckDetail(deckId) })
      qc.invalidateQueries({ queryKey: ['manage-flashcards'] })
      qc.invalidateQueries({ queryKey: queryKeys.flashcardTopics })
    },
  })
}

const CATALOG_CACHE_KEY = 'ielts_public_catalog_v2'

function readCachedCatalog() {
  try {
    const raw = localStorage.getItem(CATALOG_CACHE_KEY)
    if (!raw) return undefined
    const parsed = JSON.parse(raw) as { savedAt: number; data: Awaited<ReturnType<typeof api.getPublicCatalog>> }
    // Use cached catalog immediately if newer than 24h while refreshing in background
    if (parsed?.data && Date.now() - parsed.savedAt < 86_400_000) {
      return parsed.data
    }
  } catch {
    // ignore storage errors
  }
  return undefined
}

export function usePublicCatalog() {
  return useQuery({
    queryKey: ['public-catalog'],
    queryFn: async () => {
      const fresh = await api.getPublicCatalog()
      try {
        localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), data: fresh }))
      } catch {
        // ignore quota errors
      }
      return fresh
    },
    initialData: readCachedCatalog,
    initialDataUpdatedAt: 0,
    staleTime: 5 * 60_000,
  })
}

export function usePlansOverview() {
  return useQuery({
    queryKey: ['commerce-plans'],
    queryFn: () => api.getPlansOverview(),
  })
}

export function useMyOrders() {
  return useQuery({
    queryKey: ['my-orders'],
    queryFn: () => api.getMyOrders(),
  })
}

export function useAdminRevenue() {
  return useQuery({
    queryKey: ['admin-revenue'],
    queryFn: () => api.getAdminRevenue(),
  })
}

export function useNotifications(enabled = true) {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.getNotifications(),
    enabled,
    staleTime: 60_000,
    refetchInterval: 120_000,
    refetchIntervalInBackground: false,
  })
}

export function useCourseReviews(courseId?: string) {
  return useQuery({
    queryKey: ['course-reviews', courseId],
    queryFn: () => api.getCourseReviews(courseId!),
    enabled: Boolean(courseId),
  })
}

export function useLessonDiscussions(lessonId?: string) {
  return useQuery({
    queryKey: ['lesson-discussions', lessonId],
    queryFn: () => api.getLessonDiscussions(lessonId!),
    enabled: Boolean(lessonId),
  })
}

export function useMyCertificates() {
  return useQuery({
    queryKey: ['my-certificates'],
    queryFn: () => api.getMyCertificates(),
  })
}

export function useMyPlacementAttempts() {
  return useQuery({
    queryKey: ['my-placement-attempts'],
    queryFn: () => api.getMyPlacementAttempts(),
  })
}
