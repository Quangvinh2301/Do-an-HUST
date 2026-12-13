import { useEffect, useState } from 'react'
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Download,
  Eye,
  HeartHandshake,
  MessageSquareText,
  MessageSquareWarning,
  Sparkles,
  Users,
} from 'lucide-react'
import { PageTitle } from '@/components/PageHeading'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Field, Input, Textarea } from '@/components/ui/input'
import { ProgressBar } from '@/components/ui/progress'
import { Select } from '@/components/ui/select'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states'
import { SpeakingAudioPlayer } from '@/features/submissions/SpeakingAudioPlayer'
import { errorMessage } from '@/lib/api'
import { formatBand } from '@/lib/band'
import {
  useCourses,
  useReviewSubmission,
  useSubmission,
  useTeacherAnalytics,
} from '@/lib/queries'
import {
  cn,
  DIFFICULTY_SHORT,
  EXERCISE_TYPE_LABEL,
  formatClock,
  formatDateTime,
  SKILL_LABEL,
} from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/stores/toast'

function KpiCard({
  icon: Icon,
  label,
  value,
  sub,
  tone,
}: {
  icon: typeof Activity
  label: string
  value: string
  sub?: string
  tone: 'primary' | 'success' | 'info' | 'warning'
}) {
  const styles = {
    primary: 'bg-primary-soft text-primary',
    success: 'bg-success-soft text-success',
    info: 'bg-info-soft text-info',
    warning: 'bg-warning-soft text-warning',
  }[tone]

  return (
    <div className="card flex items-center gap-4 p-5">
      <div className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${styles}`}>
        <Icon className="size-6" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-muted-foreground">{label}</p>
        <p className="mt-0.5 text-2xl font-extrabold tabular-nums">{value}</p>
        {sub && <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{sub}</p>}
      </div>
    </div>
  )
}

function sentimentBadge(label: string | null) {
  if (!label) return <Badge tone="muted">Chưa đánh giá</Badge>
  const upper = label.toUpperCase()
  if (upper.includes('POS') || upper === 'SATISFIED') {
    return <Badge tone="success-soft">Tích cực</Badge>
  }
  if (upper.includes('NEG') || upper === 'UNSATISFIED') {
    return <Badge tone="danger">Tiêu cực</Badge>
  }
  return <Badge tone="warning">Trung tính</Badge>
}

function SubmissionPreviewDialog({
  submissionId,
  onClose,
}: {
  submissionId: string | null
  onClose: () => void
}) {
  const { data: sub, isLoading, error } = useSubmission(submissionId ?? undefined)
  const reviewMutation = useReviewSubmission()
  const [overrideScore, setOverrideScore] = useState('')
  const [reviewNote, setReviewNote] = useState('')

  useEffect(() => {
    if (!sub) return
    const initialBand = sub.teacherOverrideScore ?? sub.aiScore ?? sub.score
    setOverrideScore(initialBand != null ? String(initialBand) : '')
    setReviewNote(sub.teacherReviewNote ?? '')
  }, [sub])

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!sub) return
    const note = reviewNote.trim()
    if (!note) {
      toast.error('Vui lòng nhập nhận xét chấm lại cho học viên.')
      return
    }
    const parsed = overrideScore.trim() === '' ? null : Number(overrideScore)
    if (parsed !== null && (!Number.isFinite(parsed) || parsed < 0 || parsed > 9)) {
      toast.error('Điểm Band điều chỉnh phải nằm trong khoảng 0.0 – 9.0.')
      return
    }
    try {
      await reviewMutation.mutateAsync({
        submissionId: sub.id,
        overrideScore: parsed,
        reviewNote: note,
      })
      toast.success('Đã lưu kết quả chấm phúc khảo', 'Điểm và nhận xét đã cập nhật cho học viên.')
      onClose()
    } catch (err) {
      toast.error('Không thể lưu kết quả chấm lại', errorMessage(err))
    }
  }

  return (
    <Dialog open={Boolean(submissionId)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
        <DialogTitle className="text-lg font-bold">Chi tiết bài nộp học viên</DialogTitle>
        {isLoading ? (
          <Skeleton className="mt-4 h-44" />
        ) : error || !sub ? (
          <p className="mt-4 text-sm text-danger">{errorMessage(error)}</p>
        ) : (
          <div className="mt-4 space-y-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="lavender">{SKILL_LABEL[sub.skillType]}</Badge>
              <Badge tone="primary">{EXERCISE_TYPE_LABEL[sub.exerciseType]}</Badge>
              <Badge tone="info">Lần thử #{sub.attemptNumber}</Badge>
              {sub.aiScore != null ? (
                <Badge tone="success">AI Band {formatBand(sub.aiScore)}</Badge>
              ) : (
                <Badge tone="success">
                  Điểm: {sub.score ?? 0}/{sub.maxScore ?? 0}
                </Badge>
              )}
              {sub.appealStatus === 'PENDING' && <Badge tone="warning">Chờ phúc khảo</Badge>}
              {sub.appealStatus === 'RESOLVED' && (
                <Badge tone="success-soft">
                  GV đã chấm: Band {formatBand(sub.teacherOverrideScore ?? sub.aiScore ?? 0)}
                </Badge>
              )}
            </div>

            <div>
              <p className="font-bold text-foreground">{sub.exerciseTitle}</p>
              <p className="text-xs text-muted-foreground">
                Nộp lúc {formatDateTime(sub.submittedAt)}
              </p>
            </div>

            {sub.appealReason && (
              <div className="rounded-xl border border-warning/40 bg-warning-soft/20 p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-warning">
                  Yêu cầu phúc khảo từ học viên
                </p>
                <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-foreground">
                  {sub.appealReason}
                </p>
              </div>
            )}

            {sub.skillType === 'SPEAKING' && (
              <SpeakingAudioPlayer submissionId={sub.id} hasAudio={Boolean(sub.mediaUrl)} />
            )}

            {sub.summary && (
              <div className="rounded-xl border bg-primary-soft/40 p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  Nhận xét tổng quan từ AI
                </p>
                <p className="mt-1 whitespace-pre-line text-foreground/90">{sub.summary}</p>
              </div>
            )}

            {sub.criteria && sub.criteria.length > 0 && (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {sub.criteria.map((c) => (
                  <div key={c.id} className="rounded-xl border p-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold leading-snug">{c.name}</span>
                      <Badge tone="primary" className="shrink-0 whitespace-nowrap">
                        Band {formatBand(c.band)}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-xs text-muted-foreground">{c.comment}</p>
                  </div>
                ))}
              </div>
            )}

            {(sub.essayText || sub.transcript) && (
              <div className="rounded-xl border bg-muted/30 p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  {sub.skillType === 'SPEAKING' ? 'Transcript bài nói' : 'Bài viết của học viên'}
                </p>
                <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed">
                  {sub.essayText ?? sub.transcript}
                </p>
              </div>
            )}

            {(sub.skillType === 'WRITING' ||
              sub.skillType === 'SPEAKING' ||
              sub.appealStatus === 'PENDING' ||
              sub.appealStatus === 'RESOLVED') && (
              <form
                onSubmit={handleReviewSubmit}
                className="space-y-3 rounded-2xl border border-primary/30 bg-primary-soft/15 p-4"
              >
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                    <CheckCircle2 className="size-4" /> Chấm phúc khảo / Điều chỉnh điểm (Giảng viên)
                  </p>
                  {sub.reviewedBy && (
                    <span className="text-[11px] text-muted-foreground">
                      Lần trước: {sub.reviewedBy}
                    </span>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field label="Band mới (0.0 – 9.0)" htmlFor="override-band">
                    <Input
                      id="override-band"
                      type="number"
                      step="0.5"
                      min="0"
                      max="9"
                      value={overrideScore}
                      onChange={(e) => setOverrideScore(e.target.value)}
                      placeholder="VD: 6.5"
                    />
                  </Field>
                  <div className="sm:col-span-2">
                    <Field label="Nhận xét & giải thích từ Giảng viên" htmlFor="review-note">
                      <Textarea
                        id="review-note"
                        rows={2}
                        value={reviewNote}
                        onChange={(e) => setReviewNote(e.target.value)}
                        placeholder="Giải thích lý do giữ nguyên hoặc điều chỉnh Band điểm cho học viên..."
                        required
                      />
                    </Field>
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button type="submit" size="sm" disabled={reviewMutation.isPending}>
                    {reviewMutation.isPending ? 'Đang lưu...' : 'Xác nhận chấm phúc khảo'}
                  </Button>
                </div>
              </form>
            )}

            {sub.skillType !== 'WRITING' &&
              sub.skillType !== 'SPEAKING' &&
              sub.answers.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Chi tiết câu trả lời ({sub.answers.length} câu)
                  </p>
                  <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                    {sub.answers.map((a, idx) => (
                      <div key={a.questionId} className="rounded-xl border p-2.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold">
                            Câu {idx + 1}. {a.questionText}
                          </span>
                          <Badge tone={a.correct ? 'success-soft' : 'danger'}>
                            {a.correct ? 'Đúng' : 'Sai'}
                          </Badge>
                        </div>
                        <p className="mt-1 text-muted-foreground">
                          Học viên chọn:{' '}
                          <b className="text-foreground">
                            {a.answerText ||
                              (a.selectedOptionTexts?.length
                                ? a.selectedOptionTexts.join(', ')
                                : 'Bỏ trống')}
                          </b>{' '}
                          · Đáp án đúng:{' '}
                          <b className="text-success">
                            {a.correctOptionTexts.join(', ') || '—'}
                          </b>
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export function TeacherAnalyticsPage() {
  const user = useAuthStore((s) => s.user)
  const [selectedCourseId, setSelectedCourseId] = useState<string>('')
  const [activeTab, setActiveTab] = useState<'sessions' | 'submissions' | 'appeals'>('sessions')
  const [previewSubId, setPreviewSubId] = useState<string | null>(null)

  const coursesQuery = useCourses()
  const managedCourses = (coursesQuery.data ?? []).filter(
    (c) => user?.role === 'ADMIN' || !user?.id || c.teacherId === user.id,
  )

  const analytics = useTeacherAnalytics(selectedCourseId || undefined)

  const data = analytics.data
  const appealedSubmissions = (data?.recentSubmissions ?? [])
    .filter((s) => s.appealStatus && s.appealStatus !== 'NONE')
    .sort((a, b) => (a.appealStatus === 'PENDING' ? -1 : b.appealStatus === 'PENDING' ? 1 : 0))
  const totalSentiment =
    (data?.sentimentCounts.positive ?? 0) +
    (data?.sentimentCounts.neutral ?? 0) +
    (data?.sentimentCounts.negative ?? 0)

  const pct = (part: number, total: number) =>
    total > 0 ? Math.round((part / total) * 100) : 0

  const exportAnalyticsCsv = () => {
    if (!data) return
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const lines: string[] = []
    lines.push('=== TỔNG QUAN PHÂN TÍCH AI LỚP HỌC ===')
    lines.push(
      'Tổng khóa học,Tổng học viên,Tổng phiên AI,Tập trung TB (%),Sindex TB,Tổng sao nhãng,Tổng bài nộp,Band AI TB,Phúc khảo chờ duyệt',
    )
    lines.push(
      [
        data.summary.totalCourses,
        data.summary.totalEnrolledStudents,
        data.summary.totalStudySessions,
        data.summary.avgFocusScore ?? '',
        data.summary.avgSatisfactionIndex ?? '',
        data.summary.totalDistractions,
        data.summary.totalSubmissions,
        data.summary.avgAiBand ?? '',
        data.summary.pendingAppealsCount,
      ]
        .map(esc)
        .join(','),
    )
    lines.push('')
    lines.push('=== HIỆU QUẢ THEO KHÓA HỌC ===')
    lines.push('Khóa học,Trình độ,Học viên,Tiến độ TB (%),Phiên AI,Tập trung TB (%),Sindex TB,Số bài nộp')
    for (const c of data.courseStats) {
      lines.push(
        [
          c.title,
          DIFFICULTY_SHORT[c.difficultyLevel],
          c.enrolledCount,
          c.avgProgressPct,
          c.sessionsCount,
          c.avgFocusScore ?? '',
          c.avgSatisfactionIndex ?? '',
          c.submissionsCount,
        ]
          .map(esc)
          .join(','),
      )
    }
    lines.push('')
    lines.push('=== CHI TIẾT BÀI NỘP & PHÚC KHẢO ===')
    lines.push('Học viên,Email,Khóa học,Bài tập,Kỹ năng,Điểm AI/Band,Trạng thái phúc khảo,Điểm GV điều chỉnh,Lý do phúc khảo')
    for (const s of data.recentSubmissions) {
      lines.push(
        [
          s.studentName,
          s.studentEmail,
          s.courseTitle,
          s.exerciseTitle,
          SKILL_LABEL[s.skillType],
          s.aiScore ?? s.score ?? '',
          s.appealStatus ?? 'NONE',
          s.teacherOverrideScore ?? '',
          s.appealReason ?? '',
        ]
          .map(esc)
          .join(','),
      )
    }
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `bao-cao-ai-lop-hoc-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Đã xuất báo cáo lớp học CSV', 'Có thể mở trực tiếp bằng Microsoft Excel.')
  }

  return (
    <div className="space-y-6">
      <PageTitle
        title="Phân tích AI & Tiến độ lớp học"
        subtitle="Theo dõi mức độ tập trung từ Camera AI, chỉ số hài lòng đa phương thức Sindex và kết quả bài nộp học viên."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-56">
              <Select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                aria-label="Lọc theo khóa học"
              >
                <option value="">Tất cả khóa học</option>
                {managedCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </Select>
            </div>
            <Button variant="outline" size="sm" onClick={exportAnalyticsCsv} disabled={!data}>
              <Download className="size-4" /> Xuất báo cáo CSV
            </Button>
          </div>
        }
      />

      {analytics.isLoading ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <Skeleton className="h-64" />
        </div>
      ) : analytics.error || !data ? (
        <ErrorState
          message={errorMessage(analytics.error)}
          onRetry={() => analytics.refetch()}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              icon={Activity}
              label="Mức tập trung TB (Camera AI)"
              value={
                data.summary.avgFocusScore != null
                  ? `${Number(data.summary.avgFocusScore).toFixed(1)}%`
                  : '—'
              }
              sub={`${data.summary.totalStudySessions} phiên học · ${data.summary.totalDistractions} lượt sao nhãng`}
              tone="primary"
            />
            <KpiCard
              icon={HeartHandshake}
              label="Chỉ số hài lòng Sindex TB"
              value={
                data.summary.avgSatisfactionIndex != null
                  ? `${Number(data.summary.avgSatisfactionIndex).toFixed(1)}/100`
                  : '—'
              }
              sub={
                totalSentiment > 0
                  ? `${pct(data.sentimentCounts.positive, totalSentiment)}% phản hồi tích cực`
                  : 'Chưa có đánh giá'
              }
              tone="success"
            />
            <KpiCard
              icon={Users}
              label="Học viên ghi danh"
              value={String(data.summary.totalEnrolledStudents)}
              sub={`Trên ${data.summary.totalCourses} khóa học`}
              tone="info"
            />
            <KpiCard
              icon={Award}
              label="Bài nộp & Band AI TB"
              value={
                data.summary.avgAiBand != null
                  ? `Band ${formatBand(data.summary.avgAiBand)}`
                  : `${data.summary.totalSubmissions} bài`
              }
              sub={`Tổng ${data.summary.totalSubmissions} lượt nộp bài`}
              tone="warning"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Sentiment distribution */}
            <section className="card space-y-4 p-5">
              <div className="flex items-center gap-2">
                <Sparkles className="size-4 text-primary" />
                <h2 className="text-base font-bold">Phân bố sắc thái nhận xét (PhoBERT)</h2>
              </div>
              {totalSentiment === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Chưa có nhận xét nào được phân tích bởi AI.
                </p>
              ) : (
                <div className="space-y-3">
                  <div className="flex h-3.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="bg-success transition-all"
                      style={{
                        width: `${pct(data.sentimentCounts.positive, totalSentiment)}%`,
                      }}
                    />
                    <div
                      className="bg-warning transition-all"
                      style={{
                        width: `${pct(data.sentimentCounts.neutral, totalSentiment)}%`,
                      }}
                    />
                    <div
                      className="bg-danger transition-all"
                      style={{
                        width: `${pct(data.sentimentCounts.negative, totalSentiment)}%`,
                      }}
                    />
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 font-semibold">
                        <span className="size-2.5 rounded-full bg-success" /> Tích cực
                      </span>
                      <span className="tabular-nums text-muted-foreground">
                        {data.sentimentCounts.positive} (
                        {pct(data.sentimentCounts.positive, totalSentiment)}%)
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 font-semibold">
                        <span className="size-2.5 rounded-full bg-warning" /> Trung tính
                      </span>
                      <span className="tabular-nums text-muted-foreground">
                        {data.sentimentCounts.neutral} (
                        {pct(data.sentimentCounts.neutral, totalSentiment)}%)
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 font-semibold">
                        <span className="size-2.5 rounded-full bg-danger" /> Tiêu cực
                      </span>
                      <span className="tabular-nums text-muted-foreground">
                        {data.sentimentCounts.negative} (
                        {pct(data.sentimentCounts.negative, totalSentiment)}%)
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Course stats */}
            <section className="card overflow-hidden lg:col-span-2">
              <div className="flex items-center justify-between border-b px-5 py-4">
                <div className="flex items-center gap-2">
                  <BookOpen className="size-4 text-primary" />
                  <h2 className="text-base font-bold">Hiệu quả học tập theo khóa học</h2>
                </div>
              </div>
              {data.courseStats.length === 0 ? (
                <div className="p-5">
                  <EmptyState title="Chưa có dữ liệu khóa học" />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                      <tr>
                        <th className="px-5 py-3 font-semibold">Khóa học</th>
                        <th className="px-3 py-3 text-center font-semibold">Học viên</th>
                        <th className="px-3 py-3 font-semibold">Tiến độ TB</th>
                        <th className="px-3 py-3 text-center font-semibold">Tập trung</th>
                        <th className="px-3 py-3 text-center font-semibold">Sindex</th>
                        <th className="px-4 py-3 text-center font-semibold">Bài nộp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {data.courseStats.map((c) => (
                        <tr key={c.courseId} className="hover:bg-muted/25">
                          <td className="px-5 py-3">
                            <p className="font-bold">{c.title}</p>
                            <Badge tone="lavender" className="mt-1">
                              {DIFFICULTY_SHORT[c.difficultyLevel]}
                            </Badge>
                          </td>
                          <td className="px-3 py-3 text-center font-semibold tabular-nums">
                            {c.enrolledCount}
                          </td>
                          <td className="w-40 px-3 py-3">
                            <div className="flex items-center gap-2">
                              <ProgressBar value={Number(c.avgProgressPct)} max={100} />
                              <span className="text-xs font-semibold tabular-nums">
                                {Math.round(Number(c.avgProgressPct))}%
                              </span>
                            </div>
                          </td>
                          <td className="px-3 py-3 text-center font-semibold tabular-nums">
                            {c.avgFocusScore != null
                              ? `${Number(c.avgFocusScore).toFixed(1)}%`
                              : '—'}
                          </td>
                          <td className="px-3 py-3 text-center font-semibold tabular-nums">
                            {c.avgSatisfactionIndex != null
                              ? `${Number(c.avgSatisfactionIndex).toFixed(1)}`
                              : '—'}
                          </td>
                          <td className="px-4 py-3 text-center font-semibold tabular-nums">
                            {c.submissionsCount}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>

          {/* Lesson Engagement Breakdown */}
          {data.lessonStats.length > 0 && (
            <section className="card overflow-hidden">
              <div className="flex items-center gap-2 border-b px-5 py-4">
                <BarChart3 className="size-4 text-primary" />
                <h2 className="text-base font-bold">Mức độ tập trung & Hài lòng theo bài giảng</h2>
              </div>
              <div className="divide-y">
                {data.lessonStats.map((l) => (
                  <div
                    key={l.lessonId}
                    className="grid items-center gap-3 px-5 py-3.5 sm:grid-cols-12"
                  >
                    <div className="sm:col-span-5">
                      <p className="text-sm font-bold">{l.lessonTitle}</p>
                      <p className="text-xs text-muted-foreground">
                        {l.courseTitle} · {l.sessionsCount} phiên đo
                      </p>
                    </div>
                    <div className="sm:col-span-3">
                      <p className="mb-1 text-[11px] font-semibold text-muted-foreground">
                        Tập trung: {l.avgFocusScore != null ? `${l.avgFocusScore}%` : '—'}
                      </p>
                      <ProgressBar value={Number(l.avgFocusScore ?? 0)} max={100} />
                    </div>
                    <div className="sm:col-span-2 text-xs font-semibold tabular-nums">
                      Sindex:{' '}
                      <span className="text-primary">
                        {l.avgSatisfactionIndex != null ? `${l.avgSatisfactionIndex}/100` : '—'}
                      </span>
                    </div>
                    <div className="sm:col-span-2 text-right text-xs text-muted-foreground">
                      Sao nhãng: <b className="text-foreground">{l.totalDistractions}</b>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Tabs: Recent AI Sessions vs Recent Student Submissions */}
          <section className="card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5">
              <div className="inline-flex rounded-xl border bg-background p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('sessions')}
                  className={cn(
                    'flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors',
                    activeTab === 'sessions'
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <MessageSquareText className="size-3.5" /> Phiên học AI & Phản hồi (
                  {data.recentSessions.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('submissions')}
                  className={cn(
                    'flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors',
                    activeTab === 'submissions'
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Award className="size-3.5" /> Bài nộp học viên ({data.recentSubmissions.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('appeals')}
                  className={cn(
                    'flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors',
                    activeTab === 'appeals'
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <MessageSquareWarning className="size-3.5" /> Phúc khảo AI
                  {data.summary.pendingAppealsCount > 0 && (
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                        activeTab === 'appeals'
                          ? 'bg-white/25 text-white'
                          : 'bg-amber-500 text-white',
                      )}
                    >
                      {data.summary.pendingAppealsCount} chờ
                    </span>
                  )}
                </button>
              </div>
            </div>

            {activeTab === 'sessions' ? (
              data.recentSessions.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    title="Chưa có phiên giám sát AI nào"
                    description="Khi học viên bật Camera AI trong bài học hoặc bài kiểm tra, dữ liệu tập trung & Sindex sẽ hiển thị tại đây."
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                      <tr>
                        <th className="px-5 py-3 font-semibold">Học viên</th>
                        <th className="px-3 py-3 font-semibold">Bài học / Hoạt động</th>
                        <th className="px-3 py-3 text-center font-semibold">Tập trung</th>
                        <th className="px-3 py-3 text-center font-semibold">Sindex</th>
                        <th className="px-3 py-3 font-semibold">Sắc thái & Nhận xét</th>
                        <th className="px-4 py-3 text-right font-semibold">Thời điểm</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {data.recentSessions.map((s) => (
                        <tr key={s.sessionId} className="align-top hover:bg-muted/25">
                          <td className="px-5 py-3">
                            <p className="font-bold">{s.studentName}</p>
                            <p className="text-xs text-muted-foreground">{s.studentEmail}</p>
                          </td>
                          <td className="px-3 py-3">
                            <p className="font-semibold">{s.lessonTitle}</p>
                            <p className="text-xs text-muted-foreground">
                              {s.courseTitle}
                              {s.totalDurationSec != null
                                ? ` · ${formatClock(s.totalDurationSec)}`
                                : ''}
                            </p>
                          </td>
                          <td className="px-3 py-3 text-center">
                            <p className="font-bold tabular-nums">
                              {s.focusScore != null ? `${Number(s.focusScore).toFixed(0)}%` : '—'}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {s.distractionCount ?? 0} sao nhãng
                            </p>
                          </td>
                          <td className="px-3 py-3 text-center font-bold tabular-nums text-primary">
                            {s.satisfactionIndex != null
                              ? `${Number(s.satisfactionIndex).toFixed(1)}`
                              : '—'}
                          </td>
                          <td className="max-w-xs px-3 py-3">
                            {sentimentBadge(s.sentimentLabel)}
                            {s.feedbackComment && (
                              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                                "{s.feedbackComment}"
                              </p>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right text-xs text-muted-foreground">
                            {formatDateTime(s.startedAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            ) : activeTab === 'appeals' ? (
              appealedSubmissions.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    title="Chưa có yêu cầu phúc khảo nào"
                    description="Khi học viên gửi yêu cầu phúc khảo bài Writing/Speaking do AI chấm, danh sách cần duyệt sẽ hiển thị tại đây."
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                      <tr>
                        <th className="px-5 py-3 font-semibold">Học viên</th>
                        <th className="px-3 py-3 font-semibold">Bài tập & Lý do phúc khảo</th>
                        <th className="px-3 py-3 text-center font-semibold">AI Band</th>
                        <th className="px-3 py-3 text-center font-semibold">Trạng thái</th>
                        <th className="px-4 py-3 text-right font-semibold">Chấm lại</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {appealedSubmissions.map((sub) => (
                        <tr key={sub.submissionId} className="align-top hover:bg-muted/25">
                          <td className="px-5 py-3">
                            <p className="font-bold">{sub.studentName}</p>
                            <p className="text-xs text-muted-foreground">{sub.studentEmail}</p>
                          </td>
                          <td className="max-w-md px-3 py-3">
                            <div className="flex items-center gap-2">
                              <Badge tone="lavender">{SKILL_LABEL[sub.skillType]}</Badge>
                              <p className="font-semibold">{sub.exerciseTitle}</p>
                            </div>
                            {sub.appealReason && (
                              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                                Lý do: “{sub.appealReason}”
                              </p>
                            )}
                          </td>
                          <td className="px-3 py-3 text-center font-bold tabular-nums">
                            {sub.teacherOverrideScore != null
                              ? `Band ${formatBand(sub.teacherOverrideScore)}`
                              : sub.aiScore != null
                                ? `Band ${formatBand(sub.aiScore)}`
                                : '—'}
                          </td>
                          <td className="px-3 py-3 text-center">
                            <Badge
                              tone={
                                sub.appealStatus === 'PENDING' ? 'warning' : 'success-soft'
                              }
                            >
                              {sub.appealStatus === 'PENDING' ? 'Chờ duyệt' : 'Đã chấm lại'}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Button
                              size="sm"
                              variant={sub.appealStatus === 'PENDING' ? 'default' : 'outline'}
                              onClick={() => setPreviewSubId(sub.submissionId)}
                            >
                              <Eye className="size-3.5" />{' '}
                              {sub.appealStatus === 'PENDING' ? 'Chấm phúc khảo' : 'Xem lại'}
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            ) : data.recentSubmissions.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="Chưa có bài nộp nào"
                  description="Bài làm Reading, Listening, Writing AI và Speaking AI của học viên sẽ xuất hiện tại đây."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Học viên</th>
                      <th className="px-3 py-3 font-semibold">Bài tập</th>
                      <th className="px-3 py-3 font-semibold">Kỹ năng</th>
                      <th className="px-3 py-3 text-center font-semibold">Điểm / Band</th>
                      <th className="px-3 py-3 font-semibold">Trạng thái</th>
                      <th className="px-4 py-3 text-right font-semibold">Chi tiết</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {data.recentSubmissions.map((sub) => (
                      <tr key={sub.submissionId} className="hover:bg-muted/25">
                        <td className="px-5 py-3">
                          <p className="font-bold">{sub.studentName}</p>
                          <p className="text-xs text-muted-foreground">{sub.studentEmail}</p>
                        </td>
                        <td className="px-3 py-3">
                          <p className="font-semibold">{sub.exerciseTitle}</p>
                          <p className="text-xs text-muted-foreground">
                            {sub.courseTitle} · Lần {sub.attemptNumber}
                          </p>
                        </td>
                        <td className="px-3 py-3">
                          <Badge tone="lavender">{SKILL_LABEL[sub.skillType]}</Badge>
                        </td>
                        <td className="px-3 py-3 text-center font-bold tabular-nums">
                          {sub.aiScore != null
                            ? `Band ${formatBand(sub.aiScore)}`
                            : sub.score != null
                              ? `${sub.score}/${sub.maxScore ?? '?'}`
                              : '—'}
                        </td>
                        <td className="px-3 py-3">
                          <Badge
                            tone={
                              sub.status === 'GRADED'
                                ? 'success-soft'
                                : sub.status === 'FAILED'
                                  ? 'danger'
                                  : 'warning'
                            }
                          >
                            {sub.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setPreviewSubId(sub.submissionId)}
                          >
                            <Eye className="size-3.5" /> Xem
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      <SubmissionPreviewDialog
        submissionId={previewSubId}
        onClose={() => setPreviewSubId(null)}
      />
    </div>
  )
}
