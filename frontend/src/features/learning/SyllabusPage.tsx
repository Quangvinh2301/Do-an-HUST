import { Link } from 'react-router-dom'
import { CheckCircle2, FileText, PlayCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/states'
import { CoursePageHeader } from '@/layouts/CourseLayout'
import { useCourseContext } from '@/layouts/courseContext'
import { LESSON_TYPE_LABEL, PROGRESS_LABEL } from '@/lib/utils'

export function SyllabusPage() {
  const { section } = useCourseContext()
  const ordered = [...section.lessons].sort((a, b) => a.ordering - b.ordering)

  return (
    <div>
      <CoursePageHeader title="Lộ trình bài học" />

      {!ordered.length ? (
        <EmptyState title="Giai đoạn này chưa có bài học nào." />
      ) : (
        <div className="space-y-3">
          {ordered.map((lesson, idx) => (
            <div
              key={lesson.id}
              className="card flex flex-wrap items-center justify-between gap-4 p-5 transition-colors hover:border-primary/40"
            >
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary-soft font-bold text-primary">
                  {idx + 1}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="muted">
                      {lesson.lessonType === 'VIDEO' ? (
                        <PlayCircle className="size-3" />
                      ) : (
                        <FileText className="size-3" />
                      )}
                      {LESSON_TYPE_LABEL[lesson.lessonType]}
                    </Badge>
                    <Badge
                      tone={
                        lesson.progressStatus === 'COMPLETED'
                          ? 'success-soft'
                          : lesson.progressStatus === 'IN_PROGRESS'
                            ? 'info'
                            : 'muted'
                      }
                    >
                      {lesson.progressStatus === 'COMPLETED' && <CheckCircle2 className="size-3" />}
                      {PROGRESS_LABEL[lesson.progressStatus]}
                    </Badge>
                  </div>
                  <h3 className="mt-1.5 text-base font-bold">{lesson.title}</h3>
                </div>
              </div>

              <Button variant={lesson.progressStatus === 'COMPLETED' ? 'lavender' : 'primary'} asChild>
                <Link to={`../lessons/${lesson.id}`}>
                  {lesson.progressStatus === 'COMPLETED' ? 'Xem lại bài' : 'Học bài này'}
                </Link>
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
