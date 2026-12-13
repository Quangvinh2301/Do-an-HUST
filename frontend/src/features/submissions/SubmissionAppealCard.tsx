import { useState } from 'react'
import { CheckCircle2, Clock, MessageSquareWarning, Send, UserCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/input'
import { errorMessage } from '@/lib/api'
import { formatBand } from '@/lib/band'
import { useAppealSubmission } from '@/lib/queries'
import type { SubmissionDetail } from '@/lib/types'
import { formatDateTime } from '@/lib/utils'
import { toast } from '@/stores/toast'

export function SubmissionAppealCard({ sub }: { sub: SubmissionDetail }) {
  const [openForm, setOpenForm] = useState(false)
  const [reason, setReason] = useState('')
  const appealMutation = useAppealSubmission()

  const status = sub.appealStatus ?? 'NONE'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = reason.trim()
    if (trimmed.length < 10) {
      toast.error('Lý do phúc khảo cần ít nhất 10 ký tự để giảng viên có đủ thông tin chấm lại.')
      return
    }
    try {
      await appealMutation.mutateAsync({ submissionId: sub.id, reason: trimmed })
      toast.success(
        'Đã gửi yêu cầu phúc khảo',
        'Giảng viên phụ trách khóa học sẽ xem lại bài làm và phản hồi sớm nhất.',
      )
      setOpenForm(false)
      setReason('')
    } catch (err) {
      toast.error('Không thể gửi phúc khảo', errorMessage(err))
    }
  }

  if (status === 'RESOLVED') {
    return (
      <section className="card border-success/40 bg-success-soft/20 p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-10 items-center justify-center rounded-xl bg-success-soft text-success">
              <UserCheck className="size-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">
                Kết quả chấm phúc khảo từ Giảng viên
              </h2>
              <p className="text-xs text-muted-foreground">
                {sub.reviewedBy ? `Chấm bởi ${sub.reviewedBy}` : 'Đã được giảng viên xác nhận'}
                {sub.reviewedAt ? ` · ${formatDateTime(sub.reviewedAt)}` : ''}
              </p>
            </div>
          </div>
          <Badge tone="success-soft" className="gap-1">
            <CheckCircle2 className="size-3.5" /> Đã phúc khảo
          </Badge>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border bg-surface/80 p-3.5">
            <p className="text-[11px] font-semibold uppercase text-muted-foreground">
              Điểm sau phúc khảo
            </p>
            <p className="mt-1 text-2xl font-extrabold text-success">
              Band {formatBand(sub.teacherOverrideScore ?? sub.aiScore ?? sub.score ?? 0)}
            </p>
          </div>
          <div className="rounded-xl border bg-surface/80 p-3.5 sm:col-span-2">
            <p className="text-[11px] font-semibold uppercase text-muted-foreground">
              Nhận xét từ giảng viên
            </p>
            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-foreground">
              {sub.teacherReviewNote || 'Giảng viên đã xác nhận lại điểm số bài làm của bạn.'}
            </p>
          </div>
        </div>

        {sub.appealReason && (
          <p className="mt-3 text-xs text-muted-foreground">
            Yêu cầu của bạn: <span className="italic text-foreground/80">“{sub.appealReason}”</span>
          </p>
        )}
      </section>
    )
  }

  if (status === 'PENDING') {
    return (
      <section className="card border-warning/40 bg-warning-soft/20 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-10 items-center justify-center rounded-xl bg-warning-soft text-warning">
              <Clock className="size-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">
                Đang chờ giảng viên phúc khảo bài làm
              </h2>
              <p className="text-xs text-muted-foreground">
                Đã gửi lúc {sub.appealedAt ? formatDateTime(sub.appealedAt) : 'vừa xong'}
              </p>
            </div>
          </div>
          <Badge tone="warning">Đang chờ chấm lại</Badge>
        </div>
        {sub.appealReason && (
          <p className="mt-3 rounded-xl bg-surface/80 p-3 text-xs text-foreground/85">
            <b>Lý do bạn đã gửi:</b> {sub.appealReason}
          </p>
        )}
      </section>
    )
  }

  return (
    <section className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <MessageSquareWarning className="size-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">
              Chưa đồng ý với điểm AI chấm?
            </h2>
            <p className="text-xs text-muted-foreground">
              Gửi yêu cầu phúc khảo để Giảng viên IELTS kiểm tra lại bài làm và điều chỉnh Band điểm nếu cần.
            </p>
          </div>
        </div>
        {!openForm && (
          <Button variant="outline" size="sm" onClick={() => setOpenForm(true)}>
            <MessageSquareWarning className="size-4" /> Yêu cầu Giảng viên phúc khảo
          </Button>
        )}
      </div>

      {openForm && (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3 border-t pt-4">
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Mô tả tiêu chí hoặc phần bài làm bạn muốn giảng viên xem lại (VD: Bài viết đủ ý và có ví dụ cụ thể nhưng AI chấm Task Response hơi thấp...)"
            rows={3}
            maxLength={1500}
            required
          />
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setOpenForm(false)}
              disabled={appealMutation.isPending}
            >
              Hủy
            </Button>
            <Button type="submit" size="sm" disabled={appealMutation.isPending}>
              <Send className="size-3.5" />
              {appealMutation.isPending ? 'Đang gửi...' : 'Gửi yêu cầu phúc khảo'}
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}
