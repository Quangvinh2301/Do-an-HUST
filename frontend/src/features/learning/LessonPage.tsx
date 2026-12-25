import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileText,
  Flag,
  FolderOpen,
  HelpCircle,
  Lightbulb,
  PanelLeft,
  Play,
  Plus,
  Sparkles,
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
import { getLessonCurriculum, openPrintableStudyGuide } from './lessonCurriculum'
import { LessonDiscussionPanel } from './LessonDiscussionPanel'

type RightTab = 'transcript' | 'notes' | 'files' | null

interface LessonNote {
  id: string
  timeSeconds: number
  text: string
  createdAt: string
}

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
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)

  const noteStorageKey = `ielts_lesson_notes_${lessonId}`

  useEffect(() => {
    setFeedback(null)
    setCurrentTime(0)
    setSelectedAnswer(null)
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

  const curriculum = getLessonCurriculum(lesson.id, lesson.title, course.title)
  const hasRealExternalDoc = Boolean(
    lesson.documentUrl && !lesson.documentUrl.includes('.local'),
  )
  const transcriptCues = curriculum.slides.map((s) => ({
    time: s.startSec,
    speaker: s.tag,
    text: `${s.heading} — ${s.bullets.join(' ')}`,
  }))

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
        <main className="min-w-0 flex-1 overflow-y-auto px-4 pb-28 pt-6 lg:px-10">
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
                  bandTarget={curriculum.bandTarget}
                  slides={curriculum.slides}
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
                <div className="bento-hero rounded-2xl p-6 sm:p-8">
                  <div className="dot-grid pointer-events-none absolute inset-0 opacity-55" />
                  <div className="relative space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/90 px-3 py-1 text-xs font-bold text-blue-700 dark:border-blue-500/30 dark:bg-blue-950/60 dark:text-blue-300">
                        <BookOpen className="size-3.5" />
                        Giáo trình đọc chuyên sâu · {curriculum.bandTarget}
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => openPrintableStudyGuide(lesson.title, course.title, curriculum)}
                      >
                        <Download className="size-4" /> In / Lưu tài liệu PDF
                      </Button>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">
                        {activeSection?.title}
                      </p>
                      <h2 className="mt-1 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                        {lesson.title}
                      </h2>
                      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                        {curriculum.summary}
                      </p>
                    </div>

                    {curriculum.slides.length > 0 && (
                      <div className="grid gap-3 pt-2 sm:grid-cols-2">
                        {curriculum.slides.map((s, idx) => (
                          <div
                            key={s.startSec}
                            className="rounded-2xl border border-border/80 bg-surface/90 p-4 shadow-xs"
                          >
                            <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                              Phần {idx + 1} · {s.tag}
                            </p>
                            <p className="mt-1 text-sm font-bold text-foreground">{s.heading}</p>
                            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-muted-foreground">
                              {s.bullets.map((b, i) => (
                                <li key={i} className="flex items-start gap-1.5">
                                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-success" />
                                  <span>{b}</span>
                                </li>
                              ))}
                            </ul>
                            {s.example && (
                              <div className="mt-2.5 rounded-xl bg-primary-soft/60 p-2.5 text-xs">
                                <p className="font-bold text-primary">{s.example.label}</p>
                                <p className="mt-0.5 text-foreground">{s.example.text}</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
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

            {/* Built-in Study Guide, Key Vocabulary & Quick Check (All 22 lessons) */}
            <section className="card space-y-5 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <BookOpen className="size-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-foreground">
                      Tài liệu học tập & Tóm tắt trọng tâm
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {curriculum.skill} · {curriculum.bandTarget}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openPrintableStudyGuide(lesson.title, course.title, curriculum)}
                  >
                    <Download className="size-3.5" /> Tải / In giáo trình PDF
                  </Button>
                  {hasRealExternalDoc && lesson.documentUrl && (
                    <Button variant="ghost" size="sm" asChild>
                      <a href={lesson.documentUrl} target="_blank" rel="noreferrer">
                        <ExternalLink className="size-3.5" /> Tài liệu ngoài
                      </a>
                    </Button>
                  )}
                </div>
              </div>

              {/* Objectives */}
              <div className="rounded-2xl bg-primary-soft/45 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                  <Sparkles className="size-3.5" /> Mục tiêu cần đạt sau bài học
                </p>
                <ul className="mt-2.5 space-y-1.5 text-sm text-foreground">
                  {curriculum.objectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Study Sections */}
              <div className="space-y-4">
                {curriculum.studySections.map((sec, idx) => (
                  <div key={idx} className="rounded-2xl border border-border/75 bg-background/50 p-4">
                    <h3 className="text-sm font-bold text-foreground">{sec.heading}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{sec.body}</p>
                    <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-foreground">
                      {sec.tips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Vocabulary & Collocations Table */}
              {curriculum.vocab.length > 0 && (
                <div>
                  <h3 className="mb-2.5 text-sm font-bold text-foreground">
                    Từ vựng & Collocations IELTS cốt lõi
                  </h3>
                  <div className="overflow-x-auto rounded-2xl border">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-muted/50 text-[11px] uppercase tracking-wider text-muted-foreground">
                        <tr>
                          <th className="px-3.5 py-2.5 font-bold">Từ / Cụm từ</th>
                          <th className="px-3.5 py-2.5 font-bold">Phiên âm</th>
                          <th className="px-3.5 py-2.5 font-bold">Nghĩa</th>
                          <th className="px-3.5 py-2.5 font-bold">Ví dụ thực tế</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {curriculum.vocab.map((v) => (
                          <tr key={v.term} className="hover:bg-muted/25">
                            <td className="px-3.5 py-2.5 font-bold text-primary">{v.term}</td>
                            <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-muted-foreground">
                              {v.phonetic}
                            </td>
                            <td className="px-3.5 py-2.5 font-medium text-foreground">{v.meaning}</td>
                            <td className="px-3.5 py-2.5 italic text-muted-foreground">{v.example}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Interactive Quick Check */}
              <div className="rounded-2xl border border-blue-200/70 bg-blue-50/40 p-4 dark:border-blue-500/20 dark:bg-blue-950/25">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                  <HelpCircle className="size-3.5" /> Tự kiểm tra nhanh kiến thức bài học
                </p>
                <p className="mt-2 text-sm font-semibold text-foreground">
                  {curriculum.quickCheck.question}
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {curriculum.quickCheck.options.map((opt, idx) => {
                    const picked = selectedAnswer === idx
                    const isRight = idx === curriculum.quickCheck.answerIndex
                    const revealed = selectedAnswer !== null
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedAnswer(idx)}
                        className={cn(
                          'rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-all',
                          !revealed &&
                            'border-border bg-surface hover:border-primary/45 hover:bg-primary-soft/30',
                          revealed &&
                            isRight &&
                            'border-success bg-success-soft font-semibold text-success',
                          revealed &&
                            picked &&
                            !isRight &&
                            'border-danger bg-danger-soft text-danger',
                          revealed && !picked && !isRight && 'border-border/60 bg-surface/60 opacity-65',
                        )}
                      >
                        <span className="mr-1.5 font-bold">{String.fromCharCode(65 + idx)}.</span>
                        {opt}
                      </button>
                    )
                  })}
                </div>
                {selectedAnswer !== null && (
                  <p className="mt-3 rounded-xl bg-surface/90 p-3 text-xs leading-relaxed text-foreground">
                    <b
                      className={
                        selectedAnswer === curriculum.quickCheck.answerIndex
                          ? 'text-success'
                          : 'text-danger'
                      }
                    >
                      {selectedAnswer === curriculum.quickCheck.answerIndex
                        ? 'Chính xác! '
                        : 'Chưa đúng — '}
                    </b>
                    {curriculum.quickCheck.explanation}
                  </p>
                )}
              </div>
            </section>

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

            {/* Q&A Discussions */}
            <LessonDiscussionPanel lessonId={lesson.id} />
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
                {transcriptCues.map((cue) => (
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
                <button
                  type="button"
                  onClick={() => openPrintableStudyGuide(lesson.title, course.title, curriculum)}
                  className="flex w-full items-center gap-3 rounded-xl border border-primary/25 bg-primary-soft/35 p-3 text-left text-xs transition-colors hover:bg-primary-soft/60"
                >
                  <FileText className="size-5 shrink-0 text-primary" />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-foreground">Giáo trình & Tóm tắt bài học</p>
                    <p className="truncate text-muted-foreground">
                      Mở bản đẹp để đọc hoặc Lưu PDF
                    </p>
                  </div>
                  <Download className="size-4 shrink-0 text-primary" />
                </button>

                {hasRealExternalDoc && lesson.documentUrl && (
                  <a
                    href={lesson.documentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl border p-3 text-xs transition-colors hover:bg-muted/50"
                  >
                    <FileText className="size-5 shrink-0 text-primary" />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold">Tài liệu đính kèm bổ sung</p>
                      <p className="truncate text-muted-foreground">Mở liên kết ngoài</p>
                    </div>
                    <ExternalLink className="size-4 text-primary" />
                  </a>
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
