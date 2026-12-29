import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  BookMarked,
  Check,
  ChevronRight,
  Circle,
  Compass,
  Flame,
  GraduationCap,
  Headphones,
  Layers,
  PlayCircle,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { ExerciseHorizontalCard } from '@/components/ExerciseHorizontalCard'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/menu'
import { SpotlightCard } from '@/components/ui/MotionReveal'
import { NeuralAuroraCanvas } from '@/components/ui/NeuralAuroraCanvas'
import { ProgressBar, ProgressRing } from '@/components/ui/progress'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states'
import { TiltStage3D } from '@/components/ui/TiltStage3D'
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

const SKILLS: SkillType[] = ['LISTENING', 'READING', 'WRITING', 'SPEAKING']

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

function SkillRadarChart({
  stats,
}: {
  stats: { key: SkillType; label: string; bestBand: number | null }[]
}) {
  const cx = 132
  const cy = 98
  const maxR = 60
  // Order: Listening (top), Reading (right), Writing (bottom), Speaking (left)
  const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI]
  const ptsForRadius = (r: number) =>
    angles.map((a) => `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`).join(' ')

  const dataPoints = stats.map((sk, idx) => {
    const band = sk.bestBand ?? 0
    const r = (Math.min(9, Math.max(0, band)) / 9) * maxR
    const a = angles[idx] ?? 0
    return {
      x: cx + Math.cos(a) * r,
      y: cy + Math.sin(a) * r,
      label: sk.label,
      band: sk.bestBand,
    }
  })

  return (
    <div className="flex justify-center">
      <svg viewBox="0 0 264 196" className="w-full max-w-[264px]" aria-label="Biểu đồ năng lực 4 kỹ năng IELTS">
        <defs>
          <linearGradient id="radar-fill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#0D9488" stopOpacity="0.28" />
          </linearGradient>
        </defs>
        {[0.33, 0.66, 1].map((scale) => (
          <polygon
            key={scale}
            points={ptsForRadius(maxR * scale)}
            fill="none"
            className="stroke-border"
            strokeWidth="1"
            strokeDasharray={scale < 1 ? '2 3' : undefined}
          />
        ))}
        {angles.map((a, i) => (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={cx + Math.cos(a) * maxR}
            y2={cy + Math.sin(a) * maxR}
            className="stroke-border"
            strokeWidth="1"
          />
        ))}
        <polygon
          points={dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
          fill="url(#radar-fill)"
          stroke="#2563EB"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {dataPoints.map((p) => (
          <circle
            key={p.label}
            cx={p.x}
            cy={p.y}
            r="3.5"
            className="fill-primary stroke-surface"
            strokeWidth="2"
          />
        ))}
        <text x={cx} y={22} textAnchor="middle" className="fill-foreground text-[11px] font-bold">
          Listening
        </text>
        <text x={cx + maxR + 10} y={cy + 4} textAnchor="start" className="fill-foreground text-[11px] font-bold">
          Reading
        </text>
        <text x={cx} y={182} textAnchor="middle" className="fill-foreground text-[11px] font-bold">
          Writing
        </text>
        <text x={cx - maxR - 10} y={cy + 4} textAnchor="end" className="fill-foreground text-[11px] font-bold">
          Speaking
        </text>
      </svg>
    </div>
  )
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
    .slice(0, 2)

  const coursesList = myCourses.data ?? []
  const subsList = submissions.data ?? []
  const exList = exercises.data ?? []
  const targetBand = user?.targetBand ?? 7.5
  const streakDays = learningAnalytics.data?.currentStreakDays ?? 0

  const { items: checklist, pct: profilePct } = computeChecklist(
    user,
    coursesList.length,
    subsList.length,
  )

  const skillStats = useMemo(() => {
    return SKILLS.map((key) => {
      const skillSubs = subsList.filter((s) => s.skillType === key && s.status !== 'FAILED')
      const bands = skillSubs
        .map((s) => s.aiScore ?? (s.maxScore ? estimateBand(s.score ?? 0, s.maxScore) : null))
        .filter((b): b is number => b != null)
      const bestBand = bands.length > 0 ? Math.max(...bands) : null
      return { key, label: SKILL_LABEL[key], attempts: skillSubs.length, bestBand }
    })
  }, [subsList])

  const overallBand = useMemo(() => {
    const valid = skillStats.map((s) => s.bestBand).filter((b): b is number => b != null)
    if (valid.length === 0) return null
    const avg = valid.reduce((a, b) => a + b, 0) / valid.length
    return Math.round(avg * 2) / 2
  }, [skillStats])

  const flashcardStats = useMemo(() => {
    const allDecks = [...(systemDecks.data ?? []), ...(myDecks.data ?? [])]
    const seen = new Set<string>()
    let mastered = 0
    for (const d of allDecks) {
      if (seen.has(d.id)) continue
      seen.add(d.id)
      mastered += d.masteredCards ?? 0
    }
    return { mastered, totalDecks: seen.size }
  }, [systemDecks.data, myDecks.data])

  const enrolledCourseIds = useMemo(
    () => new Set(coursesList.map((c) => c.courseId)),
    [coursesList],
  )
  const accessibleExercises = useMemo(
    () => exList.filter((e) => enrolledCourseIds.has(e.courseId)),
    [exList, enrolledCourseIds],
  )
  const filteredExercises =
    skillFilter === 'ALL'
      ? accessibleExercises
      : accessibleExercises.filter((e) => e.skillType === skillFilter)
  const visibleExercises = filteredExercises.slice(0, 6)

  const primaryCourse = coursesList[0]
  const eng = engagement.data
  const vocab = todayVocab.data

  return (
    <div className="space-y-6">
      {/* Row 1: Flagship Cinematic Neural Aurora Hero + 3D Rotating-Beam Band Card */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="bento-hero-blue animate-fade-up flex flex-col justify-between p-6 sm:p-7 lg:col-span-8">
          <NeuralAuroraCanvas variant="dark" density={22} className="opacity-85" />
          <div className="animate-aurora-a pointer-events-none absolute -right-14 -top-14 size-64 rounded-full bg-sky-300/25 blur-3xl" />
          <div className="animate-aurora-b pointer-events-none absolute -bottom-16 left-1/3 size-56 rounded-full bg-emerald-300/25 blur-3xl" />

          <div className="relative z-10 flex items-start gap-4">
            <div className="rounded-2xl bg-white/15 p-1 shadow-lg ring-1 ring-white/30 backdrop-blur-md">
              <Avatar name={user?.fullName} src={user?.avatarUrl} shape="square" size="xl" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-0.5 text-[11px] font-bold text-white backdrop-blur-md">
                  <Sparkles className="size-3 text-amber-300" />
                  {user?.studentOrg ?? 'Lộ trình IELTS AI'}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-200 backdrop-blur-md">
                  <Flame className={cn('size-3', streakDays > 0 ? 'animate-pulse text-amber-300' : 'text-white/70')} />
                  Chuỗi {streakDays} ngày
                </span>
                {user?.planTier && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-200 backdrop-blur-md">
                    Gói {user.planTier}
                  </span>
                )}
              </div>
              <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-[30px]">
                Xin chào, {user?.fullName ?? 'Học viên'}
              </h1>
              <p className="mt-1 text-sm text-blue-100/90">
                Mục tiêu hiện tại <b className="text-amber-200">Band {formatBand(targetBand)}</b> ·
                Hãy hoàn thành bài luyện tập hôm nay để giữ nhịp tiến độ.
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-6 flex flex-wrap items-center gap-2.5">
            <Button
              size="sm"
              className="bg-white bg-none text-blue-700 shadow-lg hover:bg-blue-50"
              asChild
            >
              <Link to={primaryCourse ? `/courses/${primaryCourse.courseId}` : '/courses'}>
                <GraduationCap className="size-4" />
                {primaryCourse ? 'Tiếp tục khóa học' : 'Khám phá khóa học'}
              </Link>
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="border-white/30 bg-white/[0.12] text-white hover:border-white/50 hover:bg-white/20"
              asChild
            >
              <Link to="/placement-test">
                <Compass className="size-4" /> Test đầu vào 12p
              </Link>
            </Button>
          </div>
        </div>

        {/* Right Bento: 3D Tilt + Conic Light-Beam Band Estimate Card */}
        <div className="animate-fade-up stagger-1 lg:col-span-4">
          <TiltStage3D maxTilt={5} className="h-full rounded-3xl">
            <div className="beam-card h-full">
              <div className="beam-card-inner flex flex-col justify-between p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Band ước lượng TB
                    </p>
                    <div className="mt-1.5 flex items-baseline gap-1.5">
                      <span className="text-gradient text-4xl font-extrabold leading-none tabular-nums">
                        {overallBand != null ? formatBand(overallBand) : '—'}
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground">/ 9.0</span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{subsList.length} bài đã nộp</p>
                  </div>

                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        className="flex flex-col items-center rounded-2xl border border-border/80 bg-background/70 p-2.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:bg-primary-soft/35 hover:shadow-md"
                        title="Xem tiến độ hồ sơ học tập"
                      >
                        <ProgressRing value={profilePct} size={58} stroke={5} />
                        <span className="mt-1 flex items-center gap-0.5 text-[10px] font-bold text-primary">
                          Hồ sơ <ChevronRight className="size-3" />
                        </span>
                      </button>
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-72 rounded-2xl p-4">
                      <div className="mb-3 flex items-center justify-between border-b pb-2.5 text-xs font-bold">
                        <span>{profilePct}% hoàn thành</span>
                        <span className="text-muted-foreground">Lộ trình khởi đầu</span>
                      </div>
                      <ul className="space-y-2">
                        {checklist.map((c) => {
                          const completed = c.done >= c.total
                          return (
                            <li key={c.id}>
                              <Link
                                to={c.to}
                                className="flex items-center justify-between rounded-xl px-2 py-1.5 text-sm hover:bg-muted"
                              >
                                <span className="flex items-center gap-2">
                                  {completed ? (
                                    <span className="flex size-4 items-center justify-center rounded-full bg-primary text-white">
                                      <Check className="size-3" />
                                    </span>
                                  ) : (
                                    <Circle className="size-4 text-muted-foreground/50" />
                                  )}
                                  <span className={completed ? 'text-foreground' : 'text-muted-foreground'}>
                                    {c.label}
                                  </span>
                                </span>
                                <span className="text-xs font-semibold text-muted-foreground">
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

                <div className="mt-4 flex items-center justify-between gap-2 border-t pt-3.5 text-xs">
                  <span className="truncate text-muted-foreground">
                    Tập trung AI:{' '}
                    <b className="text-foreground">
                      {eng?.avgFocusScore != null ? `${Number(eng.avgFocusScore).toFixed(0)}%` : '—'}
                    </b>
                  </span>
                  <Link to="/history" className="shrink-0 whitespace-nowrap font-bold text-primary hover:underline">
                    Xem báo cáo →
                  </Link>
                </div>
              </div>
            </div>
          </TiltStage3D>
        </div>
      </section>

      {/* Row 2: 4 Staggered Spotlight KPI Cards with Luminous Gradient Icons */}
      <section className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <SpotlightCard className="animate-fade-up stagger-1 flex items-center gap-3 p-3.5 xl:p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25 xl:size-11">
            <Trophy className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium leading-tight text-muted-foreground xl:text-xs">Mục tiêu cá nhân</p>
            <p className="mt-0.5 whitespace-nowrap text-lg font-extrabold tabular-nums text-foreground xl:text-2xl">
              Band {formatBand(targetBand)}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {overallBand != null
                ? overallBand >= targetBand
                  ? 'Đã đạt mục tiêu'
                  : `Còn ${formatBand(targetBand - overallBand)} Band`
                : 'Chưa có bài chấm'}
            </p>
          </div>
        </SpotlightCard>

        <Link to="/ai-lab" className="block animate-fade-up stagger-2">
          <SpotlightCard className="flex h-full items-center gap-3 p-3.5 xl:p-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-teal-500/25 xl:size-11">
              <Activity className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-medium leading-tight text-muted-foreground xl:text-xs">Tập trung Camera AI</p>
              <p className="mt-0.5 whitespace-nowrap text-lg font-extrabold tabular-nums text-foreground xl:text-2xl">
                {eng?.avgFocusScore != null ? `${Number(eng.avgFocusScore).toFixed(0)}%` : '—'}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {eng?.totalSessions ?? 0} phiên · S-Index{' '}
                {eng?.avgSatisfactionIndex != null ? `${eng.avgSatisfactionIndex}` : '—'}
              </p>
            </div>
          </SpotlightCard>
        </Link>

        <Link to="/flashcards" className="block animate-fade-up stagger-3">
          <SpotlightCard className="flex h-full items-center gap-3 p-3.5 xl:p-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25 xl:size-11">
              <Layers className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-medium leading-tight text-muted-foreground xl:text-xs">Flashcards đã thuộc</p>
              <p className="mt-0.5 whitespace-nowrap text-lg font-extrabold tabular-nums text-foreground xl:text-2xl">
                {flashcardStats.mastered}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {vocab?.totalEntries ?? 0} từ tra AI hôm nay
              </p>
            </div>
          </SpotlightCard>
        </Link>

        <Link
          to={primaryCourse ? `/courses/${primaryCourse.courseId}` : '/courses'}
          className="block animate-fade-up stagger-4"
        >
          <SpotlightCard className="flex h-full items-center gap-3 p-3.5 xl:p-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-500/25 xl:size-11">
              <GraduationCap className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-medium leading-tight text-muted-foreground xl:text-xs">Tiến độ khóa học</p>
              <p className="mt-0.5 whitespace-nowrap text-lg font-extrabold tabular-nums text-foreground xl:text-2xl">
                {primaryCourse ? `${Math.round(primaryCourse.progressPercentage)}%` : '0%'}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {primaryCourse
                  ? `${primaryCourse.completedLessons}/${primaryCourse.totalLessons} bài giảng`
                  : 'Chưa đăng ký khóa học'}
              </p>
            </div>
          </SpotlightCard>
        </Link>
      </section>

      {/* Main 2-column grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left main column: Exercises + Recent Submissions */}
        <div className="space-y-6 lg:col-span-8">
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-foreground">Bài luyện tập đề xuất</h2>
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
                      'rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
                      skillFilter === tab.key
                        ? 'bg-primary text-white'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {exercises.isLoading ? (
              <Skeleton className="h-52" />
            ) : exercises.error ? (
              <ErrorState
                message={errorMessage(exercises.error)}
                onRetry={() => exercises.refetch()}
              />
            ) : !visibleExercises.length ? (
              <EmptyState
                title="Chưa có bài luyện tập phù hợp"
                description="Chọn kỹ năng khác hoặc đăng ký thêm khóa học IELTS."
                action={
                  skillFilter !== 'ALL' ? (
                    <Button variant="outline" size="sm" onClick={() => setSkillFilter('ALL')}>
                      Xem tất cả kỹ năng
                    </Button>
                  ) : (
                    <Button size="sm" asChild>
                      <Link to="/courses">Xem khóa học</Link>
                    </Button>
                  )
                }
              />
            ) : (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  {visibleExercises.map((ex) => (
                    <ExerciseHorizontalCard key={ex.id} exercise={ex} />
                  ))}
                </div>
                {filteredExercises.length > visibleExercises.length && (
                  <div className="text-right">
                    <Link
                      to="/courses"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      Xem thêm bài tập trong các khóa học ({filteredExercises.length} bài)
                      <ChevronRight className="size-3.5" />
                    </Link>
                  </div>
                )}
              </>
            )}
          </section>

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
                        <p className="truncate text-sm font-medium">{s.exerciseTitle}</p>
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

        {/* Right rail: 3 calm, non-duplicated cards */}
        <aside className="space-y-5 lg:col-span-4">
          {/* 1. 4-Skill Radar Chart & Compact Band Breakdown */}
          <SpotlightCard className="space-y-4 p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="truncate text-sm font-bold text-foreground">Năng lực 4 kỹ năng</h2>
              <Link to="/history" className="shrink-0 whitespace-nowrap text-xs font-semibold text-primary hover:underline">
                Phân tích →
              </Link>
            </div>
            <SkillRadarChart stats={skillStats} />
            <div className="grid grid-cols-2 gap-2 pt-1">
              {skillStats.map((sk) => (
                <div
                  key={sk.key}
                  className="flex flex-col justify-between gap-0.5 rounded-xl border border-border/70 bg-background/60 px-3 py-2 text-xs transition-colors hover:border-primary/35"
                >
                  <span className="font-medium text-muted-foreground">{sk.label}</span>
                  <span className="text-sm font-extrabold tabular-nums text-foreground">
                    {sk.bestBand != null ? `Band ${formatBand(sk.bestBand)}` : 'Chưa chấm'}
                  </span>
                </div>
              ))}
            </div>
          </SpotlightCard>

          {/* 2. Active Course / Draft */}
          <SpotlightCard className="space-y-3.5 p-5">
            <h2 className="text-sm font-bold">
              {primaryCourse ? primaryCourse.title : 'Khóa học của bạn'}
            </h2>
            {primaryCourse ? (
              <>
                <p className="text-xs text-muted-foreground">
                  Hoàn thành {primaryCourse.completedLessons}/{primaryCourse.totalLessons} bài học (
                  {Math.round(primaryCourse.progressPercentage)}%)
                </p>
                <ProgressBar value={primaryCourse.progressPercentage} max={100} />
              </>
            ) : (
              <p className="text-xs text-muted-foreground">
                Chọn khóa học phù hợp từ 8 lộ trình IELTS 0 → 8.5+.
              </p>
            )}

            {drafts.length > 0 && (
              <div className="space-y-2 border-t pt-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Bài làm dở
                </p>
                {drafts.map(([id, s]) => (
                  <Link
                    key={id}
                    to={`/run/${id}`}
                    className="flex items-center justify-between gap-2 rounded-xl bg-muted/40 px-3 py-2 text-xs hover:bg-muted"
                  >
                    <span className="flex min-w-0 items-center gap-2 font-medium">
                      <PlayCircle className="size-3.5 shrink-0 text-primary" />
                      <span className="truncate">{s.title}</span>
                    </span>
                    <span className="shrink-0 text-muted-foreground">
                      {answeredCount(s)}/{s.questionCount}
                    </span>
                  </Link>
                ))}
              </div>
            )}

            <Button variant="lavender" size="sm" className="w-full" asChild>
              <Link to={primaryCourse ? `/courses/${primaryCourse.courseId}` : '/courses'}>
                {primaryCourse ? 'Vào học tiếp' : 'Xem tất cả khóa học'}
              </Link>
            </Button>
          </SpotlightCard>

          {/* 3. Quick Practice Tools & Today's Vocab */}
          <SpotlightCard className="space-y-3 p-5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-bold">
                <BookMarked className="size-4 text-primary" /> Ôn luyện nhanh
              </h2>
              {vocab && vocab.totalEntries > 0 && (
                <span className="text-xs text-muted-foreground">{vocab.totalEntries} từ hôm nay</span>
              )}
            </div>
            <div className="space-y-2">
              <Link
                to="/practice-lab"
                className="flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors hover:border-primary/40 hover:bg-muted/40"
              >
                <span className="flex items-center gap-2.5">
                  <Headphones className="size-4 text-primary" /> Dictation & Shadowing
                </span>
                <ChevronRight className="size-4 text-muted-foreground" />
              </Link>
              <Link
                to="/flashcards"
                className="flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors hover:border-primary/40 hover:bg-muted/40"
              >
                <span className="flex items-center gap-2.5">
                  <Layers className="size-4 text-primary" /> Flashcards từ vựng
                </span>
                <ChevronRight className="size-4 text-muted-foreground" />
              </Link>
            </div>
          </SpotlightCard>
        </aside>
      </div>
    </div>
  )
}
