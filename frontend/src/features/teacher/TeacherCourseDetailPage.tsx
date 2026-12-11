import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, FilePlus2, FileText, PlayCircle, Plus, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EmptyState, ErrorState, PageLoader } from '@/components/ui/states'
import { errorMessage } from '@/lib/api'
import { useCourseDetail, useDeleteLesson, useExercises } from '@/lib/queries'
import { LESSON_TYPE_LABEL, SKILL_LABEL } from '@/lib/utils'
import { toast } from '@/stores/toast'
import { LessonFormDialog } from './LessonFormDialog'
import { SectionFormDialog } from './SectionFormDialog'

export function TeacherCourseDetailPage() {
  const { courseId } = useParams()
  const { data: course, isLoading, error, refetch } = useCourseDetail(courseId)
  const exercises = useExercises({ courseId })
  const delLesson = useDeleteLesson(courseId ?? '')

  const [secOpen, setSecOpen] = useState(false)
  const [lessonTargetSection, setLessonTargetSection] = useState<string | null>(null)

  if (isLoading) return <PageLoader />
  if (error || !course) {
    return <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
  }

  const exList = exercises.data ?? []

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link to="/teacher/courses">
          <ArrowLeft /> Danh sách khóa học
        </Link>
      </Button>

      <div className="card flex flex-wrap items-start justify-between gap-4 p-6">
        <div>
          <Badge tone="lavender">Biên tập khóa học</Badge>
          <h1 className="mt-2 text-2xl font-bold">{course.title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{course.description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="lavender" onClick={() => setSecOpen(true)}>
            <Plus /> Thêm giai đoạn
          </Button>
          <Button asChild variant="outline">
            <Link to={`/teacher/flashcards?courseId=${course.id}`}>
              Flashcards khóa học
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to={`/teacher/notifications?courseId=${course.id}`}>
              Gửi thông báo lớp
            </Link>
          </Button>
          <Button asChild>
            <Link to={`/teacher/exercises/new?courseId=${course.id}`}>
              <FilePlus2 /> Tạo bài tập
            </Link>
          </Button>
        </div>
      </div>

      {course.sections.length === 0 ? (
        <EmptyState
          title="Chưa có giai đoạn nào"
          description="Bắt đầu bằng việc thêm Giai đoạn 1 cho khóa học này."
          action={
            <Button onClick={() => setSecOpen(true)}>
              <Plus /> Thêm giai đoạn đầu tiên
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {course.sections
            .slice()
            .sort((a, b) => a.ordering - b.ordering)
            .map((sec) => (
              <section key={sec.id} className="card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/30 px-5 py-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge tone="primary">Giai đoạn {sec.ordering}</Badge>
                      {sec.skillType && <Badge tone="lavender">{SKILL_LABEL[sec.skillType]}</Badge>}
                    </div>
                    <h2 className="mt-1 text-base font-bold">{sec.title}</h2>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setLessonTargetSection(sec.id)}
                  >
                    <Plus /> Thêm bài học
                  </Button>
                </div>

                {sec.lessons.length === 0 ? (
                  <p className="px-5 py-4 text-sm text-muted-foreground">
                    Giai đoạn này chưa có bài học nào.
                  </p>
                ) : (
                  <ul className="divide-y">
                    {sec.lessons
                      .slice()
                      .sort((a, b) => a.ordering - b.ordering)
                      .map((les) => {
                        const attachedEx = exList.filter((e) => e.lessonId === les.id)
                        return (
                          <li
                            key={les.id}
                            className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              {les.lessonType === 'VIDEO' ? (
                                <PlayCircle className="size-5 text-primary" />
                              ) : (
                                <FileText className="size-5 text-info" />
                              )}
                              <div>
                                <p className="text-sm font-semibold">{les.title}</p>
                                <p className="text-xs text-muted-foreground">
                                  {LESSON_TYPE_LABEL[les.lessonType]} · {attachedEx.length} bài tập
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button variant="lavender" size="sm" asChild>
                                <Link
                                  to={`/teacher/exercises/new?courseId=${course.id}&lessonId=${les.id}`}
                                >
                                  <FilePlus2 /> Gắn bài tập
                                </Link>
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-danger"
                                aria-label="Xóa bài học"
                                onClick={() =>
                                  delLesson.mutate(les.id, {
                                    onSuccess: () => toast.info('Đã xóa bài học'),
                                  })
                                }
                              >
                                <Trash2 />
                              </Button>
                            </div>
                          </li>
                        )
                      })}
                  </ul>
                )}
              </section>
            ))}
        </div>
      )}

      <SectionFormDialog
        courseId={course.id}
        nextOrdering={course.sections.length + 1}
        open={secOpen}
        onOpenChange={setSecOpen}
      />

      <LessonFormDialog
        courseId={course.id}
        sectionId={lessonTargetSection}
        nextOrdering={
          (course.sections.find((s) => s.id === lessonTargetSection)?.lessons.length ?? 0) + 1
        }
        open={Boolean(lessonTargetSection)}
        onOpenChange={(o) => !o && setLessonTargetSection(null)}
      />
    </div>
  )
}
