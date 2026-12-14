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
      <div className="transition-transform duration-200 group-hover:scale-105">
        <SkillArtwork skill={exercise.skillType} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
          {exercise.title}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="rounded-md bg-muted/80 px-1.5 py-0.5 font-medium text-muted-foreground">
            {SKILL_LABEL[exercise.skillType]} · {EXERCISE_TYPE_LABEL[exercise.exerciseType]}
          </span>
          <span
            className={cn(
              'rounded-md px-1.5 py-0.5 font-semibold',
              attempted
                ? 'bg-success-soft text-success'
                : 'text-muted-foreground',
            )}
          >
            {attempted ? `Đã làm ${exercise.attemptsUsed} lần` : 'Chưa làm'}
          </span>
        </div>
      </div>

      <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted/50 text-muted-foreground transition-all duration-200 group-hover:bg-primary-soft group-hover:text-primary">
        <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
      </div>
    </Link>
  )
}
