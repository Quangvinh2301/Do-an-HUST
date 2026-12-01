import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './api'
import type {
  Answers,
  CreateCoursePayload,
  CreateExercisePayload,
  CreateLessonPayload,
  CreateSectionPayload,
  DifficultyLevel,
  LessonProgressStatus,
  Role,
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
}

export function useCourses(params?: { difficultyLevel?: DifficultyLevel; keyword?: string }) {
  return useQuery({
    queryKey: queryKeys.courses(params),
    queryFn: () => api.listCourses(params),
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
    mutationFn: ({ lessonId, status }: { lessonId: string; status: LessonProgressStatus }) =>
      api.updateLessonProgress(lessonId, status),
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
    }: {
      exerciseId: string
      audio: Blob
      durationSec: number
    }) => api.submitSpeaking(exerciseId, audio, durationSec),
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

export function useAdminUsers() {
  return useQuery({
    queryKey: queryKeys.adminUsers,
    queryFn: () => api.listAdminUsers(),
  })
}

export function useCreateAdminUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: { fullName: string; email: string; role: Role }) =>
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
