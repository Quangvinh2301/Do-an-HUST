import { Link } from 'react-router-dom'
import { BookOpen, ChevronRight, GraduationCap, ListChecks, Users } from 'lucide-react'
import { PageTitle } from '@/components/PageHeading'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/states'
import { useAdminUsers, useCourses, useExercises } from '@/lib/queries'
import { DIFFICULTY_SHORT } from '@/lib/utils'

function StatTile({
  to,
  icon: Icon,
  label,
  value,
  tone,
}: {
  to: string
  icon: typeof BookOpen
  label: string
  value: number
  tone: 'primary' | 'info' | 'success' | 'warning'
}) {
  const styles = {
    primary: 'bg-primary-soft text-primary',
    info: 'bg-info-soft text-info',
    success: 'bg-success-soft text-success',
    warning: 'bg-warning-soft text-warning',
  }[tone]

  return (
    <Link to={to} className="card flex items-center gap-4 p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${styles}`}>
        <Icon className="size-6" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-muted-foreground">{label}</p>
        <p className="mt-0.5 text-2xl font-extrabold">{value}</p>
      </div>
      <ChevronRight className="size-4 text-muted-foreground" />
    </Link>
  )
}

export function AdminDashboardPage() {
  const courses = useCourses()
  const exercises = useExercises()
  const users = useAdminUsers()

  const userList = users.data ?? []
  const teachersCount = userList.filter((u) => u.role === 'TEACHER').length
  const studentsCount = userList.filter((u) => u.role === 'STUDENT').length

  return (
    <div className="space-y-6">
      <PageTitle
        title="Tổng quan Quản trị"
        subtitle="Theo dõi hoạt động khóa học, bài tập và tài khoản trên toàn nền tảng IELTS HUST."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          to="/admin/courses"
          icon={BookOpen}
          label="Tổng khóa học"
          value={courses.data?.length ?? 0}
          tone="primary"
        />
        <StatTile
          to="/admin/courses"
          icon={ListChecks}
          label="Tổng bài tập"
          value={exercises.data?.length ?? 0}
          tone="info"
        />
        <StatTile
          to="/admin/users"
          icon={GraduationCap}
          label="Giảng viên"
          value={teachersCount}
          tone="success"
        />
        <StatTile
          to="/admin/users"
          icon={Users}
          label="Học viên"
          value={studentsCount}
          tone="warning"
        />
      </div>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 className="text-base font-bold">Khóa học mới nhất trên hệ thống</h2>
          <Link to="/admin/courses" className="text-xs font-semibold text-primary hover:underline">
            Quản lý tất cả
          </Link>
        </div>
        {courses.isLoading ? (
          <div className="p-5">
            <Skeleton className="h-32" />
          </div>
        ) : (
          <ul className="divide-y">
            {(courses.data ?? []).slice(0, 5).map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="min-w-0">
                  <p className="truncate font-bold">{c.title}</p>
                  <p className="text-xs text-muted-foreground">
                    GV: {c.teacherName ?? 'TS. Trần Thị Lan'} · {c.estimatedDuration} giờ
                  </p>
                </div>
                <Badge tone="lavender">{DIFFICULTY_SHORT[c.difficultyLevel]}</Badge>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
