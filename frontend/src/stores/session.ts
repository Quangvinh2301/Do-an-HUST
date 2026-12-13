import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Highlight } from '@/lib/highlight'
import type { AnswerValue, Answers } from '@/lib/types'

export interface ExerciseSession {
  title?: string
  questionCount: number
  answers: Answers
  flags: string[]
  highlights: Highlight[]
  elapsed: number
  quizIndex: number
  checked: Record<string, { correct: boolean; explanation?: string }>
  updatedAt: number
}

const emptySession = (): ExerciseSession => ({
  questionCount: 0,
  answers: {},
  flags: [],
  highlights: [],
  elapsed: 0,
  quizIndex: 0,
  checked: {},
  updatedAt: Date.now(),
})

export function isAnswered(v: AnswerValue | undefined): boolean {
  if (v === undefined || v === null) return false
  if (typeof v === 'string') return v.trim().length > 0
  if (Array.isArray(v)) return v.length > 0
  return Object.values(v).some((val) => String(val).trim().length > 0)
}

export function answeredCount(s?: ExerciseSession): number {
  if (!s) return 0
  return Object.values(s.answers).filter(isAnswered).length
}

export function isInProgress(s?: ExerciseSession): boolean {
  if (!s) return false
  return answeredCount(s) > 0 || s.elapsed > 0 || s.highlights.length > 0
}

interface SessionStore {
  sessions: Record<string, ExerciseSession>
  ensureMeta: (exerciseId: string, title: string, questionCount: number) => void
  setAnswer: (exerciseId: string, questionId: string, value: AnswerValue) => void
  toggleFlag: (exerciseId: string, questionId: string) => void
  setHighlights: (exerciseId: string, highlights: Highlight[]) => void
  tickElapsed: (exerciseId: string, elapsed: number) => void
  setQuizIndex: (exerciseId: string, index: number) => void
  markChecked: (
    exerciseId: string,
    questionId: string,
    res: { correct: boolean; explanation?: string },
  ) => void
  clear: (exerciseId: string) => void
  clearAll: () => void
}

export const useSessionStore = create<SessionStore>()(
  persist(
    (set) => ({
      sessions: {},
      ensureMeta: (exerciseId, title, questionCount) =>
        set((state) => {
          const cur = state.sessions[exerciseId] ?? emptySession()
          return {
            sessions: {
              ...state.sessions,
              [exerciseId]: { ...cur, title, questionCount },
            },
          }
        }),
      setAnswer: (exerciseId, questionId, value) =>
        set((state) => {
          const cur = state.sessions[exerciseId] ?? emptySession()
          return {
            sessions: {
              ...state.sessions,
              [exerciseId]: {
                ...cur,
                answers: { ...cur.answers, [questionId]: value },
                updatedAt: Date.now(),
              },
            },
          }
        }),
      toggleFlag: (exerciseId, questionId) =>
        set((state) => {
          const cur = state.sessions[exerciseId] ?? emptySession()
          const exists = cur.flags.includes(questionId)
          return {
            sessions: {
              ...state.sessions,
              [exerciseId]: {
                ...cur,
                flags: exists
                  ? cur.flags.filter((f) => f !== questionId)
                  : [...cur.flags, questionId],
                updatedAt: Date.now(),
              },
            },
          }
        }),
      setHighlights: (exerciseId, highlights) =>
        set((state) => {
          const cur = state.sessions[exerciseId] ?? emptySession()
          return {
            sessions: {
              ...state.sessions,
              [exerciseId]: { ...cur, highlights, updatedAt: Date.now() },
            },
          }
        }),
      tickElapsed: (exerciseId, elapsed) =>
        set((state) => {
          const cur = state.sessions[exerciseId] ?? emptySession()
          return {
            sessions: {
              ...state.sessions,
              [exerciseId]: { ...cur, elapsed, updatedAt: Date.now() },
            },
          }
        }),
      setQuizIndex: (exerciseId, quizIndex) =>
        set((state) => {
          const cur = state.sessions[exerciseId] ?? emptySession()
          return {
            sessions: {
              ...state.sessions,
              [exerciseId]: { ...cur, quizIndex, updatedAt: Date.now() },
            },
          }
        }),
      markChecked: (exerciseId, questionId, res) =>
        set((state) => {
          const cur = state.sessions[exerciseId] ?? emptySession()
          return {
            sessions: {
              ...state.sessions,
              [exerciseId]: {
                ...cur,
                checked: { ...cur.checked, [questionId]: res },
                updatedAt: Date.now(),
              },
            },
          }
        }),
      clear: (exerciseId) =>
        set((state) => {
          const next = { ...state.sessions }
          delete next[exerciseId]
          return { sessions: next }
        }),
      clearAll: () => set({ sessions: {} }),
    }),
    { name: 'ielts-hust-sessions' },
  ),
)
