import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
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
      {/* Clean, calm Hero */}
      <section className="card flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <Avatar name={user?.fullName} src={user?.avatarUrl} shape="square" size="xl" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Xin chào, {user?.fullName ?? 'Học viên'}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              <span>Mục tiêu Band {formatBand(targetBand)}</span>
              <span className="text-border">•</span>
              <span className="inline-flex items-center gap-1">
                <Flame className={cn('size-3.5', streakDays > 0 ? 'text-warning' : 'text-muted-foreground')} />
                Chuỗi học {streakDays} ngày
              </span>
            </p>
            <div className="mt-3.5 flex flex-wrap gap-2">
              <Button size="sm" asChild>
                <Link to={primaryCourse ? `/courses/${primaryCourse.courseId}` : '/courses'}>
                  <GraduationCap className="size-4" />
                  {primaryCourse ? 'Tiếp tục khóa học' : 'Khám phá khóa học'}
                </Link>
              </Button>
              <Button size="sm" variant="outline" asChild>
                <Link to="/placement-test">
                  <Compass className="size-4" /> Test đầu vào 12p
                </Link>
              </Button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-center">
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-3 rounded-2xl border bg-background/60 px-3.5 py-2 text-left transition-colors hover:border-primary/40"
              >
                <ProgressRing value={profilePct} size={52} stroke={5} />
                <div>
                  <p className="text-xs font-semibold text-foreground">Hồ sơ học tập</p>
                  <p className="flex items-center gap-0.5 text-[11px] text-primary">
                    Chi tiết <ChevronRight className="size-3" />
                  </p>
                </div>
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-72 p-4">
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
      </section>

      {/* Single unified KPI bar (no 4 separate noisy cards) */}
      <section className="card grid divide-y sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        <div className="p-4 sm:px-5">
          <p className="text-xs font-medium text-muted-foreground">Band ước lượng TB</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
            {overallBand != null ? formatBand(overallBand) : '—'}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{subsList.length} bài đã nộp</p>
        </div>

        <div className="p-4 sm:px-5">
          <p className="text-xs font-medium text-muted-foreground">Tập trung Camera AI</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
            {eng?.avgFocusScore != null ? `${Number(eng.avgFocusScore).toFixed(0)}%` : '—'}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {eng?.totalSessions ?? 0} phiên · Sindex{' '}
            {eng?.avgSatisfactionIndex != null ? `${eng.avgSatisfactionIndex}` : '—'}
          </p>
        </div>

        <Link to="/flashcards" className="block p-4 transition-colors hover:bg-muted/35 sm:px-5">
          <p className="text-xs font-medium text-muted-foreground">Flashcards đã thuộc</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
            {flashcardStats.mastered}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {vocab?.totalEntries ?? 0} từ tra AI hôm nay
          </p>
        </Link>

        <Link
          to={primaryCourse ? `/courses/${primaryCourse.courseId}` : '/courses'}
          className="block p-4 transition-colors hover:bg-muted/35 sm:px-5"
        >
          <p className="text-xs font-medium text-muted-foreground">Tiến độ khóa học</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
            {primaryCourse ? `${Math.round(primaryCourse.progressPercentage)}%` : '0%'}
          </p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {primaryCourse
              ? `${primaryCourse.completedLessons}/${primaryCourse.totalLessons} bài giảng`
              : 'Chưa đăng ký khóa học'}
          </p>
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
          {/* 1. Compact 4-Skill Progress */}
          <section className="card space-y-3.5 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">Năng lực 4 kỹ năng</h2>
              <Link to="/history" className="text-xs font-medium text-primary hover:underline">
                Phân tích
              </Link>
            </div>
            <div className="space-y-3">
              {skillStats.map((sk) => {
                const pct = sk.bestBand != null ? Math.min(100, (sk.bestBand / 9) * 100) : 0
                return (
                  <div key={sk.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-foreground">{sk.label}</span>
                      <span className="tabular-nums text-muted-foreground">
                        {sk.bestBand != null ? `Band ${formatBand(sk.bestBand)}` : 'Chưa có'}
                      </span>
                    </div>
                    <ProgressBar value={pct} max={100} />
                  </div>
                )
              })}
            </div>
          </section>

          {/* 2. Active Course / Draft */}
          <section className="card space-y-3.5 p-5">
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
          </section>

          {/* 3. Quick Practice Tools & Today's Vocab */}
          <section className="card space-y-3 p-5">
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
          </section>
        </aside>
      </div>
    </div>
  )
}
