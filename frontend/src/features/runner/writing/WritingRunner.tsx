import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Clock, Loader2, Moon, PenLine, Sun, X } from 'lucide-react'
import type { AiTrackingSummary } from '@/components/ai/AiEngagementWidget'
import { LogoMark } from '@/components/Logo'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { errorMessage } from '@/lib/api'
import { useSubmitWriting } from '@/lib/queries'
import type { ExercisePractice } from '@/lib/types'
import { cn, countWords, formatClock } from '@/lib/utils'
import { useSessionStore } from '@/stores/session'
import { useSettingsStore } from '@/stores/settings'
import { useRunnerTimer } from '../test/useRunnerTimer'

const ESSAY_KEY = 'essay'

function GradingOverlay({ label }: { label: string }) {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => window.clearInterval(id)
  }, [])
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[1px]">
      <div
        role="status"
        aria-live="polite"
        className="w-full max-w-sm rounded-2xl border bg-surface p-6 text-center shadow-2xl"
      >
        <Loader2 className="mx-auto size-9 animate-spin text-primary" />
        <p className="mt-4 font-bold">{label}</p>
        <p className="mt-1 text-sm tabular-nums text-muted-foreground">Đã chờ {seconds} giây</p>
        <p className="mt-2 text-xs text-muted-foreground">
          AI đang đánh giá theo 4 tiêu chí chấm thi IELTS. Vui lòng không đóng trình duyệt.
        </p>
      </div>
    </div>
  )
}

export function WritingRunner({
  exercise,
  onExit,
  onBeforeSubmit,
}: {
  exercise: ExercisePractice
  onExit: () => void
  onBeforeSubmit?: () => Promise<AiTrackingSummary | null>
}) {
  const navigate = useNavigate()
  const session = useSessionStore((s) => s.sessions[exercise.id])
  const { setAnswer, clear } = useSessionStore()
  const { dark, toggleDark } = useSettingsStore()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const submit = useSubmitWriting()

  const rawEssay = session?.answers[ESSAY_KEY]
  const essay = typeof rawEssay === 'string' ? rawEssay : ''
  const words = countWords(essay)
  const minWords =
    exercise.content?.kind === 'WRITING' ? exercise.content.minWords : 250
  const promptText =
    (exercise.content?.kind === 'WRITING' && exercise.content.prompt) ||
    exercise.instruction ||
    exercise.questionGroups[0]?.questions[0]?.questionText ||
    exercise.title

  const handleSubmit = async () => {
    if (submitting || submit.isPending) return
    setConfirmOpen(false)
    setSubmitting(true)
    const aiReport = onBeforeSubmit ? await onBeforeSubmit() : null
    submit.mutate(
      {
        exerciseId: exercise.id,
        essay,
        timeSpentSeconds: elapsed,
      },
      {
        onSuccess: ({ submissionId }) => {
          clear(exercise.id)
          if (aiReport) {
            try {
              sessionStorage.setItem(`ai_report_${submissionId}`, JSON.stringify(aiReport))
            } catch {
              // ignore
            }
          }
          navigate(`/submissions/${submissionId}`, { replace: true, state: { aiReport } })
        },
        onError: () => {
          setSubmitting(false)
        },
      },
    )
  }

  const { elapsed, remaining } = useRunnerTimer(exercise.id, exercise.timeLimit, {
    running: !submitting && !submit.isPending,
    onExpire: () => {
      if (essay.trim().length >= 20) handleSubmit()
    },
  })

  return (
    <div className="flex h-screen flex-col bg-surface">
      <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <Button variant="outline" size="icon" onClick={onExit} aria-label="Thoát">
            <X />
          </Button>
          <LogoMark className="hidden size-8 sm:block" />
          <p className="truncate text-sm font-bold">{exercise.title}</p>
        </div>

        <div className="flex items-center gap-2.5">
          {remaining !== null && (
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold tabular-nums',
                remaining < 300 ? 'bg-danger-soft text-danger' : 'bg-primary-soft text-primary',
              )}
            >
              <Clock className="size-4" /> {formatClock(remaining)}
            </span>
          )}
          <Button variant="outline" size="icon" onClick={toggleDark} aria-label="Đổi giao diện">
            {dark ? <Sun /> : <Moon />}
          </Button>
          <Button
            disabled={essay.trim().length < 20 || submitting || submit.isPending}
            loading={submitting || submit.isPending}
            onClick={() => setConfirmOpen(true)}
          >
            Nộp bài AI chấm
          </Button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 lg:grid-cols-12">
        {/* Prompt pane */}
        <section className="overflow-y-auto border-b bg-background/50 p-6 lg:col-span-5 lg:border-b-0 lg:border-r lg:p-8">
          <Badge tone="lavender">IELTS Writing</Badge>
          <h1 className="mt-3 text-xl font-bold">{exercise.title}</h1>
          <div className="card mt-4 p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">Đề bài</p>
            <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-foreground">
              {promptText}
            </p>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Gợi ý: Viết tối thiểu <b>{minWords} từ</b>, chia bố cục rõ ràng (Introduction, Body 1,
            Body 2, Conclusion). Bản nháp tự động lưu khi bạn gõ.
          </p>
        </section>

        {/* Editor pane */}
        <section className="flex min-h-0 flex-col p-6 lg:col-span-7 lg:p-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-sm font-bold">
              <PenLine className="size-4 text-primary" /> Khung soạn thảo bài luận
            </span>
            <Badge tone={words >= minWords ? 'success-soft' : 'warning'}>
              {words} / {minWords} từ
            </Badge>
          </div>

          <textarea
            value={essay}
            onChange={(e) => setAnswer(exercise.id, ESSAY_KEY, e.target.value)}
            placeholder="Nhập bài viết IELTS của bạn bằng tiếng Anh tại đây..."
            spellCheck={false}
            className="min-h-0 flex-1 resize-none rounded-2xl border bg-surface p-5 text-base leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />

          {submit.error && (
            <p className="mt-3 flex items-center gap-2 rounded-xl bg-danger-soft px-3.5 py-2 text-sm text-danger">
              <AlertTriangle className="size-4 shrink-0" /> {errorMessage(submit.error)}
            </p>
          )}
        </section>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogTitle className="text-lg font-bold">Xác nhận nộp bài Writing?</DialogTitle>
          <p className="mt-2 text-sm text-muted-foreground">
            Bài viết của bạn hiện có <b>{words} từ</b>
            {words < minWords && ` (đề bài khuyến nghị tối thiểu ${minWords} từ)`}. Sau khi nộp, AI
            sẽ chấm theo 4 tiêu chí IELTS.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Viết tiếp
            </Button>
            <Button onClick={handleSubmit}>Xác nhận nộp bài</Button>
          </div>
        </DialogContent>
      </Dialog>

      {(submitting || submit.isPending) && (
        <GradingOverlay label="AI đang phân tích & chấm bài Writing..." />
      )}
    </div>
  )
}
