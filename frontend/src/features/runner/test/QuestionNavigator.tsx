import type { Answers, QuestionGroup, AnswerDetail } from '@/lib/types'
import { cn } from '@/lib/utils'
import { isAnswered } from '@/stores/session'

export function QuestionNavigator({
  groups,
  answers,
  flags = [],
  results,
  currentGroup,
  onJump,
}: {
  groups: QuestionGroup[]
  answers: Answers
  flags?: string[]
  results?: Record<string, AnswerDetail>
  currentGroup: number
  onJump: (groupIndex: number, questionNumber: number) => void
}) {
  return (
    <nav aria-label="Danh sách câu hỏi" className="flex flex-wrap justify-center gap-1.5">
      {groups.map((g, gi) =>
        g.questions.map((q) => {
          const answered = isAnswered(answers[q.id])
          const flagged = flags.includes(q.id)
          const res = results?.[q.id]
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onJump(gi, q.number)}
              aria-label={`Câu ${q.number}${answered ? ', đã trả lời' : ''}${flagged ? ', đã gắn cờ' : ''}`}
              aria-current={gi === currentGroup ? 'step' : undefined}
              className={cn(
                'relative h-8 min-w-10 rounded-full border px-2.5 text-xs font-bold transition-colors',
                gi === currentGroup ? 'border-primary ring-2 ring-primary/20' : 'border-border',
                !res && answered && 'bg-primary-soft text-primary',
                !res && !answered && 'bg-surface text-foreground hover:bg-muted',
                res?.correct === true && 'border-success bg-success text-white',
                res?.correct === false && 'border-danger bg-danger text-white',
              )}
            >
              {q.number}
              {flagged && (
                <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-surface bg-warning" />
              )}
            </button>
          )
        }),
      )}
    </nav>
  )
}
