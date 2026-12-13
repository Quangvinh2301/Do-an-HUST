import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Activity,
  BarChart3,
  BookOpen,
  FilePlus2,
  Layers,
  LayoutDashboard,
  type LucideIcon,
  Menu,
  Users,
  X,
} from 'lucide-react'
import { Logo } from '@/components/Logo'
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

const TEACHER_NAV: RoleNavItem[] = [
  { to: '/teacher', label: 'Tổng quan', icon: LayoutDashboard, end: true },
  { to: '/teacher/analytics', label: 'Phân tích AI & Lớp học', icon: BarChart3 },
  { to: '/teacher/ai-lab', label: 'Tín hiệu Camera AI', icon: Activity },
  { to: '/teacher/courses', label: 'Quản lý khóa học', icon: BookOpen },
  { to: '/teacher/flashcards', label: 'Quản lý Flashcards', icon: Layers },
  { to: '/teacher/exercises/new', label: 'Soạn bài tập mới', icon: FilePlus2 },
]

const ADMIN_NAV: RoleNavItem[] = [
  { to: '/admin', label: 'Tổng quan hệ thống', icon: LayoutDashboard, end: true },
  { to: '/admin/analytics', label: 'Phân tích AI toàn trường', icon: BarChart3 },
  { to: '/admin/ai-lab', label: 'Tín hiệu Camera AI', icon: Activity },
  { to: '/admin/courses', label: 'Quản lý khóa học', icon: BookOpen },
  { to: '/admin/flashcards', label: 'Quản lý Flashcards', icon: Layers },
  { to: '/admin/users', label: 'Giảng viên & Học viên', icon: Users },
]

function SideNav({ items, onNavigate }: { items: RoleNavItem[]; onNavigate?: () => void }) {
  return (
    <nav className="space-y-1.5 p-3" aria-label="Điều hướng cổng quản lý">
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors',
              isActive
                ? 'bg-nav-active-soft/70 font-semibold text-nav-active'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )
          }
        >
          <Icon className="size-5 shrink-0" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export function RoleShellLayout({
  nav,
  roleLabel,
  roleTone,
  homeTo,
  subtitle,
}: {
  nav: RoleNavItem[]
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
    <div className="min-h-full bg-background">
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-surface px-4 lg:px-6">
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
          <ThemeToggle />
          <UserMenu />
        </div>
      </header>

      <aside className="fixed bottom-0 left-0 top-16 hidden w-64 border-r bg-surface lg:block">
        <SideNav items={nav} />
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-950/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-surface shadow-xl">
            <div className="flex h-16 items-center justify-between border-b px-4">
              <Logo to={homeTo} subtitle={subtitle} />
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Đóng">
                <X />
              </Button>
            </div>
            <SideNav items={nav} onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <main className="px-4 py-6 lg:ml-64 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export function TeacherLayout() {
  return (
    <RoleShellLayout
      nav={TEACHER_NAV}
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
      nav={ADMIN_NAV}
      roleLabel="Quản trị viên"
      roleTone="lavender"
      homeTo="/admin"
      subtitle="Cổng quản trị"
    />
  )
}
