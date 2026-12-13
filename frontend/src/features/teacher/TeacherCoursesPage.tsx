import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Plus, Search, Trash2 } from 'lucide-react'
import { PageTitle } from '@/components/PageHeading'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states'
import { errorMessage } from '@/lib/api'
import { useCourses, useDeleteCourse } from '@/lib/queries'
import { DIFFICULTY_SHORT } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/stores/toast'
import { CourseFormDialog } from './CourseFormDialog'

export function TeacherCoursesPage() {
  const [keyword, setKeyword] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const user = useAuthStore((s) => s.user)
  const courses = useCourses({ keyword: keyword.trim() || undefined })
  const del = useDeleteCourse()

  const list = (courses.data ?? []).filter(
    (c) => user?.role === 'ADMIN' || !user?.id || c.teacherId === user.id,
  )

  return (
    <div className="space-y-6">
      <PageTitle
        title="Quản lý khóa học"
        subtitle="Tạo khóa học mới và thiết kế cấu trúc giai đoạn, bài học, bài tập."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus /> Tạo khóa học mới
          </Button>
        }
      />

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Tìm khóa học..."
          className="pl-9"
        />
      </div>

      {courses.isLoading ? (
        <Skeleton className="h-56" />
      ) : courses.error ? (
        <ErrorState message={errorMessage(courses.error)} onRetry={() => courses.refetch()} />
      ) : !list.length ? (
        <EmptyState
          title="Chưa có khóa học nào"
          action={
            <Button onClick={() => setCreateOpen(true)}>
              <Plus /> Tạo khóa học đầu tiên
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((c) => (
            <div key={c.id} className="card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <BookOpen className="size-5" />
                  </div>
                  <Badge tone="lavender">{DIFFICULTY_SHORT[c.difficultyLevel]}</Badge>
                </div>
                <h2 className="mt-3 text-lg font-bold">{c.title}</h2>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{c.description}</p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t pt-4">
                <Button variant="lavender" size="sm" asChild>
                  <Link to={`/teacher/courses/${c.id}`}>Biên tập giáo trình</Link>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-danger hover:bg-danger-soft"
                  aria-label="Xóa khóa học"
                  onClick={() => {
                    if (!window.confirm(`Bạn có chắc muốn xóa khóa học "${c.title}"?`)) return
                    del.mutate(c.id, {
                      onSuccess: () => toast.info('Đã xóa khóa học'),
                      onError: (err) => toast.error('Không xóa được', errorMessage(err)),
                    })
                  }}
                >
                  <Trash2 />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <CourseFormDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  )
}
