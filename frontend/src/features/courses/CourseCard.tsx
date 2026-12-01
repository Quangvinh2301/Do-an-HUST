import { Link } from 'react-router-dom'
import { BookOpen, Clock, GraduationCap } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ProgressBar } from '@/components/ui/progress'
import type { Course, MyCourse } from '@/lib/types'
import { DIFFICULTY_SHORT } from '@/lib/utils'

export function CourseCard({
  course,
  enrolled,
}: {
  course: Course
  enrolled?: MyCourse
}) {
  return (
    <article className="card flex flex-col justify-between p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <BookOpen className="size-5" />
          </div>
          <Badge tone={enrolled ? (enrolled.passed ? 'success-soft' : 'lavender') : 'muted'}>
            {enrolled ? (enrolled.passed ? 'Đã hoàn thành' : 'Đang học') : DIFFICULTY_SHORT[course.difficultyLevel]}
          </Badge>
        </div>

        <h3 className="mt-4 line-clamp-2 text-lg font-bold leading-snug text-foreground">
          {course.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{course.description}</p>
      </div>

      <div className="mt-5 space-y-3 border-t pt-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Clock className="size-3.5" /> {course.estimatedDuration} giờ học
          </span>
          <span className="flex items-center gap-1.5">
            <GraduationCap className="size-3.5" /> Đạt từ Band {course.passThreshold}
          </span>
        </div>

        {enrolled && (
          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold">
              <span>Tiến độ</span>
              <span className="text-primary">{enrolled.progressPercentage}%</span>
            </div>
            <ProgressBar value={enrolled.progressPercentage} />
          </div>
        )}

        <Button variant={enrolled ? 'lavender' : 'primary'} className="w-full" asChild>
          <Link to={`/courses/${course.id}`}>
            {enrolled ? 'Tiếp tục học' : 'Xem chi tiết & Đăng ký'}
          </Link>
        </Button>
      </div>
    </article>
  )
}
