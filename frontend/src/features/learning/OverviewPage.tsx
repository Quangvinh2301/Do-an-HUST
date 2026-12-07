import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, PlayCircle } from 'lucide-react'
import { ExerciseHorizontalCard } from '@/components/ExerciseHorizontalCard'
import { Button } from '@/components/ui/button'
import { ProgressRing } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/states'
import { CoursePageHeader } from '@/layouts/CourseLayout'
import { useCourseContext } from '@/layouts/courseContext'
import { useSectionExercises } from '@/lib/queries'
import { percent } from '@/lib/utils'

export function OverviewPage() {
  const { course, section } = useCourseContext()
  const exercises = useSectionExercises(section.id)

  const lessons = section.lessons
  const completedLessons = lessons.filter((l) => l.progressStatus === 'COMPLETED').length
  const lessonPct = percent(completedLessons, lessons.length)

  const exList = exercises.data ?? []
  const attemptedEx = exList.filter((e) => e.attemptsUsed > 0).length
  const exPct = percent(attemptedEx, exList.length)

  const nextLesson =
    lessons.find((l) => l.progressStatus !== 'COMPLETED') ?? lessons[0]

  return (
    <div className="space-y-8">
      <CoursePageHeader title="Tổng quan giai đoạn">
        {nextLesson && (
          <Button asChild>
            <Link to={`/learn/${course.id}/${section.id}/lessons/${nextLesson.id}`}>
              <PlayCircle /> {completedLessons > 0 ? 'Tiếp tục học' : 'Bắt đầu học'}
            </Link>
          </Button>
        )}
      </CoursePageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card flex flex-col items-center gap-3 p-5 text-center">
          <ProgressRing value={lessonPct} subtitle={`${completedLessons}/${lessons.length} bài`} />
          <div>
            <p className="font-bold">Tiến độ bài học</p>
            <p className="text-xs text-muted-foreground">Hoàn thành bài giảng & tài liệu</p>
          </div>
        </div>

        <div className="card flex flex-col items-center gap-3 p-5 text-center">
          <ProgressRing
            value={percent(
              course.completedFlashcardDecks ?? 0,
              course.totalFlashcardDecks ?? 0,
            )}
            subtitle={`${course.completedFlashcardDecks ?? 0}/${course.totalFlashcardDecks ?? 0} bộ thẻ`}
          />
          <div>
            <p className="font-bold">Flashcard khóa học</p>
            <p className="text-xs text-muted-foreground">Hoàn thành bộ thẻ bắt buộc</p>
          </div>
        </div>

        <div className="card flex flex-col items-center gap-3 p-5 text-center">
          <ProgressRing value={exPct} subtitle={`${attemptedEx}/${exList.length} bài`} />
          <div>
            <p className="font-bold">Bài luyện tập</p>
            <p className="text-xs text-muted-foreground">Đã thử sức trong giai đoạn</p>
          </div>
        </div>

        <div className="card flex flex-col items-center gap-3 p-5 text-center">
          <ProgressRing
            value={course.enrollment?.progressPercentage ?? 0}
            subtitle="Toàn khóa"
          />
          <div>
            <p className="font-bold">Tiến độ khóa học</p>
            <p className="text-xs text-muted-foreground">Bài học + Flashcard bắt buộc</p>
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Bài luyện trong giai đoạn</h2>
          <Link to="../exercises" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
            Xem tất cả <ArrowRight className="size-4" />
          </Link>
        </div>

        {exercises.isLoading ? (
          <Skeleton className="h-32" />
        ) : exList.length === 0 ? (
          <div className="card p-6 text-sm text-muted-foreground">
            Chưa có bài luyện nào trong giai đoạn này.
          </div>
        ) : (
          <div className="grid gap-3.5 md:grid-cols-2">
            {exList.slice(0, 4).map((ex) => (
              <ExerciseHorizontalCard key={ex.id} exercise={ex} />
            ))}
          </div>
        )}
      </section>

      {lessons.length > 0 && (
        <section className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold">Danh sách bài học</h2>
            <Link to="../syllabus" className="text-xs font-semibold text-primary hover:underline">
              Mở lộ trình đầy đủ
            </Link>
          </div>
          <ul className="divide-y">
            {lessons.map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-3 py-3">
                <span className="flex items-center gap-2.5 text-sm font-medium">
                  <CheckCircle2
                    className={`size-4 ${
                      l.progressStatus === 'COMPLETED' ? 'text-success' : 'text-muted-foreground/40'
                    }`}
                  />
                  {l.title}
                </span>
                <Button variant="ghost" size="sm" asChild>
                  <Link to={`/learn/${course.id}/${section.id}/lessons/${l.id}`}>Vào học</Link>
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
