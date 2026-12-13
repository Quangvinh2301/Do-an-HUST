import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  BookOpenCheck,
  CheckCircle2,
  Copy,
  FileText,
  Lightbulb,
  RotateCcw,
  Sparkles,
  ThumbsUp,
  Wand2,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { bandTone, formatBand } from '@/lib/band'
import type { CriterionFeedback, SubmissionDetail } from '@/lib/types'
import { cn, formatDateTime, formatDuration } from '@/lib/utils'
import { toast } from '@/stores/toast'
import { SubmissionAppealCard } from './SubmissionAppealCard'

type FeedbackTab = 'overview' | 'strengths' | 'improvements' | 'upgraded' | 'sample'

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
                <p className="mt-1.5 text-muted-foreground">Gợi ý sửa: {ev.suggestion}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}

export function WritingResultPage({ sub }: { sub: SubmissionDetail }) {
  const [activeTab, setActiveTab] = useState<FeedbackTab>('overview')
  const band = sub.teacherOverrideScore ?? sub.aiScore ?? sub.score ?? 0
  const allEvidence = (sub.criteria ?? []).flatMap((c) =>
    c.evidence.map((ev) => ({ ...ev, criterionName: c.name })),
  )

  const copyText = (text: string, label: string) => {
    navigator.clipboard?.writeText(text)
    toast.success(`Đã sao chép ${label}`)
  }

  const tabs: { id: FeedbackTab; label: string; icon: typeof Sparkles; count?: number }[] = [
    { id: 'overview', label: 'Tổng quan & 4 tiêu chí', icon: Sparkles },
    {
      id: 'strengths',
      label: 'Ưu điểm',
      icon: ThumbsUp,
      count: sub.strengths?.length,
    },
    {
      id: 'improvements',
      label: 'Cần cải thiện',
      icon: AlertCircle,
      count: (sub.improvements?.length ?? 0) + allEvidence.length,
    },
    { id: 'upgraded', label: 'Bài nâng cấp (7.5+)', icon: Wand2 },
    { id: 'sample', label: 'Bài mẫu (8.0+)', icon: BookOpenCheck },
  ]

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link to="/history">
          <ArrowLeft /> Quay lại lịch sử làm bài
        </Link>
      </Button>

      {/* Header card */}
      <div className="card flex flex-wrap items-center justify-between gap-6 p-6 lg:p-8">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="lavender">AI chấm điểm Writing</Badge>
            {sub.appealStatus === 'RESOLVED' && (
              <Badge tone="success-soft">Đã cập nhật bởi Giảng viên</Badge>
            )}
            {sub.appealStatus === 'PENDING' && <Badge tone="warning">Đang chờ phúc khảo</Badge>}
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight">{sub.exerciseTitle}</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Nộp lúc {formatDateTime(sub.submittedAt)} · Lần thứ {sub.attemptNumber}
            {sub.timeSpentSeconds ? ` · Thời gian làm: ${formatDuration(sub.timeSpentSeconds)}` : ''}
            {sub.wordCount ? ` · ${sub.wordCount} từ` : ''}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-primary-soft px-6 py-4 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              {sub.teacherOverrideScore != null ? 'Final Band' : 'Overall Band'}
            </p>
            <p className="mt-1 text-4xl font-extrabold text-primary">{formatBand(band)}</p>
          </div>
          <Button variant="outline" asChild>
            <Link to={`/run/${sub.exerciseId}`}>
              <RotateCcw /> Viết lại
            </Link>
          </Button>
        </div>
      </div>

      {/* 5-Tab Navigation bar (Prep-style) */}
      <div className="card p-2">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors',
                  active
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <Icon className="size-3.5" />
                <span>{tab.label}</span>
                {tab.count != null && tab.count > 0 && (
                  <span
                    className={cn(
                      'rounded-full px-1.5 py-0.5 text-[10px]',
                      active ? 'bg-white/20 text-white' : 'bg-muted text-foreground',
                    )}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Tab 1: Overview & 4 Criteria */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          {sub.summary && (
            <div className="card p-6">
              <h2 className="flex items-center gap-2 text-base font-bold text-primary">
                <Sparkles className="size-4" /> Nhận xét tổng quan từ AI
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-foreground/90">{sub.summary}</p>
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
              <div className="flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-base font-bold">
                  <FileText className="size-4 text-primary" /> Bài luận đã nộp
                </h2>
                {sub.wordCount && <Badge tone="muted">{sub.wordCount} từ</Badge>}
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-foreground/85">
                {sub.essayText}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Strengths */}
      {activeTab === 'strengths' && (
        <div className="card p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-success">
            <ThumbsUp className="size-4" /> Điểm mạnh nổi bật trong bài viết
          </h2>
          {sub.strengths && sub.strengths.length > 0 ? (
            <ul className="mt-4 space-y-3">
              {sub.strengths.map((s, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-xl border border-success/25 bg-success-soft/20 p-3.5 text-sm"
                >
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                  <span className="leading-relaxed text-foreground/90">{s}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              Bài nộp này được chấm trước khi tính năng phân tách Ưu điểm được kích hoạt. Hãy nộp lại
              bài mới để nhận phân tích chi tiết 5 tab!
            </p>
          )}
        </div>
      )}

      {/* Tab 3: Improvements & Error Evidence */}
      {activeTab === 'improvements' && (
        <div className="space-y-5">
          <div className="card p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-warning">
              <Lightbulb className="size-4" /> Gợi ý nâng Band cụ thể
            </h2>
            {sub.improvements && sub.improvements.length > 0 ? (
              <ul className="mt-4 space-y-2.5">
                {sub.improvements.map((imp, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl bg-warning-soft/25 p-3.5 text-sm"
                  >
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-warning text-[11px] font-bold text-white">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{imp}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">Chưa có gợi ý cải thiện riêng.</p>
            )}
          </div>

          {allEvidence.length > 0 && (
            <div className="card p-6">
              <h2 className="text-base font-bold">Các lỗi được trích dẫn trực tiếp từ bài làm</h2>
              <div className="mt-4 space-y-3">
                {allEvidence.map((ev, i) => (
                  <div key={i} className="rounded-xl border bg-muted/35 p-4 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="warning">{ev.errorType}</Badge>
                      <span className="text-xs font-semibold text-muted-foreground">
                        {ev.criterionName}
                      </span>
                    </div>
                    <blockquote className="mt-2 border-l-2 border-danger pl-3 text-sm italic text-foreground">
                      “{ev.quote}”
                    </blockquote>
                    {ev.suggestion && (
                      <p className="mt-2 text-xs text-success">
                        <b>Cách sửa đề xuất:</b> {ev.suggestion}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Upgraded Essay Side-by-Side */}
      {activeTab === 'upgraded' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="card p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-muted-foreground">Bài viết gốc của bạn</h2>
              <Badge tone="muted">Band {formatBand(sub.aiScore ?? sub.score ?? 0)}</Badge>
            </div>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-foreground/80">
              {sub.essayText || 'Không có nội dung bài viết.'}
            </p>
          </div>

          <div className="card border-primary/35 bg-primary-soft/15 p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-bold text-primary">
                <Wand2 className="size-4" /> Phiên bản nâng cấp (Band 7.5+)
              </h2>
              {sub.upgradedVersion && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => copyText(sub.upgradedVersion!, 'bài nâng cấp')}
                >
                  <Copy className="size-3.5" /> Sao chép
                </Button>
              )}
            </div>
            {sub.upgradedVersion ? (
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-foreground">
                {sub.upgradedVersion}
              </p>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                Bài nộp này được chấm ở phiên bản trước nên chưa có bản nâng cấp. Nộp một bài mới
                để AI tự động viết lại bài của bạn lên Band 7.5+ giữ nguyên lập luận!
              </p>
            )}
          </div>
        </div>
      )}

      {/* Tab 5: Model Band 8.0+ Sample Answer */}
      {activeTab === 'sample' && (
        <div className="card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-primary">
                <BookOpenCheck className="size-4" /> Bài mẫu tham khảo chuẩn IELTS Band 8.0+
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Học cách mở bài, triển khai đoạn thân bài (PEEL) và từ vựng học thuật (C1–C2).
              </p>
            </div>
            {sub.sampleAnswer && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => copyText(sub.sampleAnswer!, 'bài mẫu Band 8.0+')}
              >
                <Copy className="size-3.5" /> Sao chép bài mẫu
              </Button>
            )}
          </div>
          {sub.sampleAnswer ? (
            <div className="mt-4 rounded-2xl border bg-muted/30 p-5 text-sm leading-relaxed whitespace-pre-line text-foreground">
              {sub.sampleAnswer}
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              Bài nộp này được chấm ở phiên bản trước nên chưa có bài mẫu tham khảo. Hãy thử nộp
              bài mới để AI tạo bài mẫu Band 8.0+ theo đúng đề bài này!
            </p>
          )}
        </div>
      )}

      {/* Human Teacher Appeal Section */}
      <SubmissionAppealCard sub={sub} />
    </div>
  )
}
