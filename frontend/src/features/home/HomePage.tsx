import { Link } from 'react-router-dom'
import {
  Check,
  ChevronRight,
  Circle,
  Headphones,
  PlayCircle,
  Sparkles,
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
import { useExercises, useMyCourses, useMySubmissions } from '@/lib/queries'
import { formatDateTime, SKILL_LABEL } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'
import { answeredCount, isInProgress, useSessionStore } from '@/stores/session'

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
  const myCourses = useMyCourses()
  const exercises = useExercises()
  const submissions = useMySubmissions()
  const sessions = useSessionStore((s) => s.sessions)

  const drafts = Object.entries(sessions)
    .filter(([, s]) => s.title && isInProgress(s))
    .sort(([, a], [, b]) => b.updatedAt - a.updatedAt)
    .slice(0, 3)

  const coursesList = myCourses.data ?? []
  const subsList = submissions.data ?? []
  const exList = exercises.data ?? []

  const { items: checklist, pct: profilePct } = computeChecklist(
    user,
    coursesList.length,
    subsList.length,
  )

  const primaryCourse = coursesList[0]
  const stageOne = exList.filter((e) => e.ordering <= 2)
  const stageTwo = exList.filter((e) => e.ordering > 2)

  return (
    <div className="space-y-8">
      {/* Hero Banner matching the IELTSedu reference layout */}
      <section className="flex flex-col justify-between gap-6 rounded-3xl border bg-surface p-6 shadow-[0_2px_14px_rgba(78,63,168,0.05)] sm:flex-row sm:items-center lg:px-8">
        <div className="flex items-center gap-4">
          <Avatar name={user?.fullName} src={user?.avatarUrl} shape="square" size="xl" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Chào mừng, <span className="text-primary">{user?.fullName ?? 'Học viên'}</span>
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              đến với Bảng điều khiển luyện thi IELTS cá nhân của bạn
            </p>
          </div>
        </div>

        {/* Progress Ring + Popover Checklist */}
        <div className="flex items-center gap-4 self-end sm:self-center">
          <div className="flex flex-col items-center gap-2">
            <ProgressRing value={profilePct} subtitle="Hoàn thành" size={96} stroke={7} />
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
      </section>

      {/* Main 2-column grid matching the IELTSedu layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left main column: Stage / Day grouped horizontal test cards */}
        <div className="space-y-8 lg:col-span-8">
          {exercises.isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-44" />
              <Skeleton className="h-44" />
            </div>
          ) : exercises.error ? (
            <ErrorState message={errorMessage(exercises.error)} onRetry={() => exercises.refetch()} />
          ) : !exList.length ? (
            <EmptyState
              title="Chưa có bài luyện tập nào"
              description="Hãy đăng ký một khóa học IELTS để mở khóa toàn bộ bài luyện 4 kỹ năng."
              action={
                <Button asChild>
                  <Link to="/courses">Khám phá khóa học</Link>
                </Button>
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
                {subsList.slice(0, 3).map((s) => {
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

        {/* Right rail widgets matching the reference cards */}
        <aside className="space-y-5 lg:col-span-4">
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

          {/* Counselling / Study Coach Card inspired by reference */}
          <div className="card p-6 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <Headphones className="size-7" />
            </div>
            <h2 className="mt-4 text-lg font-bold leading-snug">
              {primaryCourse ? primaryCourse.title : 'Khám phá lộ trình IELTS'}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {primaryCourse
                ? `Bạn đã hoàn thành ${primaryCourse.completedLessons}/${primaryCourse.totalLessons} bài học (${primaryCourse.progressPercentage}%).`
                : 'Đăng ký khóa học để mở khóa lộ trình bài giảng video và phòng thi chuẩn.'}
            </p>
            <Button variant="lavender" className="mt-5 w-full" asChild>
              <Link
                to={
                  primaryCourse
                    ? `/courses/${primaryCourse.courseId}`
                    : '/courses'
                }
              >
                {primaryCourse ? 'Vào học ngay' : 'Chọn khóa học'}
              </Link>
            </Button>
          </div>

          {/* Highlighted Final Exam / AI Promo Card */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#4E3FA8] to-[#6B5CE7] p-6 text-white shadow-md">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Sparkles className="size-3.5" /> Đánh giá năng lực AI
            </div>
            <h3 className="mt-3 text-lg font-bold">
              Chinh phục Final Exam & Quy đổi CEFR
            </h3>
            <p className="mt-1.5 text-sm text-white/85">
              Hoàn thành các bài học trong khóa để mở khóa kỳ thi cuối khóa và nhận chứng nhận Band điểm.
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
