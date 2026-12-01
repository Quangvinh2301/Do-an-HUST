import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { bandTone, formatBand } from '@/lib/band'
import type { CriterionFeedback, SubmissionDetail } from '@/lib/types'
import { formatDateTime, formatDuration } from '@/lib/utils'

function CriterionCard({ criterion }: { criterion: CriterionFeedback }) {
  return (
    <article className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-bold text-foreground">{criterion.name}</h3>
        <Badge tone={bandTone(criterion.band)} className="shrink-0 px-2.5 py-1 font-bold">
          Band {formatBand(criterion.band)}
        </Badge>
      </div>
      <p className="mt-2.5 text-sm leading-relaxed text-foreground/85">{criterion.comment}</p>
      {criterion.evidence.length > 0 && (
        <ul className="mt-3 space-y-2">
          {criterion.evidence.map((ev, i) => (
            <li key={i} className="rounded-xl bg-muted/50 p-3 text-xs">
              <Badge tone="warning" className="mb-1.5">
                {ev.errorType}
              </Badge>
              <blockquote className="border-l-2 border-warning pl-2.5 italic text-foreground">
                “{ev.quote}”
              </blockquote>
              {ev.suggestion && (
                <p className="mt-1.5 text-muted-foreground">Gợi ý: {ev.suggestion}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}

export function WritingResultPage({ sub }: { sub: SubmissionDetail }) {
  const band = sub.aiScore ?? sub.score ?? 0

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link to="/history">
          <ArrowLeft /> Quay lại lịch sử làm bài
        </Link>
      </Button>

      <div className="card flex flex-wrap items-center justify-between gap-6 p-6 lg:p-8">
        <div>
          <Badge tone="lavender">AI chấm điểm Writing</Badge>
          <h1 className="mt-2 text-2xl font-bold tracking-tight">{sub.exerciseTitle}</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Nộp lúc {formatDateTime(sub.submittedAt)} · Lần thứ {sub.attemptNumber}
            {sub.timeSpentSeconds ? ` · Thời gian làm: ${formatDuration(sub.timeSpentSeconds)}` : ''}
            {sub.wordCount ? ` · ${sub.wordCount} từ` : ''}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-primary-soft px-6 py-4 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">Overall Band</p>
            <p className="mt-1 text-4xl font-extrabold text-primary">{formatBand(band)}</p>
          </div>
          <Button variant="outline" asChild>
            <Link to={`/run/${sub.exerciseId}`}>
              <RotateCcw /> Viết lại
            </Link>
          </Button>
        </div>
      </div>

      {sub.summary && (
        <div className="card p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-primary">
            <Sparkles className="size-4" /> Nhận xét tổng quan từ AI
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-foreground/90">{sub.summary}</p>
          {sub.improvements && sub.improvements.length > 0 && (
            <ul className="mt-4 space-y-2 border-t pt-4">
              {sub.improvements.map((imp, idx) => (
                <li key={idx} className="flex gap-2 text-sm">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                  <span>{imp}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {sub.criteria && sub.criteria.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {sub.criteria.map((c) => (
            <CriterionCard key={c.id} criterion={c} />
          ))}
        </div>
      )}

      {sub.essayText && (
        <div className="card p-6">
          <h2 className="text-base font-bold">Bài luận đã nộp</h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-foreground/85">
            {sub.essayText}
          </p>
        </div>
      )}
    </div>
  )
}
