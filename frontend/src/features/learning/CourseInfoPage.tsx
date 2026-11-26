import { Clock, GraduationCap, Layers, UserCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { CoursePageHeader } from '@/layouts/CourseLayout'
import { useCourseContext } from '@/layouts/courseContext'
import { DIFFICULTY_LABEL } from '@/lib/utils'

export function CourseInfoPage() {
  const { course } = useCourseContext()
  const totalLessons = course.sections.reduce((n, s) => n + s.lessons.length, 0)

  return (
    <div className="space-y-6">
      <CoursePageHeader title="Thông tin khóa học" />

      <div className="card space-y-5 p-6">
        <Badge tone="lavender">{DIFFICULTY_LABEL[course.difficultyLevel]}</Badge>
        <p className="text-sm leading-relaxed text-foreground/90">{course.description}</p>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-xl bg-muted/40 p-3.5 text-sm">
            <UserCheck className="size-5 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Giảng viên phụ trách</p>
              <p className="font-semibold">{course.teacherName}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-muted/40 p-3.5 text-sm">
            <Layers className="size-5 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Cấu trúc</p>
              <p className="font-semibold">
                {course.sections.length} giai đoạn · {totalLessons} bài học
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-muted/40 p-3.5 text-sm">
            <Clock className="size-5 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Thời lượng dự kiến</p>
              <p className="font-semibold">{course.estimatedDuration} giờ</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-muted/40 p-3.5 text-sm">
            <GraduationCap className="size-5 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Ngưỡng đạt đầu ra</p>
              <p className="font-semibold">Band {course.passThreshold}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
