import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type {
  DifficultyLevel,
  ExerciseType,
  LessonProgressStatus,
  LessonType,
  QuestionType,
  Role,
  SkillType,
} from './types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const SKILL_LABEL: Record<SkillType, string> = {
  LISTENING: 'Listening',
  READING: 'Reading',
  WRITING: 'Writing',
  SPEAKING: 'Speaking',
}

export const EXERCISE_TYPE_LABEL: Record<ExerciseType, string> = {
  PRACTICE: 'Luyện tập',
  QUIZ: 'Kiểm tra nhanh',
  FINAL_EXAM: 'Final Exam',
}

export const DIFFICULTY_LABEL: Record<DifficultyLevel, string> = {
  BEGINNER: 'Cơ bản (4.0 – 5.5)',
  INTERMEDIATE: 'Trung cấp (6.0 – 7.0)',
  ADVANCED: 'Nâng cao (7.5+)',
}

export const DIFFICULTY_SHORT: Record<DifficultyLevel, string> = {
  BEGINNER: 'Cơ bản',
  INTERMEDIATE: 'Trung cấp',
  ADVANCED: 'Nâng cao',
}

export const LESSON_TYPE_LABEL: Record<LessonType, string> = {
  VIDEO: 'Video bài giảng',
  DOCUMENT: 'Tài liệu đọc',
  MIXED: 'Video & Tài liệu',
}

export const PROGRESS_LABEL: Record<LessonProgressStatus, string> = {
  NOT_STARTED: 'Chưa học',
  IN_PROGRESS: 'Đang học',
  COMPLETED: 'Hoàn thành',
}

export const QUESTION_TYPE_LABEL: Record<QuestionType, string> = {
  MULTIPLE_CHOICE: 'Trắc nghiệm 1 đáp án',
  MULTIPLE_SELECT: 'Trắc nghiệm nhiều đáp án',
  TRUE_FALSE_NOT_GIVEN: 'True / False / Not Given',
  FILL_IN_BLANK: 'Điền vào chỗ trống',
  MATCHING: 'Nối thông tin',
  SHORT_ANSWER: 'Trả lời ngắn',
  ESSAY: 'Viết bài luận',
  SPEAKING: 'Nói & Ghi âm',
}

export const ROLE_LABEL: Record<Role, string> = {
  STUDENT: 'Học viên',
  TEACHER: 'Giảng viên',
  ADMIN: 'Quản trị viên',
}

export function homePathForRole(role?: Role | null): string {
  if (role === 'ADMIN') return '/admin'
  if (role === 'TEACHER') return '/teacher'
  if (role === 'STUDENT') return '/dashboard'
  return '/'
}

export function percent(part: number, total: number): number {
  if (!total || total <= 0) return 0
  return Math.round((part / total) * 100)
}

export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds))
  const m = Math.floor(safe / 60)
  const s = safe % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds || seconds <= 0) return '0 phút'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  if (mins === 0) return `${secs} giây`
  if (secs === 0) return `${mins} phút`
  return `${mins} phút ${secs} giây`
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

export function formatDateSlash(iso: string | null | undefined): string {
  if (!iso) return '--/--/----'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '--/--/----'
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(d)
}

export function countWords(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}

export function formatVnd(amount: number | null | undefined): string {
  const val = Number(amount ?? 0)
  if (!Number.isFinite(val) || val <= 0) return 'Miễn phí'
  return `${new Intl.NumberFormat('vi-VN').format(Math.round(val))}đ`
}
