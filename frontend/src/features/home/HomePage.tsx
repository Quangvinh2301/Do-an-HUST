import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  Award,
  BookMarked,
  BookOpen,
  Check,
  ChevronRight,
  Circle,
  Compass,
  Flame,
  GraduationCap,
  Headphones,
  Layers,
  Mic,
  PenTool,
  PlayCircle,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react'
import { ExerciseHorizontalCard } from '@/components/ExerciseHorizontalCard'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/menu'
import { ProgressBar, ProgressRing } from '@/components/ui/progress'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states'
import { errorMessage } from '@/lib/api'
import { estimateBand, formatBand } from '@/lib/band'
import {
  useExercises,
  useFlashcardDecks,
  useMyCourses,
  useMyEngagementSummary,
  useMyLearningAnalytics,
  useMySubmissions,
  useTodayVocabSummary,
} from '@/lib/queries'
import type { SkillType } from '@/lib/types'
import { cn, formatDateTime, SKILL_LABEL } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'
import { answeredCount, isInProgress, useSessionStore } from '@/stores/session'

const SKILLS_META: {
  key: SkillType
  label: string
  icon: typeof Headphones
  barClass: string
  softClass: string
}[] = [
  {
    key: 'LISTENING',
    label: 'Listening',
    icon: Headphones,
    barClass: 'bg-sky-500',
    softClass: 'bg-sky-500/15 text-sky-400',
  },
  {
    key: 'READING',
    label: 'Reading',
    icon: BookOpen,
    barClass: 'bg-violet-500',
    softClass: 'bg-violet-500/15 text-violet-400',
  },
  {
    key: 'WRITING',
    label: 'Writing AI',
    icon: PenTool,
    barClass: 'bg-amber-500',
    softClass: 'bg-amber-500/15 text-amber-400',
  },
  {
    key: 'SPEAKING',
    label: 'Speaking AI',
    icon: Mic,
    barClass: 'bg-emerald-500',
    softClass: 'bg-emerald-500/15 text-emerald-400',
  },
]

function computeChecklist(
  user: ReturnType<typeof useAuthStore.getState>['user'],
  coursesCount: number,
  submissionsCount: number,
) {
  const hasProfileDetails = Boolean(user?.fullName && user?.phone && user?.bio)
  const hasQualification = Boolean(user?.qualification || user?.targetBand)
  const items = [
    {
      id: 'details',
      label: 'Thông tin cá nhân',
      done: hasProfileDetails ? 8 : 6,
      total: 8,
      to: '/profile',
    },
    {
      id: 'goal',
      label: 'Mục tiêu & Trình độ',
      done: hasQualification ? 2 : 0,
      total: 2,
      to: '/profile',
    },
    {
      id: 'enroll',
      label: 'Đăng ký khóa học',
      done: coursesCount > 0 ? 1 : 0,
      total: 1,
      to: '/courses',
    },
    {
      id: 'practice',
      label: 'Bài luyện đầu tiên',
      done: submissionsCount > 0 ? 1 : 0,
      total: 1,
      to: '/history',
    },
  ]
  const doneUnits = items.reduce((sum, i) => sum + i.done, 0)
  const totalUnits = items.reduce((sum, i) => sum + i.total, 0)
  const pct = totalUnits > 0 ? Math.round((doneUnits / totalUnits) * 100) : 0
  return { items, pct }
}

export function HomePage() {
  const user = useAuthStore((s) => s.user)
  const [skillFilter, setSkillFilter] = useState<'ALL' | SkillType>('ALL')

  const myCourses = useMyCourses()
  const exercises = useExercises()
  const submissions = useMySubmissions()
  const engagement = useMyEngagementSummary()
  const learningAnalytics = useMyLearningAnalytics()
  const todayVocab = useTodayVocabSummary()
  const systemDecks = useFlashcardDecks({ tab: 'system' })
  const myDecks = useFlashcardDecks({ tab: 'my' })
  const sessions = useSessionStore((s) => s.sessions)

  const drafts = Object.entries(sessions)
    .filter(([, s]) => s.title && isInProgress(s))
    .sort(([, a], [, b]) => b.updatedAt - a.updatedAt)
    .slice(0, 3)

  const coursesList = myCourses.data ?? []
  const subsList = submissions.data ?? []
  const exList = exercises.data ?? []
  const targetBand = user?.targetBand ?? 7.5

  const { items: checklist, pct: profilePct } = computeChecklist(
    user,
    coursesList.length,
    subsList.length,
  )

  const skillStats = useMemo(() => {
    return SKILLS_META.map((meta) => {
      const skillSubs = subsList.filter((s) => s.skillType === meta.key && s.status !== 'FAILED')
      const bands = skillSubs
        .map((s) => s.aiScore ?? (s.maxScore ? estimateBand(s.score ?? 0, s.maxScore) : null))
        .filter((b): b is number => b != null)
      const bestBand = bands.length > 0 ? Math.max(...bands) : null
      const latestBand = bands.length > 0 ? bands[0] : null
      const firstExercise = exList.find((e) => e.skillType === meta.key)
      return {
        ...meta,
        attempts: skillSubs.length,
        bestBand,
        latestBand,
        quickRunId: firstExercise?.id ?? null,
      }
    })
  }, [subsList, exList])

  const overallBand = useMemo(() => {
    const valid = skillStats.map((s) => s.bestBand).filter((b): b is number => b != null)
    if (valid.length === 0) return null
    const avg = valid.reduce((a, b) => a + b, 0) / valid.length
    return Math.round(avg * 2) / 2
  }, [skillStats])

  const flashcardStats = useMemo(() => {
    const allDecks = [...(systemDecks.data ?? []), ...(myDecks.data ?? [])]
    const seen = new Set<string>()
    let studied = 0
    let mastered = 0
    let completedDecks = 0
    for (const d of allDecks) {
      if (seen.has(d.id)) continue
      seen.add(d.id)
      studied += d.studiedCards ?? 0
      mastered += d.masteredCards ?? 0
      if (d.completed) completedDecks += 1
    }
    return { studied, mastered, completedDecks, totalDecks: seen.size }
  }, [systemDecks.data, myDecks.data])

  const filteredExercises =
    skillFilter === 'ALL' ? exList : exList.filter((e) => e.skillType === skillFilter)
  const stageOne = filteredExercises.filter((e) => e.ordering <= 2)
  const stageTwo = filteredExercises.filter((e) => e.ordering > 2)

  const primaryCourse = coursesList[0]
  const eng = engagement.data
  const vocab = todayVocab.data
  const streakDays = learningAnalytics.data?.currentStreakDays ?? 0

  return (
    <div className="space-y-6">
      {/* Upgraded Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-surface via-surface to-primary-soft/40 p-6 shadow-[0_12px_40px_-14px_rgba(99,102,241,0.25)] lg:px-8 lg:py-7">
        <div className="animate-float pointer-events-none absolute -right-16 -top-16 size-72 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 size-64 rounded-full bg-sky-500/15 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4 sm:items-center">
            <div className="rounded-2xl p-0.5 ring-2 ring-primary/30 shadow-md shadow-primary/15">
              <Avatar name={user?.fullName} src={user?.avatarUrl} shape="square" size="xl" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="lavender">
                  <Target className="size-3.5" /> Mục tiêu Band {formatBand(targetBand)}
                </Badge>
                {overallBand != null && (
                  <Badge tone="success-soft">
                    <Award className="size-3.5" /> Ước lượng hiện tại: Band {formatBand(overallBand)}
                  </Badge>
                )}
                <Badge tone={streakDays > 0 ? 'warning' : 'muted'}>
                  <Flame className="size-3.5" /> Chuỗi học: {streakDays} ngày liên tiếp
                </Badge>
              </div>
              <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Chào mừng trở lại, <span className="text-gradient">{user?.fullName ?? 'Học viên'}</span>
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Theo dõi năng lực 4 kỹ năng IELTS, mức tập trung Camera AI và từ vựng ôn luyện mỗi ngày.
              </p>
              <div className="mt-3.5 flex flex-wrap gap-2">
                <Button size="sm" asChild>
                  <Link to={primaryCourse ? `/courses/${primaryCourse.courseId}` : '/courses'}>
                    <GraduationCap className="size-4" />
                    {primaryCourse ? 'Tiếp tục khóa học' : 'Khám phá khóa học'}
                  </Link>
                </Button>
                <Button size="sm" variant="lavender" asChild>
                  <Link to="/flashcards">
                    <Layers className="size-4" /> Ôn Flashcards 3D
                  </Link>
                </Button>
                <Button size="sm" variant="outline" asChild>
                  <Link to="/placement-test">
                    <Compass className="size-4" /> Test đầu vào 12p
                  </Link>
                </Button>
                <Button size="sm" variant="outline" asChild>
                  <Link to="/practice-lab">
                    <Headphones className="size-4" /> Dictation & Shadowing
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Progress Ring + Popover Checklist */}
          <div className="flex items-center gap-4 self-end sm:self-center">
            <div className="flex flex-col items-center gap-2">
              <ProgressRing value={profilePct} subtitle="Hoàn thành" size={92} stroke={7} />
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 rounded-full border bg-surface px-3.5 py-1 text-xs font-semibold text-foreground shadow-sm transition-colors hover:border-primary hover:text-primary"
                  >
                    Hoàn thiện lộ trình <ChevronRight className="size-3.5" />
                  </button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-72 p-4">
                  <div className="mb-3 flex items-center justify-between border-b pb-2.5 text-xs font-bold">
                    <span>{profilePct}%</span>
                    <span className="text-muted-foreground">Hoàn thành lộ trình</span>
                  </div>
                  <ul className="space-y-2.5">
                    {checklist.map((c) => {
                      const completed = c.done >= c.total
                      return (
                        <li key={c.id}>
                          <Link
                            to={c.to}
                            className="flex items-center justify-between rounded-xl px-2 py-1.5 text-sm transition-colors hover:bg-muted"
                          >
                            <span className="flex items-center gap-2.5">
                              {completed ? (
                                <span className="flex size-5 items-center justify-center rounded-full bg-primary text-white">
                                  <Check className="size-3" />
                                </span>
                              ) : (
                                <Circle className="size-5 text-muted-foreground/50" />
                              )}
                              <span
                                className={
                                  completed ? 'font-medium text-foreground' : 'font-medium text-danger'
                                }
                              >
                                {c.label}
                              </span>
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                                completed
                                  ? 'border-primary/30 text-primary'
                                  : 'border-danger/30 text-danger'
                              }`}
                            >
                              {c.done}/{c.total}
                            </span>
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Live KPI Summary Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-interactive flex items-center gap-3.5 p-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 text-primary ring-1 ring-primary/20">
            <Award className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-muted-foreground">Band ước lượng TB</p>
            <p className="mt-0.5 text-xl font-extrabold tabular-nums">
              {overallBand != null ? `Band ${formatBand(overallBand)}` : 'Chưa có'}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {subsList.length} bài đã nộp · Mục tiêu {formatBand(targetBand)}
            </p>
          </div>
        </div>

        <div className="card-interactive flex items-center gap-3.5 p-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 text-emerald-400 ring-1 ring-emerald-500/20">
            <Activity className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-muted-foreground">Tập trung Camera AI</p>
            <p className="mt-0.5 text-xl font-extrabold tabular-nums">
              {eng?.avgFocusScore != null ? `${Number(eng.avgFocusScore).toFixed(0)}%` : '—'}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {eng?.totalSessions ?? 0} phiên đo · Sindex{' '}
              {eng?.avgSatisfactionIndex != null ? `${eng.avgSatisfactionIndex}/100` : '—'}
            </p>
          </div>
        </div>

        <Link
          to="/flashcards"
          className="card-interactive flex items-center gap-3.5 p-4"
        >
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 text-violet-400 ring-1 ring-violet-500/20">
            <Layers className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-muted-foreground">Flashcard & Từ vựng</p>
            <p className="mt-0.5 text-xl font-extrabold tabular-nums">
              {flashcardStats.mastered} thẻ thuộc
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {vocab?.totalEntries ?? 0} từ tra AI hôm nay · {flashcardStats.completedDecks} bộ xong
            </p>
          </div>
        </Link>

        <Link
          to={primaryCourse ? `/courses/${primaryCourse.courseId}` : '/courses'}
          className="card-interactive flex items-center gap-3.5 p-4"
        >
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/20 to-blue-500/20 text-sky-400 ring-1 ring-sky-500/20">
            <GraduationCap className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-muted-foreground">Tiến độ khóa học</p>
            <p className="mt-0.5 text-xl font-extrabold tabular-nums">
              {primaryCourse ? `${Math.round(primaryCourse.progressPercentage)}%` : '0%'}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {primaryCourse
                ? `${primaryCourse.completedLessons}/${primaryCourse.totalLessons} bài giảng`
                : 'Chưa ghi danh khóa học'}
            </p>
          </div>
        </Link>
      </section>

      {/* Main 2-column grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left main column */}
        <div className="space-y-6 lg:col-span-8">
          {/* 4-Skill IELTS Band Breakdown */}
          <section className="card p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold">Biểu đồ năng lực 4 kỹ năng IELTS</h2>
                <p className="text-xs text-muted-foreground">
                  Điểm Band cao nhất đạt được theo từng kỹ năng so với mục tiêu Band{' '}
                  {formatBand(targetBand)}
                </p>
              </div>
              <Link to="/history" className="text-xs font-semibold text-primary hover:underline">
                Chi tiết tiến độ
              </Link>
            </div>
            <div className="grid gap-3.5 sm:grid-cols-2">
              {skillStats.map((sk) => {
                const Icon = sk.icon
                const pct = sk.bestBand != null ? Math.min(100, (sk.bestBand / 9) * 100) : 0
                return (
                  <div
                    key={sk.key}
                    className="rounded-2xl border bg-background/50 p-3.5 transition-colors hover:border-primary/30"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            'flex size-8 items-center justify-center rounded-xl',
                            sk.softClass,
                          )}
                        >
                          <Icon className="size-4" />
                        </span>
                        <div>
                          <p className="text-sm font-bold leading-tight">{sk.label}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {sk.attempts} lượt làm
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-base font-extrabold tabular-nums text-foreground">
                          {sk.bestBand != null ? `Band ${formatBand(sk.bestBand)}` : '—'}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn('h-full rounded-full transition-all duration-500', sk.barClass)}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    {sk.quickRunId && (
                      <div className="mt-2.5 flex justify-end">
                        <Link
                          to={`/run/${sk.quickRunId}`}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                        >
                          Luyện ngay <ChevronRight className="size-3" />
                        </Link>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>

          {/* Skill Filter Bar for Exercises */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold">Lộ trình bài luyện tập & Thi thử</h2>
            <div className="inline-flex flex-wrap gap-1 rounded-xl border bg-surface p-1">
              {(
                [
                  { key: 'ALL', label: 'Tất cả' },
                  { key: 'LISTENING', label: 'Listening' },
                  { key: 'READING', label: 'Reading' },
                  { key: 'WRITING', label: 'Writing' },
                  { key: 'SPEAKING', label: 'Speaking' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setSkillFilter(tab.key)}
                  className={cn(
                    'rounded-lg px-3 py-1 text-xs font-semibold transition-colors',
                    skillFilter === tab.key
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {exercises.isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-44" />
              <Skeleton className="h-44" />
            </div>
          ) : exercises.error ? (
            <ErrorState message={errorMessage(exercises.error)} onRetry={() => exercises.refetch()} />
          ) : !filteredExercises.length ? (
            <EmptyState
              title="Chưa có bài luyện tập phù hợp"
              description="Thử chuyển bộ lọc kỹ năng khác hoặc đăng ký thêm khóa học IELTS."
              action={
                skillFilter !== 'ALL' ? (
                  <Button variant="outline" onClick={() => setSkillFilter('ALL')}>
                    Xem tất cả kỹ năng
                  </Button>
                ) : (
                  <Button asChild>
                    <Link to="/courses">Khám phá khóa học</Link>
                  </Button>
                )
              }
            />
          ) : (
            <>
              {stageOne.length > 0 && (
                <section className="relative pt-3">
                  <span className="absolute left-5 top-0 z-10 rounded-lg bg-primary px-3.5 py-1 text-xs font-bold text-white shadow-sm">
                    Giai đoạn 1 · Nền tảng
                  </span>
                  <div className="card grid gap-3.5 p-5 pt-7 sm:grid-cols-2">
                    {stageOne.map((ex) => (
                      <ExerciseHorizontalCard key={ex.id} exercise={ex} />
                    ))}
                  </div>
                </section>
              )}

              {stageTwo.length > 0 && (
                <section className="relative pt-3">
                  <span className="absolute left-5 top-0 z-10 rounded-lg bg-primary px-3.5 py-1 text-xs font-bold text-white shadow-sm">
                    Giai đoạn 2 · Tăng tốc & Thi thử
                  </span>
                  <div className="card grid gap-3.5 p-5 pt-7 sm:grid-cols-2">
                    {stageTwo.map((ex) => (
                      <ExerciseHorizontalCard key={ex.id} exercise={ex} />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}

          {/* Recent submissions compact list */}
          {subsList.length > 0 && (
            <section className="card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-bold">Lịch sử nộp bài gần đây</h2>
                <Link to="/history" className="text-xs font-semibold text-primary hover:underline">
                  Xem tất cả
                </Link>
              </div>
              <div className="divide-y">
                {subsList.slice(0, 4).map((s) => {
                  const band =
                    s.aiScore ??
                    (s.maxScore ? estimateBand(s.score ?? 0, s.maxScore) : null)
                  return (
                    <Link
                      key={s.id}
                      to={`/submissions/${s.id}`}
                      className="flex items-center justify-between gap-3 py-3 transition-colors hover:text-primary"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{s.exerciseTitle}</p>
                        <p className="text-xs text-muted-foreground">
                          {SKILL_LABEL[s.skillType]} · Lần {s.attemptNumber} ·{' '}
                          {formatDateTime(s.submittedAt)}
                        </p>
                      </div>
                      <Badge tone="lavender">Band {formatBand(band)}</Badge>
                    </Link>
                  )
                })}
              </div>
            </section>
          )}
        </div>

        {/* Right rail widgets */}
        <aside className="space-y-5 lg:col-span-4">
          {/* Personal Camera AI Focus & Sindex Widget */}
          <div className="card space-y-3.5 p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="size-4 text-emerald-500" />
                <h2 className="text-sm font-bold">Nhật ký Tập trung AI</h2>
              </div>
              <Badge tone="success-soft">
                {eng?.avgFocusScore != null ? `${Number(eng.avgFocusScore).toFixed(0)}% TB` : 'Sẵn sàng'}
              </Badge>
            </div>
            {eng && eng.recentSessions.length > 0 ? (
              <>
                <div className="flex h-20 items-end gap-2 rounded-xl bg-muted/40 px-3 pb-2 pt-3">
                  {eng.recentSessions
                    .slice()
                    .reverse()
                    .map((pt, i) => {
                      const score = Math.max(8, Math.min(100, Number(pt.focusScore ?? 0)))
                      const color =
                        score >= 70
                          ? 'bg-emerald-500'
                          : score >= 40
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                      return (
                        <div
                          key={pt.sessionId}
                          className="flex flex-1 flex-col items-center gap-1"
                          title={`Phiên #${i + 1}: Tập trung ${pt.focusScore ?? 0}%`}
                        >
                          <div className="flex h-12 w-full items-end">
                            <div
                              className={cn('w-full rounded-t-md transition-all', color)}
                              style={{ height: `${score}%` }}
                            />
                          </div>
                          <span className="text-[10px] tabular-nums text-muted-foreground">
                            {pt.focusScore != null ? `${Math.round(Number(pt.focusScore))}` : '–'}
                          </span>
                        </div>
                      )
                    })}
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-xl bg-muted/40 p-2">
                    <p className="text-[10px] text-muted-foreground">Phiên đo</p>
                    <p className="font-bold tabular-nums">{eng.totalSessions}</p>
                  </div>
                  <div className="rounded-xl bg-muted/40 p-2">
                    <p className="text-[10px] text-muted-foreground">Sindex TB</p>
                    <p className="font-bold tabular-nums text-primary">
                      {eng.avgSatisfactionIndex != null ? eng.avgSatisfactionIndex : '—'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-muted/40 p-2">
                    <p className="text-[10px] text-muted-foreground">Tổng phút</p>
                    <p className="font-bold tabular-nums">
                      {Math.max(1, Math.round(eng.totalStudySeconds / 60))}p
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-xs leading-relaxed text-muted-foreground">
                Bật Camera AI trong bài giảng hoặc bài luyện thi để hệ thống ghi nhận điểm tập trung
                và chỉ số hài lòng đa phương thức tại đây.
              </p>
            )}
          </div>

          {/* Today's AI Dictionary & Flashcards Quick Card */}
          <div className="card space-y-3 p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookMarked className="size-4 text-primary" />
                <h2 className="text-sm font-bold">Từ vựng AI hôm nay</h2>
              </div>
              <Badge tone="lavender">{vocab?.totalEntries ?? 0} từ</Badge>
            </div>
            {vocab && vocab.items.length > 0 ? (
              <ul className="divide-y text-xs">
                {vocab.items.slice(0, 4).map((w) => (
                  <li key={w.id} className="py-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-primary">{w.normalizedTerm}</span>
                      <span className="text-[11px] text-muted-foreground">{w.phonetic}</span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-muted-foreground">{w.meaningVi}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground">
                Bôi đen từ mới trong bài đọc hoặc mở hộp chat <b>Từ điển AI</b> để tự động lưu sổ
                tay ôn tập trong ngày.
              </p>
            )}
            <Button variant="outline" size="sm" className="w-full" asChild>
              <Link to="/flashcards">
                <Layers className="size-3.5" /> Mở kho Flashcards ({flashcardStats.studied} thẻ đã học)
              </Link>
            </Button>
          </div>

          {drafts.length > 0 && (
            <div className="card p-5">
              <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
                Tiếp tục làm bài dở
              </h2>
              <div className="mt-3 space-y-3">
                {drafts.map(([id, s]) => (
                  <Link
                    key={id}
                    to={`/run/${id}`}
                    className="block rounded-xl border p-3 transition-colors hover:border-primary/40 hover:bg-primary-soft/30"
                  >
                    <div className="flex items-start gap-2.5">
                      <PlayCircle className="mt-0.5 size-4 shrink-0 text-primary" />
                      <p className="line-clamp-2 text-sm font-semibold">{s.title}</p>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <ProgressBar value={answeredCount(s)} max={Math.max(1, s.questionCount)} />
                      <span className="shrink-0 text-xs font-medium text-muted-foreground">
                        {answeredCount(s)}/{s.questionCount}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Primary Course Progress Card */}
          <div className="card p-5">
            <div className="flex items-center gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                <Headphones className="size-5" />
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-bold">
                  {primaryCourse ? primaryCourse.title : 'Khám phá lộ trình IELTS'}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {primaryCourse
                    ? `${primaryCourse.completedLessons}/${primaryCourse.totalLessons} bài học (${Math.round(primaryCourse.progressPercentage)}%)`
                    : 'Đăng ký khóa học để mở khóa lộ trình'}
                </p>
              </div>
            </div>
            {primaryCourse && (
              <div className="mt-3">
                <ProgressBar value={primaryCourse.progressPercentage} max={100} />
              </div>
            )}
            <Button variant="lavender" size="sm" className="mt-4 w-full" asChild>
              <Link to={primaryCourse ? `/courses/${primaryCourse.courseId}` : '/courses'}>
                {primaryCourse ? 'Vào học ngay' : 'Chọn khóa học'}
              </Link>
            </Button>
          </div>

          {/* Highlighted Final Exam / AI Promo Card */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#4E3FA8] to-[#6B5CE7] p-6 text-white shadow-md">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Sparkles className="size-3.5" /> Đánh giá năng lực AI
            </div>
            <h3 className="mt-3 text-lg font-bold">Chinh phục Final Exam & Quy đổi CEFR</h3>
            <p className="mt-1.5 text-sm text-white/85">
              Hoàn thành bài học và bộ Flashcard bắt buộc để mở khóa kỳ thi cuối khóa và nhận Band điểm.
            </p>
            <div className="mt-4 flex items-center justify-between">
              <Link
                to="/history"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-primary transition-colors hover:bg-white/90"
              >
                <Trophy className="size-3.5" /> Xem kết quả
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
