import { Link } from 'react-router-dom'
import { BarChart3, BookOpen, ChevronRight, FilePlus2, Layers, ListChecks, Plus } from 'lucide-react'
import { PageTitle } from '@/components/PageHeading'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/states'
import { useCourses, useExercises } from '@/lib/queries'
import { DIFFICULTY_SHORT } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'

export function TeacherDashboardPage() {
  const user = useAuthStore((s) => s.user)
  const courses = useCourses()
  const exercises = useExercises()

  const courseList = (courses.data ?? []).filter(
    (c) => !user?.id || c.teacherId === user.id,
  )
  const ownedCourseIds = new Set(courseList.map((c) => c.id))
  const exList = (exercises.data ?? []).filter((ex) => ownedCourseIds.has(ex.courseId))

  return (
    <div className="space-y-6">
      <PageTitle
        title={`Xin chào, ${user?.fullName ?? 'Giảng viên'}`}
        subtitle="Quản lý khóa học, giáo trình bài giảng và kho đề luyện tập IELTS."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <Link to="/teacher/analytics">
                <BarChart3 /> Phân tích AI
              </Link>
            </Button>
            <Button variant="lavender" asChild>
              <Link to="/teacher/exercises/new">
                <FilePlus2 /> Soạn bài tập mới
              </Link>
            </Button>
            <Button asChild>
              <Link to="/teacher/courses">
                <Plus /> Quản lý khóa học
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card flex items-center gap-4 p-5">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <BookOpen className="size-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Khóa học đang quản lý</p>
            <p className="text-2xl font-extrabold">{courseList.length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-info-soft text-info">
            <ListChecks className="size-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Bài tập & Đề thi</p>
            <p className="text-2xl font-extrabold">{exList.length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-success-soft text-success">
            <Layers className="size-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Trạng thái xuất bản</p>
            <p className="text-2xl font-extrabold">
              {courseList.filter((c) => c.active).length} đang mở
            </p>
          </div>
        </div>
      </div>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 className="text-base font-bold">Khóa học gần đây</h2>
          <Link to="/teacher/courses" className="text-xs font-semibold text-primary hover:underline">
            Xem tất cả
          </Link>
        </div>
        {courses.isLoading ? (
          <div className="p-5">
            <Skeleton className="h-32" />
          </div>
        ) : (
          <ul className="divide-y">
            {courseList.slice(0, 5).map((c) => (
              <li key={c.id}>
                <Link
                  to={`/teacher/courses/${c.id}`}
                  className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-muted/30"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-bold">{c.title}</p>
                      <Badge tone="lavender">{DIFFICULTY_SHORT[c.difficultyLevel]}</Badge>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{c.description}</p>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-primary" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
