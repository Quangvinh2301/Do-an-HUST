import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Activity,
  BarChart3,
  BookOpen,
  DollarSign,
  FilePlus2,
  Layers,
  LayoutDashboard,
  type LucideIcon,
  Menu,
  Users,
  X,
} from 'lucide-react'
import { Logo } from '@/components/Logo'
import { NotificationBell } from '@/components/NotificationBell'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ThemeToggle, UserMenu } from './UserMenu'

export interface RoleNavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

export interface RoleNavGroup {
  title: string
  items: RoleNavItem[]
}

const TEACHER_NAV_GROUPS: RoleNavGroup[] = [
  {
    title: 'Giám sát & AI',
    items: [
      { to: '/teacher', label: 'Tổng quan', icon: LayoutDashboard, end: true },
      { to: '/teacher/analytics', label: 'Phân tích AI & Lớp học', icon: BarChart3 },
      { to: '/teacher/ai-lab', label: 'Tín hiệu Camera AI', icon: Activity },
    ],
  },
  {
    title: 'Quản lý đào tạo',
    items: [
      { to: '/teacher/courses', label: 'Quản lý khóa học', icon: BookOpen },
      { to: '/teacher/flashcards', label: 'Quản lý Flashcards', icon: Layers },
      { to: '/teacher/exercises/new', label: 'Soạn bài tập mới', icon: FilePlus2 },
    ],
  },
]

const ADMIN_NAV_GROUPS: RoleNavGroup[] = [
  {
    title: 'Giám sát hệ thống',
    items: [
      { to: '/admin', label: 'Tổng quan hệ thống', icon: LayoutDashboard, end: true },
      { to: '/admin/revenue', label: 'Doanh thu & Đơn hàng', icon: DollarSign },
      { to: '/admin/analytics', label: 'Phân tích AI toàn trường', icon: BarChart3 },
      { to: '/admin/ai-lab', label: 'Tín hiệu Camera AI', icon: Activity },
    ],
  },
  {
    title: 'Quản trị tài nguyên',
    items: [
      { to: '/admin/courses', label: 'Quản lý khóa học', icon: BookOpen },
      { to: '/admin/flashcards', label: 'Quản lý Flashcards', icon: Layers },
      { to: '/admin/users', label: 'Giảng viên & Học viên', icon: Users },
    ],
  },
]

function SideNav({ groups, onNavigate }: { groups: RoleNavGroup[]; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col justify-between">
      <nav className="space-y-5 p-3" aria-label="Điều hướng cổng quản lý">
        {groups.map((group) => (
          <div key={group.title} className="space-y-1">
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground/75">
              {group.title}
            </p>
            {group.items.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150',
                    isActive
                      ? 'bg-gradient-to-r from-nav-active-soft via-nav-active-soft/80 to-transparent font-semibold text-nav-active shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.18)]'
                      : 'text-muted-foreground hover:translate-x-0.5 hover:bg-muted/70 hover:text-foreground',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-gradient-to-b from-blue-600 to-teal-500 shadow-[0_0_10px_rgba(37,99,235,0.65)]" />
                    )}
                    <Icon
                      className={cn(
                        'size-[18px] shrink-0 transition-transform duration-150 group-hover:scale-105',
                        isActive ? 'text-nav-active' : 'text-muted-foreground group-hover:text-foreground',
                      )}
                    />
                    <span className="truncate">{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="m-3 rounded-2xl border border-border/70 bg-muted/45 p-3.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-success" />
          </span>
          SEEE · HUST LMS
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
          Kiến trúc Microservices · Giám sát trực tuyến
        </p>
      </div>
    </div>
  )
}

export function RoleShellLayout({
  navGroups,
  roleLabel,
  roleTone,
  homeTo,
  subtitle,
}: {
  navGroups: RoleNavGroup[]
  roleLabel: string
  roleTone: 'lavender' | 'info'
  homeTo: string
  subtitle: string
}) {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  useEffect(() => {
    setOpen(false)
    window.scrollTo({ top: 0 })
  }, [location.pathname])

  return (
    <div className="relative min-h-full bg-transparent">
      <div className="arch-grid pointer-events-none fixed inset-0 -z-10 opacity-65" />
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="animate-aurora-a absolute -left-32 top-16 size-[26rem] rounded-full bg-indigo-500/[0.08] blur-[110px] dark:bg-indigo-500/[0.14]" />
        <div className="animate-aurora-b absolute -right-24 bottom-10 size-[28rem] rounded-full bg-teal-400/[0.08] blur-[110px] dark:bg-teal-400/[0.14]" />
      </div>

      <header className="glass-bar sticky top-0 z-30 flex h-16 items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Mở menu"
          >
            <Menu />
          </Button>
          <Logo to={homeTo} subtitle={subtitle} />
          <Badge tone={roleTone} className="hidden sm:inline-flex">
            {roleLabel}
          </Badge>
        </div>
        <div className="flex items-center gap-2.5">
          <NotificationBell />
          <ThemeToggle />
          <UserMenu />
        </div>
      </header>

      <aside className="fixed bottom-0 left-0 top-16 z-20 hidden w-64 overflow-y-auto border-r border-border/75 bg-surface/80 backdrop-blur-2xl lg:block">
        <SideNav groups={navGroups} />
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-surface shadow-xl">
            <div className="flex h-16 items-center justify-between border-b px-4">
              <Logo to={homeTo} subtitle={subtitle} />
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Đóng">
                <X />
              </Button>
            </div>
            <SideNav groups={navGroups} onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <main className="px-4 py-6 lg:ml-64 lg:px-8 lg:py-8">
        <div key={location.pathname} className="animate-page-morph mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export function TeacherLayout() {
  return (
    <RoleShellLayout
      navGroups={TEACHER_NAV_GROUPS}
      roleLabel="Giảng viên"
      roleTone="info"
      homeTo="/teacher"
      subtitle="Cổng giảng viên"
    />
  )
}

export function AdminLayout() {
  return (
    <RoleShellLayout
      navGroups={ADMIN_NAV_GROUPS}
      roleLabel="Quản trị viên"
      roleTone="lavender"
      homeTo="/admin"
      subtitle="Cổng quản trị"
    />
  )
}
