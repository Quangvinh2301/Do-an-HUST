import { Link } from 'react-router-dom'
import {
  Activity,
  BookOpen,
  ChevronRight,
  GraduationCap,
  ListChecks,
  RefreshCw,
  Server,
  Users,
} from 'lucide-react'
import { PageTitle } from '@/components/PageHeading'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/states'
import { useAdminUsers, useCourses, useExercises, useSystemHealth } from '@/lib/queries'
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
    <Link to={to} className="card-interactive flex items-center gap-4 p-5">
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

function healthTone(status: string) {
  if (status === 'UP') return 'success-soft' as const
  if (status === 'DEGRADED') return 'warning' as const
  return 'danger' as const
}

function healthLabel(status: string) {
  if (status === 'UP') return 'Hoạt động tốt'
  if (status === 'DEGRADED') return 'Dự phòng / Hạn chế'
  if (status === 'OFFLINE') return 'Chưa khởi chạy'
  return 'Mất kết nối'
}

export function AdminDashboardPage() {
  const courses = useCourses()
  const exercises = useExercises()
  const users = useAdminUsers()
  const health = useSystemHealth()

  const userList = users.data ?? []
  const teachersCount = userList.filter((u) => u.role === 'TEACHER').length
  const studentsCount = userList.filter((u) => u.role === 'STUDENT').length

  return (
    <div className="space-y-6">
      <PageTitle
        title="Tổng quan Quản trị"
        subtitle="Theo dõi hoạt động khóa học, tài khoản và trạng thái thời gian thực của các Microservices AI."
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link to="/admin/ai-lab">
              <Activity className="size-4" /> Mở AI Telemetry Lab
            </Link>
          </Button>
        }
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

      {/* Live Microservices Health Panel */}
      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-4">
          <div className="flex items-center gap-2">
            <Server className="size-4 text-primary" />
            <h2 className="text-base font-bold">Trạng thái Microservices & Dịch vụ AI (Live)</h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => health.refetch()}
            disabled={health.isFetching}
          >
            <RefreshCw className={health.isFetching ? 'size-3.5 animate-spin' : 'size-3.5'} />
            Kiểm tra lại
          </Button>
        </div>
        {health.isLoading ? (
          <div className="p-5">
            <Skeleton className="h-32" />
          </div>
        ) : (
          <div className="grid divide-y sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
            {(health.data?.services ?? []).map((svc) => (
              <div key={svc.name} className="space-y-1.5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold leading-snug text-foreground">{svc.name}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={healthTone(svc.status)}>{healthLabel(svc.status)}</Badge>
                  {svc.latencyMs > 0 && (
                    <span className="text-[11px] tabular-nums text-muted-foreground">
                      {svc.latencyMs} ms
                    </span>
                  )}
                </div>
                <p className="text-[11px] leading-snug text-muted-foreground">{svc.detail}</p>
              </div>
            ))}
          </div>
        )}
      </section>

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
            {(courses.data ?? []).slice(0, 6).map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="min-w-0">
                  <p className="truncate font-bold">{c.title}</p>
                  <p className="text-xs text-muted-foreground">
                    GV: {c.teacherName ?? 'Giảng viên IELTS'} · {c.estimatedDuration} giờ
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
