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
import { AnimatedCounter, SpotlightCard } from '@/components/ui/MotionReveal'
import { NeuralAuroraCanvas } from '@/components/ui/NeuralAuroraCanvas'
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
  const activeCount = courseList.filter((c) => c.active).length

  return (
    <div className="space-y-6">
      <section className="bento-hero-blue animate-fade-up p-6 sm:p-7">
        <NeuralAuroraCanvas variant="dark" density={18} className="opacity-85" />
        <div className="animate-aurora-a pointer-events-none absolute -right-14 -top-14 size-60 rounded-full bg-teal-300/25 blur-3xl" />
        <div className="animate-aurora-b pointer-events-none absolute -bottom-16 left-1/3 size-56 rounded-full bg-sky-300/20 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
              <Sparkles className="size-3.5 text-amber-300" />
              Cổng Giảng viên · Học liệu &amp; Phúc khảo AI
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Xin chào, {user?.fullName ?? 'Giảng viên'}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-blue-100/90">
              Quản lý khóa học, giáo trình bài giảng, kho đề luyện tập và theo dõi mức độ tập trung lớp học theo thời gian thực.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              className="bg-white bg-none text-blue-700 shadow-lg hover:bg-blue-50"
              asChild
            >
              <Link to="/teacher/analytics">
                <BarChart3 className="size-4" /> Phân tích AI
              </Link>
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="border-white/30 bg-white/[0.12] text-white hover:border-white/50 hover:bg-white/20"
              asChild
            >
              <Link to="/teacher/exercises/new">
                <FilePlus2 className="size-4" /> Soạn bài tập mới
              </Link>
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="border-white/30 bg-white/[0.12] text-white hover:border-white/50 hover:bg-white/20"
              asChild
            >
              <Link to="/teacher/courses">
                <Plus className="size-4" /> Quản lý khóa học
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        <SpotlightCard className="animate-fade-up stagger-1 flex items-center gap-4 p-5">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25">
            <BookOpen className="size-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Khóa học đang quản lý</p>
            <p className="mt-0.5 text-3xl font-extrabold leading-none tabular-nums">
              <AnimatedCounter value={courseList.length} />
            </p>
          </div>
        </SpotlightCard>
        <SpotlightCard className="animate-fade-up stagger-2 flex items-center gap-4 p-5">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25">
            <ListChecks className="size-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Bài tập &amp; Đề thi</p>
            <p className="mt-0.5 text-3xl font-extrabold leading-none tabular-nums">
              <AnimatedCounter value={exList.length} />
            </p>
          </div>
        </SpotlightCard>
        <SpotlightCard className="animate-fade-up stagger-3 flex items-center gap-4 p-5">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25">
            <Layers className="size-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Trạng thái xuất bản</p>
            <p className="mt-0.5 text-3xl font-extrabold leading-none tabular-nums">
              <AnimatedCounter value={activeCount} />{' '}
              <span className="text-sm font-semibold text-muted-foreground">đang mở</span>
            </p>
          </div>
        </SpotlightCard>
      </div>

      <SpotlightCard className="animate-fade-up stagger-4 overflow-hidden">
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
                className="group flex items-center justify-between gap-3 rounded-2xl border border-border/75 bg-background/55 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-surface hover:shadow-md"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm transition-transform duration-300 group-hover:rotate-3 group-hover:scale-110">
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
      </SpotlightCard>
    </div>
  )
}
