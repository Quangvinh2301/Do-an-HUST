import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Compass, GraduationCap, Search, Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
      {/* Vibrant Catalog Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-primary to-violet-600 p-6 text-white shadow-xl shadow-primary/20 lg:p-8">
        <div className="animate-float pointer-events-none absolute -right-12 -top-12 size-56 rounded-full bg-sky-400/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 size-52 rounded-full bg-fuchsia-400/20 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-md">
                <Sparkles className="size-3.5" /> Lộ trình IELTS chuẩn 0 → 8.5+
              </span>
              <Badge tone="neutral" className="border border-white/20 bg-black/20 text-white">
                <GraduationCap className="size-3.5" /> {coursesQuery.data?.length ?? 0} khóa học
              </Badge>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Khóa học IELTS tích hợp Phòng luyện AI
            </h1>
            <p className="text-sm leading-relaxed text-white/85">
              Chọn khóa học theo mục tiêu Band của bạn — mỗi khóa đều kết hợp video bài giảng,
              flashcard từ vựng, đề luyện 4 kỹ năng và AI chấm Writing/Speaking 5 tab chi tiết.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2.5">
            <Button
              variant="outline"
              asChild
              className="border-white/30 bg-white text-primary shadow-md hover:bg-white/95 hover:text-primary"
            >
              <Link to="/placement-test">
                <Compass className="size-4" /> Test đầu vào 12p gợi ý khóa
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <div className="card flex flex-wrap items-center justify-between gap-3 p-3.5">
        <div className="inline-flex rounded-xl border bg-muted/40 p-1">
          {[
            { key: 'all', label: 'Tất cả khóa học' },
            { key: 'mine', label: 'Khóa đang học' },
            { key: 'completed', label: 'Đã hoàn thành' },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key as 'all' | 'mine' | 'completed')}
              className={cn(
                'rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-all',
                tab === item.key
                  ? 'bg-gradient-to-r from-indigo-600 to-primary text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value)
                setPage(1)
              }}
              placeholder="Tìm tên khóa học..."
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
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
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
            {paged.map((c) => (
              <CourseCard key={c.id} course={c} enrolled={enrolledMap.get(c.id)} />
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
