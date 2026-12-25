import { Link, NavLink, Outlet, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ChevronDown,
  GraduationCap,
  Info,
  Layers,
  LayoutDashboard,
  ListChecks,
  ListTree,
} from 'lucide-react'
import { LogoMark } from '@/components/Logo'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/menu'
import { ErrorState, PageLoader } from '@/components/ui/states'
import { errorMessage } from '@/lib/api'
import { useCourseDetail } from '@/lib/queries'
import type { SectionWithLessons } from '@/lib/types'
import { cn } from '@/lib/utils'
import { type CourseContext, useCourseContext } from './courseContext'
import { ThemeToggle, UserMenu } from './UserMenu'

const GROUPS = [
  {
    title: null,
    items: [
      { to: 'overview', label: 'Tổng quan', icon: LayoutDashboard },
      { to: 'syllabus', label: 'Bài học', hint: 'Chương trình & bài giảng', icon: ListTree },
    ],
  },
  {
    title: 'Luyện tập & Kiểm tra',
    items: [
      { to: 'flashcards', label: 'Flashcards khóa học', icon: Layers },
      { to: 'exercises', label: 'Bài luyện tập', icon: ListChecks },
      { to: 'final-test', label: 'Thi cuối khóa', hint: 'Final Exam', icon: GraduationCap },
    ],
  },
  {
    title: 'Thông tin',
    items: [{ to: 'info', label: 'Thông tin khóa học', icon: Info }],
  },
]

const stageLabel = (s: SectionWithLessons) => `Giai đoạn ${s.ordering}`

export function CourseLayout() {
  const { courseId, sectionId } = useParams()
  const navigate = useNavigate()
  const { data: course, isLoading, error, refetch } = useCourseDetail(courseId)

  if (isLoading) return <PageLoader />
  if (error || !course) {
    return (
      <div className="p-6">
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      </div>
    )
  }

  const section = course.sections.find((s) => s.id === sectionId) ?? course.sections[0]

  if (!section) {
    return (
      <div className="p-6">
        <ErrorState
          message="Khóa học này chưa có giai đoạn học nào."
          onRetry={() => navigate(`/courses/${course.id}`)}
        />
      </div>
    )
  }

  return (
    <div className="relative min-h-full bg-transparent">
      <div className="arch-grid pointer-events-none fixed inset-0 -z-10 opacity-65" />
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="animate-aurora-a absolute -left-32 top-16 size-[26rem] rounded-full bg-blue-500/[0.08] blur-[110px] dark:bg-blue-500/[0.14]" />
        <div className="animate-aurora-b absolute -right-24 bottom-10 size-[28rem] rounded-full bg-teal-400/[0.08] blur-[110px] dark:bg-teal-400/[0.14]" />
      </div>

      <header className="glass-bar sticky top-0 z-30 flex h-16 items-center gap-3 px-4 lg:px-6">
        <Button variant="outline" size="icon" asChild aria-label="Quay lại khóa học">
          <Link to={`/courses/${course.id}`}>
            <ArrowLeft />
          </Link>
        </Button>
        <Link to="/" className="hidden sm:block" aria-label="Trang chủ">
          <LogoMark />
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="lavender" size="sm">
              {stageLabel(section)} <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {course.sections.map((s) => (
              <DropdownMenuItem
                key={s.id}
                onSelect={() => navigate(`/learn/${course.id}/${s.id}/overview`)}
                className={cn(s.id === section.id && 'font-bold text-primary')}
              >
                {stageLabel(s)} · {s.title}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{course.title}</p>
          <p className="truncate text-xs text-muted-foreground">
            {stageLabel(section)} — {section.title}
          </p>
        </div>
        <ThemeToggle />
        <UserMenu />
      </header>

      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        <aside className="border-b border-border/75 bg-surface/80 backdrop-blur-2xl lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:w-72 lg:shrink-0 lg:overflow-y-auto lg:border-b-0 lg:border-r">
          <nav className="flex gap-1 overflow-x-auto p-3 lg:block lg:space-y-1 lg:p-4">
            {GROUPS.map((group) => (
              <div key={group.title ?? 'main'} className="flex gap-1 lg:block lg:space-y-1">
                {group.title && (
                  <p className="hidden px-3 pb-1 pt-5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground/80 lg:block">
                    {group.title}
                  </p>
                )}
                {group.items.map(({ to, label, icon: Icon, ...rest }) => (
                  <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) =>
                      cn(
                        'group relative flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all duration-150',
                        isActive
                          ? 'bg-gradient-to-r from-primary-soft via-primary-soft/80 to-transparent font-semibold text-primary shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.18)]'
                          : 'text-muted-foreground hover:translate-x-0.5 hover:bg-muted/70 hover:text-foreground',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span className="absolute bottom-2 left-0 top-2 hidden w-1 rounded-r-full bg-gradient-to-b from-blue-600 to-teal-500 shadow-[0_0_10px_rgba(37,99,235,0.65)] lg:block" />
                        )}
                        <Icon className="size-5 shrink-0 transition-transform duration-150 group-hover:scale-105" />
                        <span>
                          <span className="block">{label}</span>
                          {'hint' in rest && (
                            <span className="hidden text-xs font-normal text-muted-foreground lg:block">
                              {rest.hint}
                            </span>
                          )}
                        </span>
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 lg:px-10 lg:py-8">
          <div className="animate-page-morph mx-auto max-w-4xl">
            <Outlet context={{ course, section } satisfies CourseContext} />
          </div>
        </main>
      </div>
    </div>
  )
}

export function CoursePageHeader({
  title,
  children,
}: {
  title: string
  children?: React.ReactNode
}) {
  const { course, section } = useCourseContext()
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">
          {stageLabel(section)} · {section.title} · {course.title}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight lg:text-3xl">{title}</h1>
      </div>
      {children}
    </div>
  )
}
