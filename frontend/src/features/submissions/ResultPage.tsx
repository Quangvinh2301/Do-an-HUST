import { SessionVocabSummaryCard } from '@/components/vocab/SessionVocabSummaryCard'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Camera,
  Award,
  CheckCircle2,
  Clock,
  Eye,
  RotateCcw,
  Target,
  Trophy,
  XCircle,
} from 'lucide-react'
import type { AiTrackingSummary } from '@/components/ai/AiEngagementWidget'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ErrorState, PageLoader } from '@/components/ui/states'
import { errorMessage } from '@/lib/api'
import { estimateBand, formatBand } from '@/lib/band'
import { useSubmission } from '@/lib/queries'
import {
  EXERCISE_TYPE_LABEL,
  formatClock,
  formatDateTime,
  formatDuration,
  percent,
  SKILL_LABEL,
} from '@/lib/utils'
import { SpeakingResultPage } from './SpeakingResultPage'
import { WritingResultPage } from './WritingResultPage'

function Metric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Trophy
  label: string
  value: string
}) {
  return (
    <div className="rounded-2xl bg-muted/50 p-4">
      <p className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
        <Icon className="size-4 text-primary" /> {label}
      </p>
      <p className="mt-1.5 text-2xl font-extrabold text-foreground">{value}</p>
    </div>
  )
}


function AiFocusReportCard({ report }: { report: AiTrackingSummary }) {
  const levelText =
    report.level === 'HIGH'
      ? 'Tập trung cao'
      : report.level === 'DISTRACTED'
        ? 'Mất tập trung'
        : 'Trung bình'
  const levelTone =
    report.level === 'HIGH'
      ? 'success-soft'
      : report.level === 'DISTRACTED'
        ? 'danger'
        : 'warning'

  return (
    <div className="card space-y-4 p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Camera className="size-5" />
          </div>
          <div>
            <h2 className="text-base font-bold">Kết quả AI Giám sát tập trung</h2>
            <p className="text-xs text-muted-foreground">
              Camera đã tự động tắt khi nộp bài
              {report.savedToDb ? ' · Đã lưu dữ liệu phiên học' : ''}
            </p>
          </div>
        </div>
        <Badge tone={levelTone}>{levelText}</Badge>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Metric
          icon={Target}
          label="Độ tập trung TB"
          value={report.focusScore != null ? `${report.focusScore.toFixed(1)}%` : '--'}
        />
        <Metric
          icon={Clock}
          label="Thời gian tập trung"
          value={`${formatClock(report.focusedDurationSec)} / ${formatClock(report.totalDurationSec)}`}
        />
        <Metric
          icon={AlertTriangle}
          label="Số lần sao nhãng"
          value={`${report.distractions} lần`}
        />
        <Metric
          icon={Activity}
          label={report.sindex != null ? 'Chỉ số hài lòng (S-Index)' : 'Biểu cảm (E_face)'}
          value={
            report.sindex != null
              ? `${report.sindex.toFixed(1)}/100`
              : report.eface != null
                ? report.eface.toFixed(2)
                : '--'
          }
        />
      </div>
    </div>
  )
}

export function ResultPage() {
  const { submissionId } = useParams()
  const location = useLocation()
  const stateAiReport =
    (location.state as { aiReport?: AiTrackingSummary | null } | null)?.aiReport ?? null
  let cachedAiReport: AiTrackingSummary | null = null
  if (!stateAiReport && submissionId) {
    try {
      const raw = sessionStorage.getItem(`ai_report_${submissionId}`)
      if (raw) cachedAiReport = JSON.parse(raw) as AiTrackingSummary
    } catch {
      cachedAiReport = null
    }
  }
  const aiReport = stateAiReport ?? cachedAiReport
  const { data: sub, isLoading, error, refetch } = useSubmission(submissionId)

  if (isLoading) return <PageLoader />
  if (error || !sub) {
    return <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
  }

  if (sub.skillType === 'WRITING') {
    return (
      <div className="space-y-6">
        <WritingResultPage sub={sub} />
        {aiReport && <AiFocusReportCard report={aiReport} />}
        <SessionVocabSummaryCard highlightBanner />
      </div>
    )
  }
  if (sub.skillType === 'SPEAKING') {
    return (
      <div className="space-y-6">
        <SpeakingResultPage sub={sub} />
        {aiReport && <AiFocusReportCard report={aiReport} />}
        <SessionVocabSummaryCard highlightBanner />
      </div>
    )
  }

  const correct = sub.score ?? 0
  const total = sub.maxScore ?? Math.max(1, sub.answers.length)
  const pct = percent(correct, total)
  const band = estimateBand(correct, total)

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link to="/history">
          <ArrowLeft /> Quay lại lịch sử làm bài
        </Link>
      </Button>

      <div className="card space-y-6 p-6 lg:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="lavender">{SKILL_LABEL[sub.skillType]}</Badge>
              <Badge tone="primary">{EXERCISE_TYPE_LABEL[sub.exerciseType]}</Badge>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight">{sub.exerciseTitle}</h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Nộp lúc {formatDateTime(sub.submittedAt)} · Lần thử {sub.attemptNumber}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="lavender" asChild>
              <Link to={`/submissions/${sub.id}/review`}>
                <Eye /> Xem lại chi tiết bài làm
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to={`/run/${sub.exerciseId}`}>
                <RotateCcw /> Làm lại
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Metric icon={Trophy} label="Số câu đúng" value={`${correct} / ${total}`} />
          <Metric icon={Target} label="Tỉ lệ chính xác" value={`${pct}%`} />
          <Metric icon={Award} label="Band ước lượng" value={`Band ${formatBand(band)}`} />
          <Metric
            icon={Clock}
            label="Thời gian làm"
            value={sub.timeSpentSeconds ? formatDuration(sub.timeSpentSeconds) : '—'}
          />
        </div>
      </div>

      {aiReport && <AiFocusReportCard report={aiReport} />}

      {sub.answers.length > 0 && (
        <div className="card overflow-hidden">
          <div className="border-b px-5 py-4">
            <h2 className="text-base font-bold">Chi tiết từng câu trả lời</h2>
          </div>
          <ul className="divide-y">
            {sub.answers.map((ans, idx) => (
              <li key={ans.questionId} className="space-y-1.5 px-5 py-4 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold">
                    <span className="mr-2 text-primary">Câu {idx + 1}.</span>
                    {ans.questionText}
                  </p>
                  {ans.correct ? (
                    <Badge tone="success-soft">
                      <CheckCircle2 className="size-3.5" /> Đúng
                    </Badge>
                  ) : (
                    <Badge tone="danger">
                      <XCircle className="size-3.5" /> Sai
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Bạn chọn:{' '}
                  <b className="text-foreground">
                    {ans.answerText ||
                      (ans.selectedOptionTexts && ans.selectedOptionTexts.length > 0
                        ? ans.selectedOptionTexts.join(', ')
                        : 'Bỏ trống')}
                  </b>{' '}
                  · Đáp án đúng:{' '}
                  <b className="text-success">{ans.correctOptionTexts.join(', ') || '—'}</b>
                </p>
                {ans.explanation && (
                  <p className="rounded-xl bg-muted/40 p-2.5 text-xs text-foreground/85">
                    Giải thích: {ans.explanation}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    
      <SessionVocabSummaryCard highlightBanner />
    </div>
  )
}
