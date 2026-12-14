import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  FilePlus2,
  Layers,
  ListChecks,
  Plus,
  Sparkles,
} from 'lucide-react'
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
      <section className="bento-hero p-6 sm:p-7">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -right-12 -top-12 size-56 rounded-full bg-teal-400/15 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-white/85 px-3 py-1 text-xs font-semibold text-blue-700 shadow-xs backdrop-blur-sm dark:border-blue-500/30 dark:bg-blue-950/60 dark:text-blue-300">
              <Sparkles className="size-3.5 text-teal-600 dark:text-teal-400" />
              Cổng Giảng viên · Học liệu & Phúc khảo AI
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Xin chào, {user?.fullName ?? 'Giảng viên'}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
              Quản lý khóa học, giáo trình bài giảng, kho đề luyện tập và theo dõi mức độ tập trung lớp học.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" asChild>
              <Link to="/teacher/analytics">
                <BarChart3 className="size-4" /> Phân tích AI
              </Link>
            </Button>
            <Button size="sm" variant="outline" className="bg-white/85 dark:bg-surface" asChild>
              <Link to="/teacher/exercises/new">
                <FilePlus2 className="size-4" /> Soạn bài tập mới
              </Link>
            </Button>
            <Button size="sm" variant="lavender" asChild>
              <Link to="/teacher/courses">
                <Plus className="size-4" /> Quản lý khóa học
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card flex items-center gap-4 p-5">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
            <BookOpen className="size-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Khóa học đang quản lý</p>
            <p className="mt-0.5 text-3xl font-extrabold leading-none tabular-nums">
              {courseList.length}
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400">
            <ListChecks className="size-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Bài tập & Đề thi</p>
            <p className="mt-0.5 text-3xl font-extrabold leading-none tabular-nums">
              {exList.length}
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <Layers className="size-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Trạng thái xuất bản</p>
            <p className="mt-0.5 text-3xl font-extrabold leading-none tabular-nums">
              {courseList.filter((c) => c.active).length}{' '}
              <span className="text-sm font-semibold text-muted-foreground">đang mở</span>
            </p>
          </div>
        </div>
      </div>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-sm font-bold text-foreground">Khóa học giảng dạy gần đây</h2>
          <Link
            to="/teacher/courses"
            className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/15"
          >
            Xem tất cả <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
        {courses.isLoading ? (
          <div className="p-5">
            <Skeleton className="h-32" />
          </div>
        ) : (
          <div className="grid gap-3 p-5 sm:grid-cols-2">
            {courseList.slice(0, 6).map((c) => (
              <Link
                key={c.id}
                to={`/teacher/courses/${c.id}`}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-border/75 bg-background/45 p-4 transition-all hover:border-primary/35 hover:bg-surface hover:shadow-sm"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <BookOpen className="size-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-bold text-foreground group-hover:text-primary">
                        {c.title}
                      </p>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{c.description}</p>
                  </div>
                </div>
                <Badge tone="lavender" className="shrink-0">
                  {DIFFICULTY_SHORT[c.difficultyLevel]}
                </Badge>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
