import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { SkillArtwork } from '@/components/SkillArtwork'
import type { ExerciseSummary } from '@/lib/types'
import { cn, EXERCISE_TYPE_LABEL, SKILL_LABEL } from '@/lib/utils'

/**
 * Interactive horizontal exercise card with tactile hover lift and skill artwork.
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
        'card-interactive group flex items-center gap-3.5 px-4 py-3.5',
        className,
      )}
    >
      <div className="transition-transform duration-200 group-hover:scale-105">
        <SkillArtwork skill={exercise.skillType} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-foreground transition-colors group-hover:text-primary">
          {exercise.title}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <Badge tone={attempted ? 'success-soft' : 'muted'}>
            {attempted ? 'Đã làm' : 'Chưa làm'}
          </Badge>
          <span className="inline-flex size-5 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-[10px] font-bold text-white shadow-sm">
            {exercise.attemptsUsed}
          </span>
          <span className="text-xs text-muted-foreground">
            {SKILL_LABEL[exercise.skillType]} · {EXERCISE_TYPE_LABEL[exercise.exerciseType]}
          </span>
        </div>
      </div>

      <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary-soft/60 text-primary transition-all group-hover:translate-x-0.5 group-hover:bg-primary group-hover:text-white">
        <ChevronRight className="size-4" />
      </span>
    </Link>
  )
}
