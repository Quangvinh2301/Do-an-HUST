import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  Flag,
  FolderOpen,
  Lightbulb,
  PanelLeft,
  Play,
  Plus,
  SquarePen,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react'
import { AiEngagementWidget } from '@/components/ai/AiEngagementWidget'
import { VocabChatWidget } from '@/components/vocab/VocabChatWidget'
import { ExerciseHorizontalCard } from '@/components/ExerciseHorizontalCard'
import { Logo } from '@/components/Logo'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/input'
import { ProgressBar } from '@/components/ui/progress'
import { ErrorState, PageLoader } from '@/components/ui/states'
import { ThemeToggle, UserMenu } from '@/layouts/UserMenu'
import { errorMessage } from '@/lib/api'
import {
  useCourseDetail,
  useExercises,
  useLesson,
  useUpdateLessonProgress,
} from '@/lib/queries'
import { cn, formatClock, formatDuration, SKILL_LABEL } from '@/lib/utils'
import { toast } from '@/stores/toast'
import { CourseraVideoPlayer } from './CourseraVideoPlayer'

type RightTab = 'transcript' | 'notes' | 'files' | null

interface LessonNote {
  id: string
  timeSeconds: number
  text: string
  createdAt: string
}

const TRANSCRIPT_CUES = [
  {
    time: 0,
    speaker: 'Giảng viên',
    text: 'Chào mừng bạn đến với bài học hôm nay. Chúng ta sẽ nắm bắt cấu trúc trọng tâm và tiêu chí chấm điểm IELTS liên quan.',
  },
  {
    time: 120,
    speaker: 'Chiến thuật cốt lõi',
    text: 'Bước 1: Đọc kỹ yêu cầu đề bài và gạch chân từ khóa chính để khoanh vùng thông tin nhanh và chính xác.',
  },
  {
    time: 280,
    speaker: 'Phân tích ví dụ',
    text: 'Quan sát các từ đồng nghĩa (paraphrasing) và bẫy gây nhiễu thường gặp trong đề thi IELTS thực tế.',
  },
  {
    time: 480,
    speaker: 'Tổng kết',
    text: 'Ghi chú lại các cấu trúc quan trọng và chuyển sang phần luyện tập để củng cố kỹ năng vừa học.',
  },
]

export function LessonPage() {
  const { courseId = '', sectionId = '', lessonId = '' } = useParams()
  const navigate = useNavigate()

  const courseQuery = useCourseDetail(courseId)
  const lessonQuery = useLesson(lessonId)
  const exercisesQuery = useExercises({ courseId })
  const updateProgress = useUpdateLessonProgress(courseId)

  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [goalOpen, setGoalOpen] = useState(true)
  const [expandedModules, setExpandedModules] = useState<Set<string>>(
    () => new Set(sectionId ? [sectionId] : []),
  )
  const [rightTab, setRightTab] = useState<RightTab>(null)
  const [wideMode, setWideMode] = useState(false)
  const [lessonVideoEl, setLessonVideoEl] = useState<HTMLVideoElement | null>(null)
  const [currentTime, setCurrentTime] = useState(0)
  const [seekRequest, setSeekRequest] = useState<{ time: number; seq: number } | null>(null)
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null)
  const [noteInput, setNoteInput] = useState('')
  const [notes, setNotes] = useState<LessonNote[]>([])

  const noteStorageKey = `ielts_lesson_notes_${lessonId}`

  useEffect(() => {
    setFeedback(null)
    setCurrentTime(0)
    try {
      const raw = localStorage.getItem(noteStorageKey)
      setNotes(raw ? (JSON.parse(raw) as LessonNote[]) : [])
    } catch {
      setNotes([])
    }
  }, [noteStorageKey])

  useEffect(() => {
    const activeSec = lessonQuery.data?.sectionId || sectionId
    if (!activeSec) return
    setExpandedModules((prev) => {
      if (prev.has(activeSec)) return prev
      const next = new Set(prev)
      next.add(activeSec)
      return next
    })
  }, [lessonQuery.data?.sectionId, sectionId])

  const course = courseQuery.data
  const lesson = lessonQuery.data
  const exercises = exercisesQuery.data ?? []

  const sortedSections = useMemo(
    () =>
      (course?.sections ?? []).slice().sort((a, b) => a.ordering - b.ordering),
    [course],
  )

  const flatLessons = useMemo(
    () =>
      sortedSections.flatMap((sec) =>
        sec.lessons
          .slice()
          .sort((a, b) => a.ordering - b.ordering)
          .map((les) => ({ secId: sec.id, lesson: les })),
      ),
    [sortedSections],
  )

  if (courseQuery.isLoading || lessonQuery.isLoading) return <PageLoader />
  if (courseQuery.error || lessonQuery.error || !course || !lesson) {
    return (
      <div className="p-8">
        <ErrorState
          message={errorMessage(courseQuery.error ?? lessonQuery.error)}
          onRetry={() => {
            void courseQuery.refetch()
            void lessonQuery.refetch()
          }}
        />
      </div>
    )
  }

  const activeSection =
    sortedSections.find((s) => s.id === (lesson.sectionId || sectionId)) ??
    sortedSections[0]

  const completed = lesson.progress?.status === 'COMPLETED'
  const totalCompletedCount = flatLessons.filter(
    (item) => item.lesson.progressStatus === 'COMPLETED',
  ).length
  const dailyGoalDone = Math.min(totalCompletedCount, 3)

  const currentIdx = flatLessons.findIndex((item) => item.lesson.id === lesson.id)
  const nextLessonEntry =
    currentIdx >= 0 && currentIdx + 1 < flatLessons.length
      ? flatLessons[currentIdx + 1]
      : null

  const toggleModule = (id: string) => {
    setExpandedModules((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleRightTab = (tab: Exclude<RightTab, null>) => {
    setRightTab((prev) => (prev === tab ? null : tab))
  }

  const persistNotes = (nextNotes: LessonNote[]) => {
    setNotes(nextNotes)
    try {
      localStorage.setItem(noteStorageKey, JSON.stringify(nextNotes))
    } catch {
      // Ignore storage quota errors
    }
  }

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = noteInput.trim()
    if (!clean) return
    const item: LessonNote = {
      id: `${Date.now()}`,
      timeSeconds: currentTime,
      text: clean,
      createdAt: new Date().toISOString(),
    }
    persistNotes([item, ...notes])
    setNoteInput('')
    toast.success(`Đã lưu ghi chú tại ${formatClock(currentTime)}`)
  }

  const handleDeleteNote = (id: string) => {
    persistNotes(notes.filter((n) => n.id !== id))
  }

  const seekTo = (sec: number) => {
    setSeekRequest((prev) => ({ time: sec, seq: (prev?.seq ?? 0) + 1 }))
  }

  const markDone = (targetStatus?: 'COMPLETED' | 'IN_PROGRESS') => {
    const nextStatus = targetStatus ?? (completed ? 'IN_PROGRESS' : 'COMPLETED')
    const watchedSeconds = Math.max(
      lesson.progress?.watchedSeconds ?? 0,
      Math.round(currentTime),
      nextStatus === 'COMPLETED' ? (lesson.videoDuration ?? 60) : 0,
    )
    updateProgress.mutate(
      {
        lessonId: lesson.id,
        status: nextStatus,
        watchedSeconds,
        lastPositionSeconds: Math.round(currentTime),
      },
      {
        onSuccess: () => {
          toast.success(
            nextStatus === 'COMPLETED'
              ? 'Đã đánh dấu hoàn thành bài học!'
              : 'Đã chuyển về trạng thái đang học',
          )
        },
        onError: (err) => toast.error('Không cập nhật được tiến độ', errorMessage(err)),
      },
    )
  }

  const handleGoToNextItem = () => {
    if (!completed) {
      updateProgress.mutate({ lessonId: lesson.id, status: 'COMPLETED' })
    }
    if (nextLessonEntry) {
      navigate(
        `/learn/${course.id}/${nextLessonEntry.secId}/lessons/${nextLessonEntry.lesson.id}`,
      )
      return
    }
    if (lesson.exercises[0]) {
      navigate(`/run/${lesson.exercises[0].id}`)
      return
    }
    if (activeSection) {
      navigate(`/learn/${course.id}/${activeSection.id}/syllabus`)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface text-foreground">
      {/* Top Workspace Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b bg-surface px-4 lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          {!sidebarOpen && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Mở mục lục khóa học"
              onClick={() => setSidebarOpen(true)}
            >
              <PanelLeft className="size-4" />
            </Button>
          )}
          <Logo subtitle="COURSEWARE" />
          <span className="hidden h-5 w-px bg-border sm:block" />
          {activeSection && (
            <Link
              to={`/learn/${course.id}/${activeSection.id}/syllabus`}
              className="hidden items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
            >
              <ArrowLeft className="size-3.5" />
              {activeSection.skillType ? SKILL_LABEL[activeSection.skillType] : 'Lộ trình'} · Quay lại bài học
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <UserMenu />
        </div>
      </header>

      {/* Main 3-Column Coursera Layout */}
      <div className="flex min-h-0 flex-1">
        {/* Left Collapsible Module Sidebar */}
        {sidebarOpen && (
          <aside className="hidden w-80 shrink-0 flex-col border-r bg-surface lg:flex">
            <div className="flex items-start justify-between gap-2 px-5 pb-3 pt-5">
              <h2 className="text-sm font-bold leading-snug text-foreground">
                {course.title}
              </h2>
              <button
                type="button"
                aria-label="Thu gọn mục lục"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-6">
              {/* Today's Goal Card */}
              <div className="overflow-hidden rounded-2xl border bg-muted/25">
                <button
                  type="button"
                  onClick={() => setGoalOpen((o) => !o)}
                  className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground">
                      Mục tiêu hôm nay • {dailyGoalDone}/3 bài học
                    </p>
                  </div>
                  {goalOpen ? (
                    <ChevronUp className="size-4 shrink-0 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
                  )}
                </button>
                {goalOpen && (
                  <div className="space-y-2.5 border-t border-border/60 px-4 py-3">
                    <ProgressBar
                      value={dailyGoalDone}
                      max={3}
                      tone={dailyGoalDone >= 3 ? 'success' : 'primary'}
                    />
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Hoàn thành 3 nội dung hôm nay để duy trì nhịp độ học tập tốt!
                    </p>
                  </div>
                )}
              </div>

              {/* Course Modules Accordion */}
              <div className="space-y-2">
                {sortedSections.map((sec) => {
                  const isOpen = expandedModules.has(sec.id)
                  const lessons = sec.lessons
                    .slice()
                    .sort((a, b) => a.ordering - b.ordering)
                  const lessonIds = new Set(lessons.map((l) => l.id))
                  const secExercises = exercises.filter(
                    (ex) =>
                      ex.exerciseType !== 'FINAL_EXAM' &&
                      (ex.sectionId === sec.id ||
                        (ex.lessonId ? lessonIds.has(ex.lessonId) : false)),
                  )

                  return (
                    <div
                      key={sec.id}
                      className="overflow-hidden rounded-xl border bg-surface"
                    >
                      <button
                        type="button"
                        onClick={() => toggleModule(sec.id)}
                        className="flex w-full items-start justify-between gap-2 px-3.5 py-3 text-left hover:bg-muted/40"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                            Chương {sec.ordering}
                          </p>
                          <p className="mt-0.5 text-sm font-bold leading-snug text-foreground">
                            {sec.title}
                          </p>
                        </div>
                        {isOpen ? (
                          <ChevronUp className="mt-1 size-4 shrink-0 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="mt-1 size-4 shrink-0 text-muted-foreground" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="space-y-0.5 border-t border-border/60 bg-muted/15 p-2">
                          {lessons.map((l) => {
                            const isCurrent = l.id === lesson.id
                            const isDone = l.progressStatus === 'COMPLETED'
                            return (
                              <Link
                                key={l.id}
                                to={`/learn/${course.id}/${sec.id}/lessons/${l.id}`}
                                className={cn(
                                  'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs transition-colors',
                                  isCurrent
                                    ? 'bg-primary-soft/80 font-bold text-primary'
                                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                                )}
                              >
                                {isDone ? (
                                  <CheckCircle2 className="size-4 shrink-0 text-success" />
                                ) : l.lessonType === 'DOCUMENT' ? (
                                  <FileText className="size-4 shrink-0" />
                                ) : (
                                  <Play className="size-3.5 shrink-0" />
                                )}
                                <span className="min-w-0 flex-1 truncate">{l.title}</span>
                              </Link>
                            )
                          })}

                          {secExercises.map((ex) => (
                            <Link
                              key={ex.id}
                              to={`/run/${ex.id}`}
                              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            >
                              <Lightbulb className="size-4 shrink-0 text-amber-500" />
                              <span className="min-w-0 flex-1 truncate">{ex.title}</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </aside>
        )}

        {/* Center Main Stage */}
        <main className="min-w-0 flex-1 overflow-y-auto px-4 py-6 lg:px-10">
          <div
            className={cn(
              'mx-auto space-y-6 transition-all',
              wideMode ? 'max-w-6xl' : 'max-w-4xl',
            )}
          >
            {/* Mobile back link */}
            {activeSection && (
              <div className="flex items-center justify-between lg:hidden">
                <Button variant="ghost" size="sm" asChild className="-ml-2">
                  <Link to={`/learn/${course.id}/${activeSection.id}/syllabus`}>
                    <ArrowLeft /> Danh sách bài học
                  </Link>
                </Button>
                <Badge tone={completed ? 'success-soft' : 'muted'}>
                  {completed ? 'Hoàn thành' : 'Đang học'}
                </Badge>
              </div>
            )}

            {/* Video / Document Frame */}
            <div className="rounded-2xl border bg-slate-100/80 p-2 shadow-sm dark:bg-slate-900/60 sm:p-3">
              {lesson.videoUrl ? (
                <CourseraVideoPlayer
                  videoUrl={lesson.videoUrl}
                  lessonTitle={lesson.title}
                  durationHint={lesson.videoDuration}
                  seekRequest={seekRequest}
                  wideMode={wideMode}
                  onToggleWide={() => setWideMode((w) => !w)}
                  onTimeChange={setCurrentTime}
                  onVideoRef={setLessonVideoEl}
                  onOpenTranscript={() => setRightTab('transcript')}
                  onEnded={() => {
                    if (!completed) markDone('COMPLETED')
                  }}
                />
              ) : (
                <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl bg-slate-950 p-8 text-center text-white">
                  <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-300">
                    <FileText className="size-7" />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                    Tài liệu đọc · {activeSection?.title}
                  </span>
                  <h2 className="mt-2 max-w-xl text-xl font-bold sm:text-2xl">
                    {lesson.title}
                  </h2>
                  <p className="mt-2 max-w-lg text-sm text-slate-300">
                    Đọc kỹ tài liệu hướng dẫn và ghi chú các điểm ngữ pháp/từ vựng trọng tâm trước khi làm bài luyện tập bên dưới.
                  </p>
                  {lesson.documentUrl && (
                    <Button asChild className="mt-6">
                      <a href={lesson.documentUrl} target="_blank" rel="noreferrer">
                        <ExternalLink /> Mở tài liệu bài học
                      </a>
                    </Button>
                  )}
                </div>
              )}
            </div>

            {/* Title + Save Note Row */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                  {lesson.title}
                </h1>
                {lesson.videoDuration && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Thời lượng: {formatDuration(lesson.videoDuration)}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setRightTab('notes')}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-primary hover:bg-primary-soft/60"
              >
                <SquarePen className="size-4" />
                Save note
              </button>
            </div>

            {/* Feedback + Completion + Go to next item */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-6">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  aria-label="Hữu ích"
                  onClick={() => {
                    setFeedback('up')
                    toast.success('Cảm ơn đánh giá tích cực của bạn!')
                  }}
                  className={cn(
                    'rounded-lg p-2 transition-colors hover:bg-muted',
                    feedback === 'up' ? 'bg-primary-soft text-primary' : 'text-muted-foreground',
                  )}
                >
                  <ThumbsUp className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Cần cải thiện"
                  onClick={() => {
                    setFeedback('down')
                    toast.info('Cảm ơn góp ý! Chúng tôi sẽ cải thiện nội dung bài học.')
                  }}
                  className={cn(
                    'rounded-lg p-2 transition-colors hover:bg-muted',
                    feedback === 'down' ? 'bg-danger-soft text-danger' : 'text-muted-foreground',
                  )}
                >
                  <ThumbsDown className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Báo lỗi bài giảng"
                  onClick={() => toast.info('Đã ghi nhận báo cáo kỹ thuật cho bài học này.')}
                  className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Flag className="size-4" />
                </button>

                <span className="mx-1 h-5 w-px bg-border" />

                <Button
                  type="button"
                  variant={completed ? 'success' : 'outline'}
                  size="sm"
                  loading={updateProgress.isPending}
                  onClick={() => markDone()}
                >
                  <CheckCircle2 />
                  {completed ? 'Đã hoàn thành' : 'Đánh dấu hoàn thành'}
                </Button>
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={handleGoToNextItem}
                className="rounded-xl border-slate-300 px-5 font-semibold dark:border-slate-700"
              >
                Go to next item <ArrowRight />
              </Button>
            </div>

            {/* Exercises attached to this lesson */}
            {lesson.exercises.length > 0 && (
              <section className="space-y-3 pt-1">
                <h2 className="text-base font-bold">Bài luyện tập của bài học</h2>
                <div className="grid gap-3.5 md:grid-cols-2">
                  {lesson.exercises.map((ex) => (
                    <ExerciseHorizontalCard key={ex.id} exercise={ex} />
                  ))}
                </div>
              </section>
            )}
          </div>
        </main>

        {/* Right Expandable Drawer (Transcript / Notes / Files) */}
        {rightTab && (
          <aside className="hidden w-80 shrink-0 flex-col border-l bg-surface p-4 md:flex">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h3 className="text-sm font-bold">
                {rightTab === 'transcript'
                  ? 'Transcript bài giảng'
                  : rightTab === 'notes'
                    ? 'Ghi chú cá nhân'
                    : 'Tài liệu & Bài tập'}
              </h3>
              <button
                type="button"
                aria-label="Đóng bảng phụ"
                onClick={() => setRightTab(null)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-muted"
              >
                <X className="size-4" />
              </button>
            </div>

            {rightTab === 'transcript' && (
              <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                <p className="text-xs text-muted-foreground">
                  Nhấn vào mốc thời gian để tua nhanh video đến đoạn tương ứng.
                </p>
                {TRANSCRIPT_CUES.map((cue) => (
                  <button
                    key={cue.time}
                    type="button"
                    onClick={() => seekTo(cue.time)}
                    className="w-full rounded-xl border bg-muted/30 p-3 text-left transition-colors hover:border-primary/40 hover:bg-primary-soft/30"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-primary">
                      <span>{cue.speaker}</span>
                      <span className="font-mono">{formatClock(cue.time)}</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-foreground">
                      {cue.text}
                    </p>
                  </button>
                ))}
              </div>
            )}

            {rightTab === 'notes' && (
              <div className="flex flex-1 flex-col gap-4 overflow-y-auto">
                <form onSubmit={handleAddNote} className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Mốc video hiện tại</span>
                    <Badge tone="lavender" className="font-mono">
                      {formatClock(currentTime)}
                    </Badge>
                  </div>
                  <Textarea
                    rows={3}
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Viết ghi chú quan trọng cho bài học này..."
                  />
                  <Button type="submit" size="sm" className="w-full">
                    <Plus /> Lưu ghi chú tại {formatClock(currentTime)}
                  </Button>
                </form>

                <div className="space-y-2 border-t pt-3">
                  {notes.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      Chưa có ghi chú nào cho bài học này.
                    </p>
                  ) : (
                    notes.map((note) => (
                      <div
                        key={note.id}
                        className="rounded-xl border bg-muted/25 p-3 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => seekTo(note.timeSeconds)}
                            className="font-mono font-bold text-primary hover:underline"
                          >
                            {formatClock(note.timeSeconds)}
                          </button>
                          <button
                            type="button"
                            aria-label="Xóa ghi chú"
                            onClick={() => handleDeleteNote(note.id)}
                            className="text-muted-foreground hover:text-danger"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                        <p className="mt-1.5 whitespace-pre-wrap text-foreground">
                          {note.text}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {rightTab === 'files' && (
              <div className="flex-1 space-y-3 overflow-y-auto">
                {lesson.documentUrl ? (
                  <a
                    href={lesson.documentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl border p-3 text-xs transition-colors hover:bg-muted/50"
                  >
                    <FileText className="size-5 shrink-0 text-primary" />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold">Tài liệu đính kèm</p>
                      <p className="truncate text-muted-foreground">
                        Bấm để mở tài liệu
                      </p>
                    </div>
                    <ExternalLink className="size-4 text-primary" />
                  </a>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Không có tệp PDF đính kèm riêng cho video này.
                  </p>
                )}

                {lesson.exercises.length > 0 && (
                  <div className="space-y-2 border-t pt-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Bài luyện đính kèm
                    </p>
                    {lesson.exercises.map((ex) => (
                      <Link
                        key={ex.id}
                        to={`/run/${ex.id}`}
                        className="flex items-center gap-2.5 rounded-xl border p-3 text-xs font-semibold hover:bg-muted/50"
                      >
                        <Lightbulb className="size-4 shrink-0 text-amber-500" />
                        <span className="min-w-0 flex-1 truncate">{ex.title}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </aside>
        )}

        {/* Far-Right Vertical Icon Rail (Transcript / Notes / Files) */}
        <aside className="hidden w-16 shrink-0 flex-col items-center gap-6 border-l bg-surface py-6 md:flex lg:w-20">
          {(
            [
              { key: 'transcript', label: 'Transcript', icon: FileText },
              { key: 'notes', label: 'Notes', icon: SquarePen },
              { key: 'files', label: 'Files', icon: FolderOpen },
            ] as const
          ).map(({ key, label, icon: Icon }) => {
            const active = rightTab === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleRightTab(key)}
                className={cn(
                  'flex flex-col items-center gap-1.5 rounded-xl px-2 py-2 text-[11px] font-medium transition-colors',
                  active
                    ? 'bg-primary-soft text-primary'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <Icon className="size-5" />
                <span>{label}</span>
              </button>
            )
          })}
        </aside>
      </div>

      {/* Floating AI Dictionary */}
      <VocabChatWidget lessonId={lesson.id} />

      {/* Floating AI Engagement Monitor */}
      <AiEngagementWidget
        variant="floating"
        lessonId={lesson.id}
        contentType={lesson.videoUrl ? 'VIDEO' : 'PRACTICE'}
        lessonVideo={lessonVideoEl}
      />
    </div>
  )
}
