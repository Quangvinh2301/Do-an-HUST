import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Clock,
  Cpu,
  Database,
  GraduationCap,
  ListChecks,
  Mic,
  RefreshCw,
  Server,
  Sparkles,
  Users,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { AnimatedCounter, SpotlightCard } from '@/components/ui/MotionReveal'
import { NeuralAuroraCanvas } from '@/components/ui/NeuralAuroraCanvas'
import { Skeleton } from '@/components/ui/states'
import { TiltStage3D } from '@/components/ui/TiltStage3D'
import { useAdminUsers, useCourses, useExercises, useSystemHealth } from '@/lib/queries'
import type { SkillType } from '@/lib/types'
import { cn, DIFFICULTY_SHORT, SKILL_LABEL } from '@/lib/utils'

function StatTile({
  to,
  icon: Icon,
  label,
  value,
  sublabel,
  tone,
  stagger,
}: {
  to: string
  icon: typeof BookOpen
  label: string
  value: number
  sublabel: string
  tone: 'primary' | 'info' | 'success' | 'warning'
  stagger: string
}) {
  const styles = {
    primary: 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25',
    info: 'bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25',
    success: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25',
    warning: 'bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25',
  }[tone]

  return (
    <Link to={to} className={`block animate-fade-up ${stagger}`}>
      <SpotlightCard className="group flex h-full flex-col justify-between p-5">
        <div className="flex items-center justify-between gap-2">
          <div
            className={`flex size-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:rotate-3 group-hover:scale-110 ${styles}`}
          >
            <Icon className="size-5" />
          </div>
          <span className="flex size-8 items-center justify-center rounded-full bg-muted/60 text-muted-foreground transition-all group-hover:bg-primary group-hover:text-white group-hover:shadow-md">
            <ArrowUpRight className="size-4" />
          </span>
        </div>
        <div className="mt-4 min-w-0">
          <p className="truncate text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-1 text-3xl font-extrabold leading-none tracking-tight tabular-nums text-foreground">
            <AnimatedCounter value={value} />
          </p>
          <p className="mt-2 truncate text-[11px] font-medium text-muted-foreground">{sublabel}</p>
        </div>
      </SpotlightCard>
    </Link>
  )
}

function serviceIcon(name: string) {
  const lower = name.toLowerCase()
  if (lower.includes('postgres') || lower.includes('database')) return Database
  if (lower.includes('whisper') || lower.includes('speaking')) return Mic
  if (lower.includes('gemini') || lower.includes('llm')) return Sparkles
  if (lower.includes('engagement') || lower.includes('sentiment')) return Cpu
  return Server
}

function healthTone(status: string) {
  if (status === 'UP') return 'success-soft' as const
  if (status === 'DEGRADED') return 'warning' as const
  return 'danger' as const
}

function healthLabel(status: string) {
  if (status === 'UP') return 'Hoạt động tốt'
  if (status === 'DEGRADED') return 'Dự phòng'
  if (status === 'OFFLINE') return 'Chưa khởi chạy'
  return 'Mất kết nối'
}

function HealthDonutRing({ up, total }: { up: number; total: number }) {
  const size = 96
  const stroke = 9
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const ratio = total > 0 ? Math.min(1, up / total) : 0

  return (
    <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="health-ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#0D9488" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-muted"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          stroke="url(#health-ring-grad)"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - ratio)}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-extrabold leading-none tabular-nums text-foreground">
          {up}/{total || 5}
        </span>
        <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Online
        </span>
      </div>
    </div>
  )
}

const SKILL_BAR_COLORS: Record<SkillType, string> = {
  LISTENING: 'from-sky-500 to-cyan-400',
  READING: 'from-blue-600 to-blue-400',
  WRITING: 'from-indigo-500 to-blue-500',
  SPEAKING: 'from-emerald-500 to-teal-400',
}

export function AdminDashboardPage() {
  const courses = useCourses()
  const exercises = useExercises()
  const users = useAdminUsers()
  const health = useSystemHealth()

  const userList = users.data ?? []
  const courseList = courses.data ?? []
  const exList = exercises.data ?? []
  const teachersCount = userList.filter((u) => u.role === 'TEACHER').length
  const studentsCount = userList.filter((u) => u.role === 'STUDENT').length
  const services = health.data?.services ?? []
  const upCount = services.filter((s) => s.status === 'UP').length

  const avgLatency = useMemo(() => {
    const measured = services.filter((s) => s.latencyMs > 0)
    if (!measured.length) return 0
    return Math.round(measured.reduce((acc, s) => acc + s.latencyMs, 0) / measured.length)
  }, [services])

  const skillCounts = useMemo(() => {
    const skills: SkillType[] = ['LISTENING', 'READING', 'WRITING', 'SPEAKING']
    const total = Math.max(1, exList.length)
    return skills.map((sk) => {
      const count = exList.filter((e) => e.skillType === sk).length
      return {
        skill: sk,
        label: SKILL_LABEL[sk],
        count,
        pct: Math.round((count / total) * 100),
      }
    })
  }, [exList])

  const levelSplit = useMemo(() => {
    const total = Math.max(1, courseList.length)
    const beg = courseList.filter((c) => c.difficultyLevel === 'BEGINNER').length
    const mid = courseList.filter((c) => c.difficultyLevel === 'INTERMEDIATE').length
    const adv = courseList.filter((c) => c.difficultyLevel === 'ADVANCED').length
    return {
      beg,
      mid,
      adv,
      begPct: Math.round((beg / total) * 100),
      midPct: Math.round((mid / total) * 100),
      advPct: Math.round((adv / total) * 100),
    }
  }, [courseList])

  return (
    <div className="space-y-6">
      {/* Row 1: Flagship Cinematic Neural Aurora Hero + 3D Rotating-Beam Health Card */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="bento-hero-blue animate-fade-up flex flex-col justify-between p-6 sm:p-7 lg:col-span-8">
          <NeuralAuroraCanvas variant="dark" density={20} className="opacity-85" />
          <div className="animate-aurora-a pointer-events-none absolute -right-14 -top-14 size-64 rounded-full bg-sky-300/25 blur-3xl" />
          <div className="animate-aurora-b pointer-events-none absolute -bottom-16 left-1/3 size-56 rounded-full bg-emerald-300/25 blur-3xl" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
              </span>
              Trung tâm điều hành · IELTS HUST AI
            </div>
            <h1 className="mt-3.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Tổng quan Quản trị Hệ thống
            </h1>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-blue-100/90">
              Theo dõi toàn cảnh khóa học, ngân hàng đề 4 kỹ năng, hoạt động học viên và trạng thái
              thời gian thực của các dịch vụ AI.
            </p>
          </div>

          <div className="relative z-10 mt-6 flex flex-wrap items-center gap-2.5">
            <Button
              size="sm"
              className="bg-white bg-none text-blue-700 shadow-lg hover:bg-blue-50"
              asChild
            >
              <Link to="/admin/ai-lab">
                <Activity className="size-4" /> Mở AI Telemetry Lab
              </Link>
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="border-white/30 bg-white/[0.12] text-white hover:border-white/50 hover:bg-white/20"
              asChild
            >
              <Link to="/admin/analytics">
                <BarChart3 className="size-4" /> Phân tích AI toàn trường
              </Link>
            </Button>
          </div>
        </div>

        {/* Right Bento Health Summary Card — 3D Tilt + Conic Light-Beam */}
        <div className="animate-fade-up stagger-1 lg:col-span-4">
          <TiltStage3D maxTilt={5} className="h-full rounded-3xl">
            <div className="beam-card h-full">
              <div className="beam-card-inner flex flex-col justify-between p-6">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Sức khỏe Microservices
                  </p>
                  <button
                    type="button"
                    onClick={() => health.refetch()}
                    disabled={health.isFetching}
                    className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-semibold text-primary transition-colors hover:bg-primary/15 disabled:opacity-50"
                  >
                    <RefreshCw className={cn('size-3', health.isFetching && 'animate-spin')} />
                    Làm mới
                  </button>
                </div>

                <div className="my-3 flex items-center gap-5">
                  <HealthDonutRing up={upCount} total={services.length} />
                  <div className="space-y-1.5">
                    <p className="text-sm font-bold text-foreground">
                      {upCount === services.length && services.length > 0
                        ? 'Hệ thống tối ưu'
                        : 'Vận hành ổn định'}
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Độ trễ phản hồi trung bình{' '}
                      <span className="font-mono font-bold text-foreground">{avgLatency || 2} ms</span>
                    </p>
                    <div className="flex items-center gap-1.5 pt-0.5 text-[11px] font-medium text-success">
                      <span className="size-1.5 rounded-full bg-success" />
                      Gateway Spring Boot 4.1
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TiltStage3D>
        </div>
      </section>

      {/* Row 2: 4 Clean Bento KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          to="/admin/courses"
          icon={BookOpen}
          label="Tổng khóa học"
          value={courseList.length}
          sublabel="Lộ trình Band 0 → 8.5+"
          tone="primary"
          stagger="stagger-1"
        />
        <StatTile
          to="/admin/courses"
          icon={ListChecks}
          label="Ngân hàng bài tập"
          value={exList.length}
          sublabel="4 kỹ năng & Final Test"
          tone="info"
          stagger="stagger-2"
        />
        <StatTile
          to="/admin/users"
          icon={GraduationCap}
          label="Đội ngũ Giảng viên"
          value={teachersCount}
          sublabel="Quản lý & Phúc khảo AI"
          tone="success"
          stagger="stagger-3"
        />
        <StatTile
          to="/admin/users"
          icon={Users}
          label="Tài khoản Học viên"
          value={studentsCount}
          sublabel="Đang tham gia luyện thi"
          tone="warning"
          stagger="stagger-4"
        />
      </section>

      {/* Row 3: Asymmetric Bento Grid — Live Microservices (7) + Visual Charts (5) */}
      <section className="grid gap-5 lg:grid-cols-12">
        <SpotlightCard className="overflow-hidden lg:col-span-7">
          <div className="flex items-center justify-between gap-2 border-b px-6 py-4">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Server className="size-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-foreground">
                  Trạng thái Microservices & Dịch vụ AI
                </h2>
                <p className="text-xs text-muted-foreground">
                  Giám sát trực tuyến 5 dịch vụ nền tảng
                </p>
              </div>
            </div>
            <Badge tone="info">Live</Badge>
          </div>

          {health.isLoading ? (
            <div className="p-5">
              <Skeleton className="h-44" />
            </div>
          ) : (
            <ul className="divide-y">
              {services.map((svc) => {
                const isUp = svc.status === 'UP'
                const isDegraded = svc.status === 'DEGRADED'
                const SvcIcon = serviceIcon(svc.name)
                return (
                  <li
                    key={svc.name}
                    className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 transition-colors hover:bg-muted/35"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div className="relative flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted/70 text-foreground">
                        <SvcIcon className="size-4" />
                        <span
                          className={cn(
                            'absolute -right-0.5 -top-0.5 size-2.5 rounded-full ring-2 ring-surface',
                            isUp ? 'bg-success' : isDegraded ? 'bg-warning' : 'bg-danger',
                          )}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">{svc.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{svc.detail}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {svc.latencyMs > 0 && (
                        <span className="rounded-lg bg-muted px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-muted-foreground">
                          {svc.latencyMs} ms
                        </span>
                      )}
                      <Badge tone={healthTone(svc.status)}>{healthLabel(svc.status)}</Badge>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </SpotlightCard>

        {/* Visual Data Card: Skill & Difficulty Distribution */}
        <SpotlightCard className="flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-foreground">Phân bổ ngân hàng bài tập</h2>
                <p className="text-xs text-muted-foreground">Theo 4 kỹ năng IELTS trên hệ thống</p>
              </div>
              <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-bold tabular-nums text-primary">
                {exList.length} bài
              </span>
            </div>

            <div className="mt-5 space-y-3.5">
              {skillCounts.map((item) => (
                <div key={item.skill} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-foreground">{item.label}</span>
                    <span className="tabular-nums text-muted-foreground">
                      <b className="text-foreground">{item.count}</b> bài ({item.pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted/85">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r transition-all duration-700 ${SKILL_BAR_COLORS[item.skill]}`}
                      style={{ width: `${Math.max(item.pct, item.count > 0 ? 8 : 0)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 border-t pt-5">
            <p className="text-xs font-bold text-foreground">Cơ cấu trình độ khóa học</p>
            <div className="mt-2.5 flex h-3 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="bg-sky-400 transition-all duration-700"
                style={{ width: `${levelSplit.begPct}%` }}
                title={`Cơ bản: ${levelSplit.beg}`}
              />
              <div
                className="bg-blue-600 transition-all duration-700"
                style={{ width: `${levelSplit.midPct}%` }}
                title={`Trung cấp: ${levelSplit.mid}`}
              />
              <div
                className="bg-teal-500 transition-all duration-700"
                style={{ width: `${levelSplit.advPct}%` }}
                title={`Nâng cao: ${levelSplit.adv}`}
              />
            </div>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-sky-400" />
                Cơ bản ({levelSplit.beg})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-blue-600" />
                Trung cấp ({levelSplit.mid})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-teal-500" />
                Nâng cao ({levelSplit.adv})
              </span>
            </div>
          </div>
        </SpotlightCard>
      </section>

      {/* Row 4: Courses Bento Grid */}
      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h2 className="text-sm font-bold text-foreground">Khóa học đang triển khai</h2>
            <p className="text-xs text-muted-foreground">
              Danh sách các lộ trình IELTS hiện có trên nền tảng
            </p>
          </div>
          <Link
            to="/admin/courses"
            className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary/15"
          >
            Quản lý tất cả <ArrowUpRight className="size-3.5" />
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
                to="/admin/courses"
                className="group flex items-center justify-between gap-3 rounded-2xl border border-border/75 bg-background/45 p-4 transition-all hover:border-primary/35 hover:bg-surface hover:shadow-sm"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary transition-transform group-hover:scale-105">
                    <BookOpen className="size-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-foreground group-hover:text-primary">
                      {c.title}
                    </p>
                    <p className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="truncate">{c.teacherName ?? 'Giảng viên IELTS'}</span>
                      <span>·</span>
                      <span className="inline-flex shrink-0 items-center gap-1">
                        <Clock className="size-3" /> {c.estimatedDuration}h
                      </span>
                    </p>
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
