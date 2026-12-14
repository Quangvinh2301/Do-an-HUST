import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  ClipboardList,
  Compass,
  Headphones,
  Layers,
  Menu,
  Search,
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

const NAV_GROUPS = [
  {
    title: 'Học tập',
    items: [
      { to: '/', label: 'Bảng điều khiển', icon: ClipboardList, end: true },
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
    title: 'Cá nhân',
    items: [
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
                      ? 'bg-primary-soft font-semibold text-primary shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.14)]'
                      : 'text-muted-foreground hover:bg-muted/75 hover:text-foreground',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && !collapsed && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-primary" />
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
        <div className="m-3 rounded-2xl border border-border/70 bg-muted/45 p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-success" />
            </span>
            IELTS HUST AI Engine
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
            Camera Focus Offline · Chấm AI 5 Tab · Whisper ASR
          </p>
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
    window.scrollTo({ top: 0 })
  }, [location.pathname])

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    navigate(`/courses?q=${encodeURIComponent(query.trim())}`)
    setSearchOpen(false)
  }

  return (
    <div className="min-h-full overflow-x-hidden bg-transparent">
      {/* Frosted glass topbar */}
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
          <UserMenu />
        </div>
      </header>

      {/* Desktop sidebar */}
      <aside
        className={cn(
          'fixed bottom-0 left-0 top-16 z-20 hidden overflow-y-auto border-r bg-surface transition-all duration-200 lg:block',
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
