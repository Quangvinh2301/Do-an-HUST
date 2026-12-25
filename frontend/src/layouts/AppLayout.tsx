import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  ClipboardList,
  Compass,
  Crown,
  Headphones,
  Layers,
  Menu,
  Receipt,
  Search,
  UserRound,
  X,
} from 'lucide-react'
import { Logo } from '@/components/Logo'
import { NotificationBell } from '@/components/NotificationBell'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { USE_MOCK } from '@/lib/api'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'
import { useSettingsStore } from '@/stores/settings'
import { ThemeToggle, UserMenu } from './UserMenu'

const NAV_GROUPS = [
  {
    title: 'Học tập',
    items: [
      { to: '/dashboard', label: 'Bảng điều khiển', icon: ClipboardList, end: true },
      { to: '/placement-test', label: 'Test đầu vào 12p', icon: Compass },
      { to: '/courses', label: 'Khóa học IELTS', icon: BookOpen },
      { to: '/flashcards', label: 'Flashcards', icon: Layers },
    ],
  },
  {
    title: 'Phòng Lab AI',
    items: [
      { to: '/practice-lab', label: 'Dictation & Shadowing', icon: Headphones },
      { to: '/ai-lab', label: 'Tín hiệu Camera AI', icon: Activity },
    ],
  },
  {
    title: 'Gói & Cá nhân',
    items: [
      { to: '/pricing', label: 'Gói Pro & Quota AI', icon: Crown },
      { to: '/certificates', label: 'Chứng chỉ của tôi', icon: Award },
      { to: '/orders', label: 'Đơn hàng & Thanh toán', icon: Receipt },
      { to: '/history', label: 'Tiến độ & Lịch sử', icon: BarChart3 },
      { to: '/profile', label: 'Hồ sơ cá nhân', icon: UserRound },
    ],
  },
]

function SideNav({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean
  onNavigate?: () => void
}) {
  const user = useAuthStore((s) => s.user)
  const tier = user?.planTier ?? 'FREE'
  const used = user?.aiQuotaUsed ?? 0
  const limit = user?.aiQuotaLimit ?? 10

  return (
    <div className="flex h-full flex-col justify-between">
      <nav className="space-y-5 p-3" aria-label="Điều hướng chính">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="space-y-1">
            {!collapsed && (
              <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground/75">
                {group.title}
              </p>
            )}
            {group.items.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onNavigate}
                title={collapsed ? label : undefined}
                className={({ isActive }) =>
                  cn(
                    'group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150',
                    collapsed && 'justify-center px-2',
                    isActive
                      ? 'bg-gradient-to-r from-primary-soft via-primary-soft/80 to-transparent font-semibold text-primary shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.18)]'
                      : 'text-muted-foreground hover:translate-x-0.5 hover:bg-muted/70 hover:text-foreground',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && !collapsed && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-gradient-to-b from-blue-600 to-teal-500 shadow-[0_0_10px_rgba(37,99,235,0.65)]" />
                    )}
                    <Icon
                      className={cn(
                        'size-[18px] shrink-0 transition-transform duration-150 group-hover:scale-105',
                        isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground',
                      )}
                    />
                    {!collapsed && <span className="truncate">{label}</span>}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {!collapsed && (
        <Link
          to="/pricing"
          onClick={onNavigate}
          className="bento-hero-blue btn-shimmer m-3 block p-4 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between text-xs font-extrabold text-white">
            <span className="inline-flex items-center gap-1.5">
              <Crown className="size-3.5 text-amber-300" /> Gói {tier}
            </span>
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-extrabold backdrop-blur-sm">
              {limit < 0 ? 'AI ∞' : `${used}/${limit} AI`}
            </span>
          </div>
          {limit > 0 && (
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-300 to-emerald-300 transition-all duration-500"
                style={{ width: `${Math.min(100, Math.round((used / Math.max(1, limit)) * 100))}%` }}
              />
            </div>
          )}
          <p className="mt-2 text-[11px] leading-snug text-blue-100/90">
            {tier === 'FREE'
              ? 'Nâng cấp Pro/VIP mở 8 khóa & 50+ lượt chấm AI.'
              : 'Đã mở khóa toàn bộ khóa học & chấm AI ưu tiên.'}
          </p>
        </Link>
      )}
    </div>
  )
}

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { sidebarCollapsed, toggleSidebar } = useSettingsStore()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    setMobileOpen(false)
    window.scrollTo({ top: 0 })
  }, [location.pathname])

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    navigate(`/courses?q=${encodeURIComponent(query.trim())}`)
    setSearchOpen(false)
  }

  return (
    <div className="relative min-h-full overflow-x-hidden bg-transparent">
      {/* Subtle Ambient Living Aurora + Architectural Grid across all authenticated student pages */}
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
            onClick={() => setMobileOpen(true)}
            aria-label="Mở menu"
          >
            <Menu />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="hidden text-muted-foreground lg:inline-flex"
            onClick={toggleSidebar}
            aria-label="Thu gọn/mở rộng thanh bên"
          >
            <Menu />
          </Button>
          <Logo />
          {USE_MOCK && (
            <Badge tone="lavender" className="hidden md:inline-flex">
              Chế độ Demo
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {searchOpen ? (
            <form onSubmit={submitSearch} className="flex items-center gap-1.5">
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm khóa học..."
                className="h-9 w-40 rounded-xl border bg-muted/40 px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-56"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setSearchOpen(false)}
                aria-label="Đóng tìm kiếm"
              >
                <X />
              </Button>
            </form>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full text-muted-foreground hover:text-foreground"
              onClick={() => setSearchOpen(true)}
              aria-label="Tìm kiếm khóa học"
            >
              <Search />
            </Button>
          )}

          <NotificationBell />
          <ThemeToggle />
          <UserMenu />
        </div>
      </header>

      <aside
        className={cn(
          'fixed bottom-0 left-0 top-16 z-20 hidden overflow-y-auto border-r border-border/75 bg-surface/80 backdrop-blur-2xl transition-all duration-200 lg:block',
          sidebarCollapsed ? 'w-20' : 'w-64',
        )}
      >
        <SideNav collapsed={sidebarCollapsed} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-950/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-surface shadow-xl">
            <div className="flex h-16 items-center justify-between border-b px-4">
              <Logo />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileOpen(false)}
                aria-label="Đóng menu"
              >
                <X />
              </Button>
            </div>
            <SideNav onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <main
        className={cn(
          'px-4 py-6 transition-all duration-200 lg:px-8 lg:py-8',
          sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64',
        )}
      >
        <div key={location.pathname} className="animate-page-morph mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
