import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { SkillArtwork } from '@/components/SkillArtwork'
import type { ExerciseSummary } from '@/lib/types'
import { cn, EXERCISE_TYPE_LABEL, SKILL_LABEL } from '@/lib/utils'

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
        'card-interactive group flex items-center gap-3.5 px-4 py-3.5',
        className,
      )}
    >
      <SkillArtwork skill={exercise.skillType} />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
          {exercise.title}
        </p>
        <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
          <span>
            {SKILL_LABEL[exercise.skillType]} · {EXERCISE_TYPE_LABEL[exercise.exerciseType]}
          </span>
          <span className="text-border">•</span>
          <span className={attempted ? 'font-medium text-success' : 'text-muted-foreground'}>
            {attempted ? `Đã làm ${exercise.attemptsUsed} lần` : 'Chưa làm'}
          </span>
        </p>
      </div>

      <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
    </Link>
  )
}
