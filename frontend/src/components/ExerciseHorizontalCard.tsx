import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { SkillArtwork } from '@/components/SkillArtwork'
import type { ExerciseSummary } from '@/lib/types'
import { cn, EXERCISE_TYPE_LABEL, SKILL_LABEL } from '@/lib/utils'

/**
 * Horizontal test/exercise card matching the IELTSedu reference:
 * skill illustration on the left, title + status pill + attempt counter in the center, indigo arrow on the right.
 */
export function ExerciseHorizontalCard({
  exercise,
  to,
  className,
}: {
  exercise: ExerciseSummary
  to?: string
  className?: string
}) {
  const attempted = exercise.attemptsUsed > 0
  const target = to ?? `/run/${exercise.id}`

  return (
    <Link
      to={target}
      className={cn(
        'group flex items-center gap-3.5 rounded-2xl border bg-surface px-4 py-3.5 shadow-[0_2px_10px_rgba(78,63,168,0.03)] transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md',
        className,
      )}
    >
      <SkillArtwork skill={exercise.skillType} />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-foreground group-hover:text-primary">
          {exercise.title}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <Badge tone={attempted ? 'success' : 'neutral'}>
            {attempted ? 'Đã làm' : 'Chưa làm'}
          </Badge>
          <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
            {exercise.attemptsUsed}
          </span>
          <span className="text-xs text-muted-foreground">
            {SKILL_LABEL[exercise.skillType]} · {EXERCISE_TYPE_LABEL[exercise.exerciseType]}
          </span>
        </div>
      </div>

      <ChevronRight className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
    </Link>
  )
}
