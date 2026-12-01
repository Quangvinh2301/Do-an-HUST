import { useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, Grip, X, XCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/menu'
import { ProgressBar } from '@/components/ui/progress'
import type { ExercisePractice, Question } from '@/lib/types'
import { cn } from '@/lib/utils'
import { isAnswered, useSessionStore } from '@/stores/session'

function checkLocal(q: Question, val: unknown): boolean {
  const correctOpts = q.options.filter((o) => o.correct)
  if (q.questionType === 'FILL_IN_BLANK' || q.questionType === 'SHORT_ANSWER') {
    const s = typeof val === 'string' ? val.trim().toLowerCase() : ''
    return correctOpts.some((o) => o.optionText.trim().toLowerCase() === s)
  }
  return typeof val === 'string' && correctOpts.some((o) => o.id === val)
}

export function QuizRunner({
  exercise,
  onExit,
  onFinish,
  finishing,
}: {
  exercise: ExercisePractice
  onExit: () => void
  onFinish: () => void
  finishing: boolean
}) {
  const items = exercise.questionGroups.flatMap((g) =>
    g.questions.map((q) => ({ group: g, question: q })),
  )
  const session = useSessionStore((s) => s.sessions[exercise.id])
  const { setAnswer, setQuizIndex, markChecked } = useSessionStore()
  const [popOpen, setPopOpen] = useState(false)

  if (!items.length) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">Quiz này chưa có câu hỏi nào.</p>
        <Button onClick={onExit}>Quay lại</Button>
      </div>
    )
  }

  const index = Math.min(session?.quizIndex ?? 0, items.length - 1)
  const { group, question } = items[index]
  const value = session?.answers[question.id]
  const check = session?.checked[question.id]
  const isLast = index === items.length - 1

  const handleCheck = () => {
    const ok = checkLocal(question, value)
    markChecked(exercise.id, question.id, {
      correct: ok,
      explanation: question.explanation ?? undefined,
    })
  }

  return (
    <div className="flex h-screen flex-col bg-surface">
      <header className="mx-auto flex w-full max-w-4xl items-center gap-3 px-4 py-5">
        <Button variant="outline" size="icon" onClick={onExit} aria-label="Thoát">
          <X />
        </Button>

        <Popover open={popOpen} onOpenChange={setPopOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Danh sách câu">
              <Grip />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-64 p-3">
            <p className="mb-2 text-xs font-bold text-muted-foreground">Chuyển nhanh câu hỏi</p>
            <div className="grid grid-cols-5 gap-1.5">
              {items.map((it, i) => (
                <button
                  key={it.question.id}
                  type="button"
                  onClick={() => {
                    setQuizIndex(exercise.id, i)
                    setPopOpen(false)
                  }}
                  className={cn(
                    'h-8 rounded-lg border text-xs font-bold',
                    i === index
                      ? 'border-primary bg-primary text-white'
                      : isAnswered(session?.answers[it.question.id])
                        ? 'bg-primary-soft text-primary'
                        : 'bg-surface',
                  )}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <div className="flex-1">
          <ProgressBar value={index + 1} max={items.length} />
        </div>
        <span className="text-xs font-bold text-muted-foreground">
          {index + 1}/{items.length}
        </span>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-5 pb-10">
        <Badge tone="lavender" className="w-fit">
          {group.groupTitle ?? 'Kiểm tra nhanh'}
        </Badge>
        <h1 className="mt-3 text-xl font-bold leading-relaxed sm:text-2xl">
          {question.questionText}
        </h1>

        <div className="mt-6 space-y-2.5">
          {question.questionType === 'FILL_IN_BLANK' || question.questionType === 'SHORT_ANSWER' ? (
            <Input
              value={typeof value === 'string' ? value : ''}
              onChange={(e) => setAnswer(exercise.id, question.id, e.target.value)}
              placeholder="Nhập đáp án..."
            />
          ) : (
            question.options.map((opt, idx) => {
              const selected = value === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAnswer(exercise.id, question.id, opt.id)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition-colors',
                    selected
                      ? 'border-primary bg-primary-soft font-semibold text-primary'
                      : 'hover:bg-muted/60',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-7 items-center justify-center rounded-lg border text-xs font-bold',
                      selected ? 'border-primary bg-primary text-white' : 'text-muted-foreground',
                    )}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt.optionText}</span>
                </button>
              )
            })
          )}
        </div>

        {check && (
          <div
            className={cn(
              'mt-5 rounded-2xl border p-4 text-sm',
              check.correct
                ? 'border-success/30 bg-success-soft/60'
                : 'border-danger/30 bg-danger-soft/60',
            )}
          >
            <p className={cn('flex items-center gap-2 font-bold', check.correct ? 'text-success' : 'text-danger')}>
              {check.correct ? <CheckCircle2 className="size-4" /> : <XCircle className="size-4" />}
              {check.correct ? 'Chính xác!' : 'Chưa chính xác'}
            </p>
            {check.explanation && <p className="mt-1.5 text-foreground/85">{check.explanation}</p>}
          </div>
        )}

        <div className="mt-8 flex items-center justify-between gap-3">
          <Button
            variant="outline"
            disabled={index === 0}
            onClick={() => setQuizIndex(exercise.id, index - 1)}
          >
            <ArrowLeft /> Câu trước
          </Button>
          <div className="flex gap-2">
            {!check && (
              <Button variant="lavender" disabled={!isAnswered(value)} onClick={handleCheck}>
                Kiểm tra ngay
              </Button>
            )}
            {!isLast ? (
              <Button onClick={() => setQuizIndex(exercise.id, index + 1)}>
                Câu tiếp <ArrowRight />
              </Button>
            ) : (
              <Button variant="success" loading={finishing} onClick={onFinish}>
                Hoàn thành Quiz
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
