import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Clock,
  GraduationCap,
  Headphones,
  Mic,
  PenTool,
  Trophy,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ProgressBar } from '@/components/ui/progress'
import { formatBand } from '@/lib/band'
import type { Course, MyCourse } from '@/lib/types'
import { DIFFICULTY_SHORT } from '@/lib/utils'

function pickCourseIcon(course: Course) {
  const title = course.title.toLowerCase()
  if (title.includes('writing')) return PenTool
  if (title.includes('speaking')) return Mic
  if (title.includes('listening') && !title.includes('reading')) return Headphones
  if (title.includes('reading') && !title.includes('listening')) return BookOpen
  if (course.difficultyLevel === 'ADVANCED') return Trophy
  return GraduationCap
}

export function CourseCard({
  course,
  enrolled,
}: {
  course: Course
  enrolled?: MyCourse
}) {
  const Icon = pickCourseIcon(course)
  const passLabel =
    course.passThreshold <= 9
      ? `Band ${formatBand(course.passThreshold)}`
      : `${Math.round(course.passThreshold)}%`

  return (
    <article className="card-interactive group flex flex-col justify-between p-5">
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Icon className="size-5" />
          </div>
          <Badge tone={enrolled ? (enrolled.passed ? 'success-soft' : 'lavender') : 'muted'}>
            {enrolled
              ? enrolled.passed
                ? 'Đã hoàn thành'
                : 'Đang học'
              : DIFFICULTY_SHORT[course.difficultyLevel]}
          </Badge>
        </div>

        <h3 className="mt-4 line-clamp-2 text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
          {course.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {course.description}
        </p>
      </div>

      <div className="mt-5 space-y-3 border-t pt-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5" /> {course.estimatedDuration} giờ
          </span>
          <span className="inline-flex items-center gap-1.5">
            <GraduationCap className="size-3.5" /> Mục tiêu {passLabel}
          </span>
        </div>

        {enrolled && (
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-muted-foreground">Tiến độ</span>
              <span className="font-semibold text-primary">
                {Math.round(enrolled.progressPercentage)}%
              </span>
            </div>
            <ProgressBar value={enrolled.progressPercentage} />
          </div>
        )}

        <Button
          variant={enrolled ? 'lavender' : 'primary'}
          size="sm"
          className="w-full justify-between"
          asChild
        >
          <Link to={`/courses/${course.id}`}>
            <span>{enrolled ? 'Tiếp tục học' : 'Xem chi tiết'}</span>
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </Button>
      </div>
    </article>
  )
}
