import { CheckCircle2, Flag, Lightbulb, XCircle } from 'lucide-react'
import { Input } from '@/components/ui/input'
import type { AnswerDetail, Answers, AnswerValue, Question, QuestionGroup } from '@/lib/types'
import { cn } from '@/lib/utils'

function ChoiceQuestion({
  question,
  value,
  onChange,
  disabled,
}: {
  question: Question
  value: AnswerValue | undefined
  onChange: (val: AnswerValue) => void
  disabled?: boolean
}) {
  const isMulti = question.questionType === 'MULTIPLE_SELECT'
  const selectedIds = isMulti
    ? Array.isArray(value)
      ? value
      : []
    : typeof value === 'string'
      ? [value]
      : []

  const toggle = (optId: string) => {
    if (disabled) return
    if (!isMulti) {
      onChange(optId)
      return
    }
    const exists = selectedIds.includes(optId)
    onChange(exists ? selectedIds.filter((id) => id !== optId) : [...selectedIds, optId])
  }

  return (
    <div className="space-y-2">
      {question.options.map((opt, idx) => {
        const active = selectedIds.includes(opt.id)
        const letter = String.fromCharCode(65 + idx)
        return (
          <button
            key={opt.id}
            type="button"
            disabled={disabled}
            onClick={() => toggle(opt.id)}
            className={cn(
              'flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors',
              active
                ? 'border-primary bg-primary-soft/70 font-semibold text-primary'
                : 'bg-surface hover:bg-muted/60',
            )}
          >
            <span
              className={cn(
                'flex size-7 shrink-0 items-center justify-center rounded-lg border text-xs font-bold',
                active
                  ? 'border-primary bg-primary text-white'
                  : 'border-border text-muted-foreground',
              )}
            >
              {letter}
            </span>
            <span className="flex-1">{opt.optionText}</span>
          </button>
        )
      })}
    </div>
  )
}

function BlankOrShortQuestion({
  value,
  onChange,
  disabled,
}: {
  value: AnswerValue | undefined
  onChange: (val: AnswerValue) => void
  disabled?: boolean
}) {
  const text = typeof value === 'string' ? value : ''
  return (
    <Input
      value={text}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Nhập đáp án của bạn..."
      className="max-w-sm"
    />
  )
}

export function ReviewNote({
  question,
  result,
}: {
  question: Question
  result: AnswerDetail
}) {
  return (
    <div
      className={cn(
        'mt-3 rounded-xl border px-4 py-3 text-sm',
        result.correct
          ? 'border-success/30 bg-success-soft/60'
          : 'border-danger/30 bg-danger-soft/60',
      )}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span
          className={cn(
            'flex items-center gap-1.5 font-bold',
            result.correct ? 'text-success' : 'text-danger',
          )}
        >
          {result.correct ? <CheckCircle2 className="size-4" /> : <XCircle className="size-4" />}
          Câu {question.number}: {result.correct ? 'Chính xác' : 'Chưa đúng'}
        </span>
        <span>
          Bạn trả lời:{' '}
          <b>
            {result.answerText ||
              (result.selectedOptionTexts && result.selectedOptionTexts.length > 0
                ? result.selectedOptionTexts.join(', ')
                : result.selectedOptions.length > 0
                  ? question.options
                      .filter((o) => result.selectedOptions.includes(o.id))
                      .map((o) => o.optionText)
                      .join(', ') || 'Bỏ trống'
                  : 'Bỏ trống')}
          </b>
        </span>
        <span>
          Đáp án đúng:{' '}
          <b className="text-success">
            {result.correctOptionTexts.join(', ') || '—'}
          </b>
        </span>
      </div>
      {(result.explanation || question.explanation) && (
        <p className="mt-2 flex gap-2 text-foreground/85">
          <Lightbulb className="mt-0.5 size-4 shrink-0 text-warning" />
          {result.explanation || question.explanation}
        </p>
      )}
    </div>
  )
}

export function QuestionGroupView({
  group,
  answers,
  onChange,
  results,
  flags = [],
  onToggleFlag,
}: {
  group: QuestionGroup
  answers: Answers
  onChange?: (questionId: string, val: AnswerValue) => void
  results?: Record<string, AnswerDetail>
  flags?: string[]
  onToggleFlag?: (questionId: string) => void
}) {
  const disabled = Boolean(results)

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border bg-primary-soft/50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-primary">
            {group.groupTitle || group.questionRange}
          </h3>
          {group.passageReference &&
            group.passageReference.length <= 60 &&
            !group.passageReference.includes('\n') && (
              <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-semibold text-primary">
                {group.passageReference}
              </span>
            )}
        </div>
        {group.groupInstruction && (
          <p className="mt-1 text-sm text-foreground/80">{group.groupInstruction}</p>
        )}
      </div>

      <div className="space-y-5">
        {group.questions.map((q) => {
          const flagged = flags.includes(q.id)
          const res = results?.[q.id]
          const isText =
            q.questionType === 'FILL_IN_BLANK' || q.questionType === 'SHORT_ANSWER'

          return (
            <div key={q.id} id={`q-num-${q.number}`} className="card p-5">
              <div className="mb-3 flex items-start justify-between gap-3">
                <p className="text-sm font-semibold leading-relaxed text-foreground">
                  <span className="mr-2 inline-flex size-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                    {q.number}
                  </span>
                  {q.questionText}
                </p>
                {onToggleFlag && (
                  <button
                    type="button"
                    onClick={() => onToggleFlag(q.id)}
                    aria-label={flagged ? 'Bỏ gắn cờ' : 'Gắn cờ xem lại'}
                    className={cn(
                      'rounded-lg p-1.5 transition-colors',
                      flagged
                        ? 'bg-warning-soft text-warning'
                        : 'text-muted-foreground hover:bg-muted',
                    )}
                  >
                    <Flag className="size-4" />
                  </button>
                )}
              </div>

              {isText ? (
                <BlankOrShortQuestion
                  value={answers[q.id]}
                  onChange={(v) => onChange?.(q.id, v)}
                  disabled={disabled}
                />
              ) : (
                <ChoiceQuestion
                  question={q}
                  value={answers[q.id]}
                  onChange={(v) => onChange?.(q.id, v)}
                  disabled={disabled}
                />
              )}

              {res && <ReviewNote question={q} result={res} />}
            </div>
          )
        })}
      </div>
    </section>
  )
}
