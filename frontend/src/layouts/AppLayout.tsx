import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  Bell,
  BookOpen,
  ClipboardList,
  Compass,
  Headphones,
  Layers,
  Menu,
  Search,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react'
import { Logo } from '@/components/Logo'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/menu'
import { USE_MOCK } from '@/lib/api'
import { formatBand } from '@/lib/band'
import { useMyCourses, useMySubmissions } from '@/lib/queries'
import { cn, SKILL_LABEL } from '@/lib/utils'
import { useSettingsStore } from '@/stores/settings'
import { ThemeToggle, UserMenu } from './UserMenu'

const NAV = [
  { to: '/', label: 'Bảng điều khiển', icon: ClipboardList, end: true },
  { to: '/placement-test', label: 'Test đầu vào 12p', icon: Compass },
  { to: '/courses', label: 'Khóa học IELTS', icon: BookOpen },
  { to: '/practice-lab', label: 'Dictation & Shadowing', icon: Headphones },
  { to: '/flashcards', label: 'Flashcards', icon: Layers },
  { to: '/history', label: 'Tiến độ & Lịch sử', icon: BarChart3 },
  { to: '/profile', label: 'Hồ sơ cá nhân', icon: UserRound },
]

function SideNav({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean
  onNavigate?: () => void
}) {
  return (
    <div className="flex h-full flex-col justify-between p-3">
      <nav className="space-y-1.5" aria-label="Điều hướng chính">
        {NAV.map(({ to, label, icon: Icon, end }) => (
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
                  ? 'border border-primary/25 bg-gradient-to-r from-primary/15 via-primary/10 to-violet-500/5 font-bold text-primary shadow-sm'
                  : 'text-muted-foreground hover:bg-muted/80 hover:text-foreground',
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && !collapsed && (
                  <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-primary" />
                )}
                <Icon
                  className={cn(
                    'size-5 shrink-0 transition-transform duration-150 group-hover:scale-105',
                    isActive && 'text-primary',
                  )}
                />
                {!collapsed && <span className="truncate">{label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {!collapsed && (
        <div className="mt-4 overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-primary to-violet-600 p-4 text-white shadow-lg shadow-primary/20">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold backdrop-blur">
            <Sparkles className="size-3" /> IELTS AI Lab
          </div>
          <p className="mt-2 text-sm font-bold leading-snug">
            Chưa biết bắt đầu từ khóa nào?
          </p>
          <p className="mt-1 text-xs text-white/80">
            Làm bài test 12 phút để đo Band & nhận lộ trình cá nhân hóa.
          </p>
          <NavLink
            to="/placement-test"
            onClick={onNavigate}
            className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-primary shadow-sm transition-transform hover:scale-[1.02]"
          >
            Làm Test đầu vào ngay
          </NavLink>
        </div>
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
  const mySubmissions = useMySubmissions()
  const myCourses = useMyCourses()

  const recentSubs = (mySubmissions.data ?? []).slice(0, 2)
  const inProgressCourse = (myCourses.data ?? []).find((c) => c.progressPercentage < 100)
  const hasNotifications = recentSubs.length > 0 || Boolean(inProgressCourse)

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    navigate(`/courses?q=${encodeURIComponent(query.trim())}`)
    setSearchOpen(false)
  }

  return (
    <div className="min-h-full bg-transparent">
      {/* Frosted glass topbar */}
      <header className="glass-bar sticky top-0 z-30 flex h-16 items-center justify-between px-4 shadow-[0_4px_24px_-8px_rgba(15,23,42,0.12)] lg:px-6">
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

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative rounded-full text-muted-foreground hover:text-foreground"
                aria-label="Thông báo"
              >
                <Bell />
                {hasNotifications && (
                  <span className="absolute right-2 top-2 size-2 rounded-full bg-primary" />
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-4">
              <p className="text-sm font-bold">Thông báo học tập</p>
              {!hasNotifications ? (
                <p className="mt-3 text-xs text-muted-foreground">
                  Chưa có thông báo mới. Hãy bắt đầu một khóa học hoặc bài luyện tập IELTS!
                </p>
              ) : (
                <ul className="mt-3 space-y-2.5 text-xs text-muted-foreground">
                  {recentSubs.map((sub) => (
                    <li
                      key={sub.id}
                      onClick={() => navigate(`/submissions/${sub.id}`)}
                      className="cursor-pointer rounded-xl bg-muted/60 p-2.5 transition-colors hover:bg-muted"
                    >
                      Bài <b className="text-foreground">{sub.exerciseTitle}</b> (
                      {SKILL_LABEL[sub.skillType]}) đã có kết quả:{' '}
                      <b className="text-primary">
                        {sub.aiScore != null
                          ? `Band ${formatBand(sub.aiScore)}`
                          : `${sub.score ?? 0}/${sub.maxScore ?? '?'}`}
                      </b>
                      .
                    </li>
                  ))}
                  {inProgressCourse && (
                    <li
                      onClick={() => navigate(`/courses/${inProgressCourse.courseId}`)}
                      className="cursor-pointer rounded-xl bg-muted/60 p-2.5 transition-colors hover:bg-muted"
                    >
                      Khóa <b className="text-foreground">{inProgressCourse.title}</b> đạt{' '}
                      <b className="text-primary">{Math.round(inProgressCourse.progressPercentage)}%</b>{' '}
                      ({inProgressCourse.completedLessons}/{inProgressCourse.totalLessons} bài học).
                    </li>
                  )}
                </ul>
              )}
            </PopoverContent>
          </Popover>

          <ThemeToggle />
          <div className="ml-1 border-l pl-2">
            <UserMenu />
          </div>
        </div>
      </header>

      {/* Desktop sidebar */}
      <aside
        className={cn(
          'fixed bottom-0 left-0 top-16 hidden overflow-y-auto border-r bg-surface/85 backdrop-blur-xl transition-all duration-200 lg:block',
          sidebarCollapsed ? 'w-20' : 'w-64',
        )}
      >
        <SideNav collapsed={sidebarCollapsed} />
      </aside>

      {/* Mobile drawer */}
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

      {/* Main canvas */}
      <main
        className={cn(
          'px-4 py-6 transition-all duration-200 lg:px-8 lg:py-8',
          sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64',
        )}
      >
        <div key={location.pathname} className="animate-fade-up mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
