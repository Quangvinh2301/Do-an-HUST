import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Mic, RotateCcw, Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { bandTone, formatBand } from '@/lib/band'
import type { SubmissionDetail } from '@/lib/types'
import { formatDateTime, formatDuration } from '@/lib/utils'

export function SpeakingResultPage({ sub }: { sub: SubmissionDetail }) {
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
          <Badge tone="lavender">AI chấm điểm Speaking</Badge>
          <h1 className="mt-2 text-2xl font-bold tracking-tight">{sub.exerciseTitle}</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Nộp lúc {formatDateTime(sub.submittedAt)} · Lần thứ {sub.attemptNumber}
            {sub.durationSec ? ` · Thời lượng nói: ${formatDuration(sub.durationSec)}` : ''}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-primary-soft px-6 py-4 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">Overall Band</p>
            <p className="mt-1 text-4xl font-extrabold text-primary">{formatBand(band)}</p>
          </div>
          <Button variant="outline" asChild>
            <Link to={`/run/${sub.exerciseId}`}>
              <RotateCcw /> Nói lại
            </Link>
          </Button>
        </div>
      </div>

      {sub.summary && (
        <div className="card p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-primary">
            <Sparkles className="size-4" /> Đánh giá tổng quan
          </h2>
          <p className="mt-2 text-sm leading-relaxed">{sub.summary}</p>
          {sub.improvements && sub.improvements.length > 0 && (
            <ul className="mt-4 space-y-2 border-t pt-4">
              {sub.improvements.map((imp, i) => (
                <li key={i} className="flex gap-2 text-sm">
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
            <article key={c.id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-bold">{c.name}</h3>
                <Badge tone={bandTone(c.band)} className="px-2.5 py-1 font-bold">
                  Band {formatBand(c.band)}
                </Badge>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-foreground/85">{c.comment}</p>
            </article>
          ))}
        </div>
      )}

      {sub.transcript && (
        <div className="card p-6">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Mic className="size-4 text-primary" /> Nội dung AI nhận diện (Transcript)
          </h2>
          <p className="mt-3 rounded-xl bg-muted/40 p-4 text-sm italic leading-relaxed text-foreground/90">
            “{sub.transcript}”
          </p>
        </div>
      )}
    </div>
  )
}
