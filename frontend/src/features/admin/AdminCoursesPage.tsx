import { useState } from 'react'
import { Eye, Search, Trash2 } from 'lucide-react'
import { PageTitle } from '@/components/PageHeading'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states'
import { errorMessage } from '@/lib/api'
import { useCourseDetail, useCourses, useDeleteCourse } from '@/lib/queries'
import type { DifficultyLevel } from '@/lib/types'
import { DIFFICULTY_LABEL, DIFFICULTY_SHORT, formatDateSlash } from '@/lib/utils'
import { toast } from '@/stores/toast'

function PreviewDialog({
  courseId,
  onClose,
}: {
  courseId: string | null
  onClose: () => void
}) {
  const { data, isLoading } = useCourseDetail(courseId ?? undefined)
  return (
    <Dialog open={Boolean(courseId)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogTitle className="text-lg font-bold">Xem trước nội dung khóa học</DialogTitle>
        {isLoading || !data ? (
          <Skeleton className="mt-4 h-40" />
        ) : (
          <div className="mt-4 space-y-4 text-sm">
            <div>
              <Badge tone="lavender">{DIFFICULTY_LABEL[data.difficultyLevel]}</Badge>
              <h2 className="mt-2 text-xl font-bold">{data.title}</h2>
              <p className="mt-1 text-muted-foreground">{data.description}</p>
            </div>
            <div className="space-y-2">
              {data.sections.map((s) => (
                <div key={s.id} className="rounded-xl border p-3">
                  <p className="font-bold">
                    Giai đoạn {s.ordering}: {s.title}
                  </p>
                  <p className="text-xs text-muted-foreground">{s.lessons.length} bài học</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export function AdminCoursesPage() {
  const [keyword, setKeyword] = useState('')
  const [level, setLevel] = useState<DifficultyLevel | ''>('')
  const [previewId, setPreviewId] = useState<string | null>(null)

  const courses = useCourses({
    difficultyLevel: level || undefined,
    keyword: keyword.trim() || undefined,
  })
  const del = useDeleteCourse()
  const list = courses.data ?? []

  return (
    <div className="space-y-6">
      <PageTitle
        title="Quản lý Toàn bộ Khóa học"
        subtitle="Kiểm tra nội dung các khóa học đang hoạt động trên hệ thống."
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative max-w-xs flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm khóa học..."
            className="pl-9"
          />
        </div>
        <Select
          value={level}
          onChange={(e) => setLevel(e.target.value as DifficultyLevel | '')}
          aria-label="Lọc trình độ"
        >
          <option value="">Tất cả trình độ</option>
          {(['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as DifficultyLevel[]).map((l) => (
            <option key={l} value={l}>
              {DIFFICULTY_LABEL[l]}
            </option>
          ))}
        </Select>
      </div>

      {courses.isLoading ? (
        <Skeleton className="h-56" />
      ) : courses.error ? (
        <ErrorState message={errorMessage(courses.error)} onRetry={() => courses.refetch()} />
      ) : !list.length ? (
        <EmptyState title="Không có khóa học nào phù hợp" />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Khóa học</th>
                  <th className="px-4 py-3.5 font-semibold">Trình độ</th>
                  <th className="px-4 py-3.5 font-semibold">Thời lượng</th>
                  <th className="px-4 py-3.5 font-semibold">Ngày tạo</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {list.map((c) => (
                  <tr key={c.id} className="hover:bg-muted/25">
                    <td className="px-5 py-3.5">
                      <p className="font-bold">{c.title}</p>
                      <p className="text-xs text-muted-foreground">
                        GV: {c.teacherName ?? 'TS. Trần Thị Lan'}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone="lavender">{DIFFICULTY_SHORT[c.difficultyLevel]}</Badge>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {c.estimatedDuration} giờ ·{' '}
                      {c.passThreshold <= 9
                        ? `Band ${c.passThreshold.toFixed(1)}`
                        : `Đạt ${Math.round(c.passThreshold)}%`}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {formatDateSlash(c.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex gap-1.5">
                        <Button
                          variant="lavender"
                          size="sm"
                          onClick={() => setPreviewId(c.id)}
                        >
                          <Eye /> Xem
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-danger"
                          aria-label="Xóa khóa học"
                          onClick={() => {
                            if (!window.confirm(`Bạn có chắc muốn xóa khóa học "${c.title}"?`)) return
                            del.mutate(c.id, {
                              onSuccess: () => toast.info('Đã xóa khóa học'),
                              onError: (err) => toast.error('Không xóa được khóa học', errorMessage(err)),
                            })
                          }}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <PreviewDialog courseId={previewId} onClose={() => setPreviewId(null)} />
    </div>
  )
}
