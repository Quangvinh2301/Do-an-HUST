import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, BookOpen, Eye, Flame, Headphones, Mic, PenTool, RotateCcw, Sparkles, Target } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SpotlightCard } from '@/components/ui/MotionReveal'
import { NeuralAuroraCanvas } from '@/components/ui/NeuralAuroraCanvas'
import { ProgressBar } from '@/components/ui/progress'
import { Select } from '@/components/ui/select'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states'
import { errorMessage } from '@/lib/api'
import { estimateBand, formatBand } from '@/lib/band'
import { useMyLearningAnalytics, useMySubmissions } from '@/lib/queries'
import type { QuestionType, SkillType } from '@/lib/types'
import { cn, EXERCISE_TYPE_LABEL, formatDateTime, SKILL_LABEL } from '@/lib/utils'

const QUESTION_TYPE_LABEL: Record<QuestionType, string> = {
  MULTIPLE_CHOICE: 'Trắc nghiệm (Multiple Choice)',
  MULTIPLE_SELECT: 'Chọn nhiều đáp án',
  TRUE_FALSE_NOT_GIVEN: 'True / False / Not Given',
  FILL_IN_BLANK: 'Điền từ (Fill in the Blank)',
  MATCHING: 'Nối thông tin (Matching)',
  SHORT_ANSWER: 'Trả lời ngắn (Short Answer)',
  ESSAY: 'Viết luận (Essay)',
  SPEAKING: 'Nói (Speaking)',
}

export function HistoryPage() {
  const { data, isLoading, error, refetch } = useMySubmissions()
  const analytics = useMyLearningAnalytics()
  const [skillFilter, setSkillFilter] = useState<SkillType | ''>('')

  const list = (data ?? []).filter((s) => !skillFilter || s.skillType === skillFilter)
  const la = analytics.data

  const skillAvg = (skill: SkillType) => {
    const items = (data ?? []).filter((s) => s.skillType === skill)
    if (!items.length) return null
    const bands = items.map((s) =>
      s.aiScore ?? (s.maxScore ? estimateBand(s.score ?? 0, s.maxScore) : 0),
    )
    const avg = bands.reduce((a, b) => a + b, 0) / bands.length
    return Math.round(avg * 2) / 2
  }

  return (
    <div className="space-y-6">
      <section className="bento-hero-blue animate-fade-up p-6 sm:p-7">
        <div className="arch-grid-light pointer-events-none absolute inset-0 opacity-50" />
        <NeuralAuroraCanvas variant="dark" density={18} className="opacity-85" />
        <div className="animate-aurora-a pointer-events-none absolute -right-12 -top-12 size-56 rounded-full bg-indigo-400/25 blur-3xl" />
        <div className="animate-aurora-b pointer-events-none absolute -bottom-16 left-1/3 size-52 rounded-full bg-emerald-300/20 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-0.5 text-[11px] font-bold text-white backdrop-blur-md">
              <Sparkles className="size-3 text-amber-300" />
              Phân tích tiến độ &amp; Chuỗi ngày học IELTS AI
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Tiến độ &amp; Lịch sử làm bài
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-blue-100/90">
              Theo dõi sự cải thiện Band điểm qua từng kỹ năng, chuỗi ngày học và phân tích điểm yếu theo từng dạng câu hỏi IELTS.
            </p>
          </div>
          <div className="shrink-0">
            <Select
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value as SkillType | '')}
              aria-label="Lọc theo kỹ năng"
              className="border-white/30 bg-white/95 text-slate-900 shadow-lg dark:border-white/25 dark:bg-slate-900/90 dark:text-slate-100"
            >
              <option value="">Tất cả kỹ năng</option>
              {(['LISTENING', 'READING', 'WRITING', 'SPEAKING'] as SkillType[]).map((sk) => (
                <option key={sk} value={sk}>
                  {SKILL_LABEL[sk]}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </section>

      {/* Band summary across 4 skills */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(
          [
            { sk: 'LISTENING', Icon: Headphones, grad: 'from-sky-500 to-cyan-500 shadow-sky-500/25' },
            { sk: 'READING', Icon: BookOpen, grad: 'from-blue-600 to-indigo-600 shadow-blue-500/25' },
            { sk: 'WRITING', Icon: PenTool, grad: 'from-indigo-500 to-violet-600 shadow-indigo-500/25' },
            { sk: 'SPEAKING', Icon: Mic, grad: 'from-emerald-500 to-teal-600 shadow-teal-500/25' },
          ] as const
        ).map(({ sk, Icon, grad }, idx) => {
          const avg = skillAvg(sk)
          return (
            <SpotlightCard key={sk} className={`animate-fade-up stagger-${idx + 1} flex items-center gap-3.5 p-5`}>
              <div className={`flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${grad}`}>
                <Icon className="size-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  {SKILL_LABEL[sk]}
                </p>
                <p className="text-gradient mt-0.5 text-2xl font-extrabold tabular-nums">
                  {avg !== null ? `Band ${formatBand(avg)}` : '—'}
                </p>
                <p className="text-[11px] text-muted-foreground">Band ước lượng TB</p>
              </div>
            </SpotlightCard>
          )
        })}
      </div>

      {/* Study Streak & Question-Type Weakness Analytics */}
      <div className="grid gap-6 lg:grid-cols-12">
        <SpotlightCard className="space-y-4 p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="size-4 text-warning" />
              <h2 className="text-base font-bold">Chuỗi ngày học (Study Streak)</h2>
            </div>
            <Badge tone={(la?.currentStreakDays ?? 0) > 0 ? 'warning' : 'muted'}>
              {la?.currentStreakDays ?? 0} ngày liên tiếp
            </Badge>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-xl bg-muted/40 p-3">
              <p className="text-[11px] text-muted-foreground">Hiện tại</p>
              <p className="mt-0.5 text-xl font-extrabold text-warning">
                {la?.currentStreakDays ?? 0}
              </p>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <p className="text-[11px] text-muted-foreground">Kỷ lục</p>
              <p className="mt-0.5 text-xl font-extrabold text-primary">
                {la?.longestStreakDays ?? 0}
              </p>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <p className="text-[11px] text-muted-foreground">Tổng ngày học</p>
              <p className="mt-0.5 text-xl font-extrabold text-foreground">
                {la?.totalActiveDays ?? 0}
              </p>
            </div>
          </div>

          {la && la.last7Days.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">7 ngày gần nhất</p>
              <div className="grid grid-cols-7 gap-1.5">
                {la.last7Days.map((d) => {
                  const shortDate = d.date.slice(5)
                  return (
                    <div
                      key={d.date}
                      title={`${d.date}: ${d.active ? 'Có học tập' : 'Chưa có hoạt động'}`}
                      className={cn(
                        'flex flex-col items-center justify-center rounded-xl border py-2 text-[10px] font-bold',
                        d.active
                          ? 'border-warning/40 bg-warning-soft/50 text-warning'
                          : 'bg-muted/30 text-muted-foreground',
                      )}
                    >
                      <Flame className={cn('size-3.5', !d.active && 'opacity-25')} />
                      <span className="mt-1 tabular-nums">{shortDate}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </SpotlightCard>

        <SpotlightCard className="space-y-4 p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Target className="size-4 text-primary" />
              <h2 className="text-base font-bold">Phân tích điểm yếu theo dạng câu hỏi</h2>
            </div>
            <span className="text-xs text-muted-foreground">Sắp xếp từ yếu nhất → mạnh nhất</span>
          </div>

          {!la || la.questionTypeStats.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Hoàn thành các bài Reading / Listening trắc nghiệm để hệ thống phân tích độ chính xác
              theo từng dạng câu hỏi (TFNG, Matching, Fill in Blank...).
            </p>
          ) : (
            <div className="space-y-3">
              {la.questionTypeStats.map((st) => {
                const pct = Number(st.accuracyPct)
                const isWeak = pct < 60
                return (
                  <div key={st.questionType} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="flex items-center gap-1.5 font-bold text-foreground">
                        {isWeak && <AlertTriangle className="size-3.5 text-danger" />}
                        {QUESTION_TYPE_LABEL[st.questionType] ?? st.questionType}
                      </span>
                      <span className="tabular-nums text-muted-foreground">
                        <b
                          className={
                            pct >= 80
                              ? 'text-success'
                              : pct >= 60
                                ? 'text-warning'
                                : 'text-danger'
                          }
                        >
                          {pct.toFixed(0)}%
                        </b>{' '}
                        ({st.correctCount}/{st.totalAnswered} câu đúng)
                      </span>
                    </div>
                    <ProgressBar value={pct} max={100} />
                  </div>
                )
              })}
            </div>
          )}
        </SpotlightCard>
      </div>

      {isLoading ? (
        <Skeleton className="h-64" />
      ) : error ? (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      ) : !list.length ? (
        <EmptyState
          title="Chưa có lượt nộp bài nào"
          description="Hoàn thành một bài luyện Listening, Reading, Writing hoặc Speaking để xem phân tích chi tiết."
          action={
            <Button asChild>
              <Link to="/">Về bảng điều khiển</Link>
            </Button>
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Bài luyện tập</th>
                  <th className="px-4 py-3.5 font-semibold">Kỹ năng</th>
                  <th className="px-4 py-3.5 font-semibold">Điểm / Band</th>
                  <th className="px-4 py-3.5 font-semibold">Thời gian nộp</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {list.map((sub) => {
                  const band =
                    sub.aiScore ??
                    (sub.maxScore ? estimateBand(sub.score ?? 0, sub.maxScore) : null)
                  return (
                    <tr key={sub.id} className="hover:bg-muted/25">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-foreground">{sub.exerciseTitle}</p>
                        <p className="text-xs text-muted-foreground">
                          {EXERCISE_TYPE_LABEL[sub.exerciseType]} · Lần {sub.attemptNumber}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge tone="lavender">{SKILL_LABEL[sub.skillType]}</Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <Badge tone="success">Band {formatBand(band)}</Badge>
                          {sub.gradingMethod === 'AUTO' && sub.maxScore !== null && (
                            <span className="text-xs text-muted-foreground">
                              ({sub.score}/{sub.maxScore})
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        {formatDateTime(sub.submittedAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex gap-2">
                          <Button variant="lavender" size="sm" asChild>
                            <Link to={`/submissions/${sub.id}`}>
                              <Eye /> Kết quả
                            </Link>
                          </Button>
                          <Button variant="outline" size="sm" asChild>
                            <Link to={`/run/${sub.exerciseId}`}>
                              <RotateCcw /> Làm lại
                            </Link>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
