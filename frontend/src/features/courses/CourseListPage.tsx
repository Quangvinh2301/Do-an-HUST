import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Compass, GraduationCap, Search, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Reveal } from '@/components/ui/MotionReveal'
import { NeuralAuroraCanvas } from '@/components/ui/NeuralAuroraCanvas'
import { Pagination } from '@/components/ui/pagination'
import { Select } from '@/components/ui/select'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states'
import { errorMessage } from '@/lib/api'
import { useCourses, useMyCourses } from '@/lib/queries'
import type { DifficultyLevel } from '@/lib/types'
import { cn, DIFFICULTY_LABEL } from '@/lib/utils'
import { CourseCard } from './CourseCard'

const PAGE_SIZE = 9

export function CourseListPage() {
  const [params, setParams] = useSearchParams()
  const tab =
    params.get('tab') === 'mine'
      ? 'mine'
      : params.get('tab') === 'completed'
        ? 'completed'
        : 'all'
  const [keyword, setKeyword] = useState(params.get('q') ?? '')
  const [level, setLevel] = useState<DifficultyLevel | ''>('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    setKeyword(params.get('q') ?? '')
    setPage(1)
  }, [params])

  const coursesQuery = useCourses({
    difficultyLevel: level || undefined,
    keyword: keyword.trim() || undefined,
  })
  const myCoursesQuery = useMyCourses()

  const enrolledMap = new Map((myCoursesQuery.data ?? []).map((m) => [m.courseId, m]))
  const enrolledCount = enrolledMap.size

  const filtered = (coursesQuery.data ?? []).filter((c) => {
    const enrolled = enrolledMap.get(c.id)
    if (tab === 'mine') return Boolean(enrolled)
    if (tab === 'completed') return Boolean(enrolled?.passed)
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const setTab = (next: 'all' | 'mine' | 'completed') => {
    const nextParams = new URLSearchParams(params)
    if (next === 'all') nextParams.delete('tab')
    else nextParams.set('tab', next)
    setParams(nextParams)
    setPage(1)
  }

  return (
    <div className="space-y-6">
      {/* Flagship Neural Aurora Courses Hero */}
      <section className="bento-hero-blue animate-fade-up p-6 sm:p-7">
        <NeuralAuroraCanvas variant="dark" density={16} className="opacity-80" />
        <div className="animate-aurora-a pointer-events-none absolute -right-12 -top-12 size-56 rounded-full bg-sky-300/25 blur-3xl" />
        <div className="animate-aurora-b pointer-events-none absolute -bottom-16 left-1/3 size-52 rounded-full bg-emerald-300/20 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-0.5 text-[11px] font-bold text-white backdrop-blur-md">
                <Sparkles className="size-3 text-amber-300" />
                {coursesQuery.data?.length ?? 0} lộ trình IELTS AI
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200 backdrop-blur-md">
                <GraduationCap className="size-3" />
                Đang theo học {enrolledCount} khóa
              </span>
            </div>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Thư viện Khóa học IELTS
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-blue-100/90">
              Từ Nền tảng 0–4.5 đến Luyện đề 8.0+, tích hợp bài giảng tương tác, phòng thi chuẩn máy tính và chấm AI 5 tab.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <Button
              size="sm"
              className="bg-white bg-none text-blue-700 shadow-lg hover:bg-blue-50"
              asChild
            >
              <Link to="/placement-test">
                <Compass className="size-4" /> Test đầu vào 12p
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-border/80 bg-surface/85 p-1 shadow-xs backdrop-blur-md">
          {[
            { key: 'all', label: 'Tất cả' },
            { key: 'mine', label: `Đang học (${enrolledCount})` },
            { key: 'completed', label: 'Đã hoàn thành' },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key as 'all' | 'mine' | 'completed')}
              className={cn(
                'rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-all duration-200',
                tab === item.key
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value)
                setPage(1)
              }}
              placeholder="Tìm khóa học..."
              className="pl-9"
            />
          </div>
          <Select
            value={level}
            onChange={(e) => {
              setLevel(e.target.value as DifficultyLevel | '')
              setPage(1)
            }}
            aria-label="Lọc theo trình độ"
          >
            <option value="">Mọi trình độ</option>
            {(['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as DifficultyLevel[]).map((l) => (
              <option key={l} value={l}>
                {DIFFICULTY_LABEL[l]}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {coursesQuery.isLoading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      ) : coursesQuery.error ? (
        <ErrorState
          message={errorMessage(coursesQuery.error)}
          onRetry={() => coursesQuery.refetch()}
        />
      ) : !paged.length ? (
        <EmptyState
          title="Không tìm thấy khóa học phù hợp"
          description="Hãy thử thay đổi bộ lọc hoặc từ khóa tìm kiếm."
        />
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {paged.map((c, idx) => (
              <Reveal key={c.id} delay={idx * 45} className="h-full">
                <CourseCard course={c} enrolled={enrolledMap.get(c.id)} />
              </Reveal>
            ))}
          </div>
          <Pagination
            page={safePage}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  )
}
