import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Compass, Search } from 'lucide-react'
import { PageTitle } from '@/components/PageHeading'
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
      <PageTitle
        title="Khóa học IELTS"
        subtitle={`${coursesQuery.data?.length ?? 0} khóa học từ Nền tảng 0–4.5 đến Luyện đề 8.0+, tích hợp chấm AI 5 tab.`}
        actions={
          <Button variant="lavender" size="sm" asChild>
            <Link to="/placement-test">
              <Compass className="size-4" /> Test đầu vào 12p
            </Link>
          </Button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border bg-surface p-1">
          {[
            { key: 'all', label: 'Tất cả' },
            { key: 'mine', label: 'Đang học' },
            { key: 'completed', label: 'Đã hoàn thành' },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key as 'all' | 'mine' | 'completed')}
              className={cn(
                'rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors',
                tab === item.key
                  ? 'bg-primary text-white'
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
