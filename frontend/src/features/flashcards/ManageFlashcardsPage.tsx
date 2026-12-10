import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  BookOpen,
  Edit3,
  Layers,
  Plus,
  Trash2,
} from 'lucide-react'
import { PageTitle } from '@/components/PageHeading'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states'
import { api, errorMessage } from '@/lib/api'
import {
  useCourses,
  useCreateManageDeck,
  useDeleteManageDeck,
  useManageFlashcardDecks,
  useUpdateManageDeck,
} from '@/lib/queries'
import type {
  DeckScope,
  DifficultyLevel,
  FlashcardDeckSummary,
  SectionWithLessons,
} from '@/lib/types'
import { cn, DIFFICULTY_SHORT } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/stores/toast'

interface ManageDeckFormState {
  title: string
  description: string
  topic: string
  difficultyLevel: DifficultyLevel
  scope: 'SYSTEM' | 'COURSE'
  courseId: string
  sectionId: string
  passThreshold: number
  mandatory: boolean
  published: boolean
  ordering: number
}

const DEFAULT_FORM: ManageDeckFormState = {
  title: '',
  description: '',
  topic: 'Environment',
  difficultyLevel: 'INTERMEDIATE',
  scope: 'SYSTEM',
  courseId: '',
  sectionId: '',
  passThreshold: 80,
  mandatory: true,
  published: true,
  ordering: 1,
}

export function ManageFlashcardsPage() {
  const user = useAuthStore((s) => s.user)
  const [searchParams, setSearchParams] = useSearchParams()
  const initialCourseId = searchParams.get('courseId') ?? ''

  const [scopeFilter, setScopeFilter] = useState<'ALL' | 'SYSTEM' | 'COURSE'>(
    initialCourseId ? 'COURSE' : 'ALL',
  )
  const [courseFilter, setCourseFilter] = useState(initialCourseId)

  const coursesQuery = useCourses()
  const allCourses = coursesQuery.data ?? []
  const manageableCourses =
    user?.role === 'TEACHER'
      ? allCourses.filter((c) => c.teacherId === user.id)
      : allCourses

  const decksQuery = useManageFlashcardDecks({
    scope: scopeFilter === 'ALL' ? undefined : (scopeFilter as DeckScope),
    courseId: courseFilter || undefined,
  })

  const createDeck = useCreateManageDeck()
  const updateDeck = useUpdateManageDeck()
  const deleteDeck = useDeleteManageDeck()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<FlashcardDeckSummary | null>(null)
  const [form, setForm] = useState<ManageDeckFormState>(DEFAULT_FORM)
  const [sections, setSections] = useState<SectionWithLessons[]>([])
  const [sectionsLoading, setSectionsLoading] = useState(false)

  useEffect(() => {
    let active = true
    if (form.scope !== 'COURSE' || !form.courseId) {
      setSections([])
      return
    }
    setSectionsLoading(true)
    api
      .getCourseDetail(form.courseId)
      .then((detail) => {
        if (active) setSections(detail.sections ?? [])
      })
      .catch(() => {
        if (active) setSections([])
      })
      .finally(() => {
        if (active) setSectionsLoading(false)
      })
    return () => {
      active = false
    }
  }, [form.scope, form.courseId])

  const basePath = user?.role === 'ADMIN' ? '/admin' : '/teacher'

  const openCreate = () => {
    const defaultCourse = courseFilter || manageableCourses[0]?.id || ''
    setEditing(null)
    setForm({
      ...DEFAULT_FORM,
      scope: courseFilter ? 'COURSE' : 'SYSTEM',
      courseId: defaultCourse,
    })
    setDialogOpen(true)
  }

  const openEdit = (deck: FlashcardDeckSummary) => {
    setEditing(deck)
    setForm({
      title: deck.title,
      description: deck.description ?? '',
      topic: deck.topic,
      difficultyLevel: deck.difficultyLevel ?? 'INTERMEDIATE',
      scope: deck.scope === 'COURSE' ? 'COURSE' : 'SYSTEM',
      courseId: deck.courseId ?? manageableCourses[0]?.id ?? '',
      sectionId: deck.sectionId ?? '',
      passThreshold: deck.passThreshold,
      mandatory: deck.mandatory,
      published: deck.published,
      ordering: deck.ordering,
    })
    setDialogOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) {
      toast.error('Vui lòng nhập tên bộ thẻ')
      return
    }
    if (form.scope === 'COURSE' && !form.courseId) {
      toast.error('Vui lòng chọn khóa học để gắn bộ flashcard')
      return
    }
    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      topic: form.topic.trim() || 'IELTS Vocabulary',
      difficultyLevel: form.difficultyLevel,
      scope: form.scope,
      courseId: form.scope === 'COURSE' ? form.courseId : null,
      sectionId:
        form.scope === 'COURSE' && form.sectionId ? form.sectionId : null,
      passThreshold: form.passThreshold,
      mandatory: form.scope === 'COURSE' ? form.mandatory : false,
      published: form.published,
      ordering: form.ordering,
    }
    try {
      if (editing) {
        await updateDeck.mutateAsync({ deckId: editing.id, payload })
        toast.success('Đã cập nhật bộ flashcard')
      } else {
        await createDeck.mutateAsync(payload)
        toast.success('Đã tạo bộ flashcard mới')
      }
      setDialogOpen(false)
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const handleDelete = async (deck: FlashcardDeckSummary) => {
    if (!window.confirm(`Xóa bộ flashcard "${deck.title}"?`)) return
    try {
      await deleteDeck.mutateAsync(deck.id)
      toast.success('Đã xóa bộ flashcard')
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const handleCourseFilterChange = (nextCourseId: string) => {
    setCourseFilter(nextCourseId)
    const nextParams = new URLSearchParams(searchParams)
    if (nextCourseId) {
      nextParams.set('courseId', nextCourseId)
      setScopeFilter('COURSE')
    } else {
      nextParams.delete('courseId')
    }
    setSearchParams(nextParams, { replace: true })
  }

  const decks = decksQuery.data ?? []
  const courseNameMap = new Map(allCourses.map((c) => [c.id, c.title]))

  return (
    <div className="space-y-6">
      <PageTitle
        title="Quản lý Flashcards"
        subtitle="Tạo bộ flashcard theo chủ đề IELTS chung hoặc gắn vào tiến độ các khóa học."
        actions={
          <Button onClick={openCreate}>
            <Plus /> Tạo bộ flashcard
          </Button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-2xl border bg-surface p-1">
          {(
            [
              { value: 'ALL', label: 'Tất cả' },
              { value: 'SYSTEM', label: 'Theo chủ đề chung' },
              { value: 'COURSE', label: 'Theo khóa học' },
            ] as const
          ).map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => {
                setScopeFilter(item.value)
                if (item.value === 'SYSTEM') handleCourseFilterChange('')
              }}
              className={cn(
                'rounded-xl px-4 py-2 text-sm font-semibold transition-colors',
                scopeFilter === item.value
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <Select
          value={courseFilter}
          onChange={(e) => handleCourseFilterChange(e.target.value)}
          className="min-w-[240px]"
        >
          <option value="">Tất cả khóa học</option>
          {manageableCourses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </Select>
      </div>

      {decksQuery.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-48" />
          ))}
        </div>
      ) : decksQuery.isError ? (
        <ErrorState
          message={errorMessage(decksQuery.error)}
          onRetry={() => decksQuery.refetch()}
        />
      ) : decks.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="Chưa có bộ flashcard nào"
          description="Nhấn 'Tạo bộ flashcard' để thêm bộ từ vựng theo chủ đề hoặc cho khóa học của bạn."
          action={
            <Button onClick={openCreate}>
              <Plus /> Tạo bộ flashcard đầu tiên
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {decks.map((deck) => (
            <div
              key={deck.id}
              className="card flex flex-col justify-between gap-4 p-5"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge tone={deck.scope === 'COURSE' ? 'info' : 'lavender'}>
                    {deck.scope === 'COURSE' ? 'Khóa học' : 'Chủ đề chung'}
                  </Badge>
                  <Badge tone="muted">{deck.topic}</Badge>
                  {deck.difficultyLevel && (
                    <Badge tone="muted">
                      {DIFFICULTY_SHORT[deck.difficultyLevel]}
                    </Badge>
                  )}
                  {!deck.published && <Badge tone="warning">Bản nháp</Badge>}
                  {deck.scope === 'COURSE' && deck.mandatory && (
                    <Badge tone="success-soft">Bắt buộc</Badge>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold leading-snug">{deck.title}</h3>
                  {deck.courseId && (
                    <p className="mt-1 flex items-center gap-1 text-xs font-medium text-primary">
                      <BookOpen className="size-3.5" />
                      {courseNameMap.get(deck.courseId) ?? 'Khóa học IELTS'}
                    </p>
                  )}
                  {deck.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {deck.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-3 border-t pt-3">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{deck.cardCount} thẻ từ vựng</span>
                  <span>Ngưỡng đạt: {deck.passThreshold}%</span>
                </div>

                <div className="flex items-center gap-2">
                  <Button asChild size="sm" className="flex-1">
                    <Link to={`${basePath}/flashcards/${deck.id}`}>
                      Quản lý thẻ ({deck.cardCount})
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    aria-label="Sửa bộ thẻ"
                    onClick={() => openEdit(deck)}
                  >
                    <Edit3 />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    aria-label="Xóa bộ thẻ"
                    onClick={() => handleDelete(deck)}
                  >
                    <Trash2 className="text-danger" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogTitle>
            {editing ? 'Chỉnh sửa bộ flashcard' : 'Tạo bộ flashcard mới'}
          </DialogTitle>
          <form onSubmit={handleSave} className="mt-4 space-y-4">
            <Field label="Tên bộ flashcard" htmlFor="m-deck-title">
              <Input
                id="m-deck-title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="VD: Environment & Climate Change"
                required
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Phạm vi sử dụng" htmlFor="m-deck-scope">
                <Select
                  id="m-deck-scope"
                  value={form.scope}
                  disabled={Boolean(editing)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      scope: e.target.value as 'SYSTEM' | 'COURSE',
                    })
                  }
                  className="w-full"
                >
                  <option value="SYSTEM">Chủ đề IELTS chung (SYSTEM)</option>
                  <option value="COURSE">Gắn vào Khóa học (COURSE)</option>
                </Select>
              </Field>
              <Field label="Chủ đề (Topic)" htmlFor="m-deck-topic">
                <Input
                  id="m-deck-topic"
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                  placeholder="Environment, Education, Technology..."
                />
              </Field>
            </div>

            {form.scope === 'COURSE' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Khóa học" htmlFor="m-deck-course">
                  <Select
                    id="m-deck-course"
                    value={form.courseId}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        courseId: e.target.value,
                        sectionId: '',
                      })
                    }
                    className="w-full"
                  >
                    <option value="">-- Chọn khóa học --</option>
                    {manageableCourses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Giai đoạn (Section)" htmlFor="m-deck-section">
                  <Select
                    id="m-deck-section"
                    value={form.sectionId}
                    disabled={!form.courseId || sectionsLoading}
                    onChange={(e) =>
                      setForm({ ...form, sectionId: e.target.value })
                    }
                    className="w-full"
                  >
                    <option value="">Toàn khóa học (tùy chọn)</option>
                    {sections.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Trình độ" htmlFor="m-deck-diff">
                <Select
                  id="m-deck-diff"
                  value={form.difficultyLevel}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      difficultyLevel: e.target.value as DifficultyLevel,
                    })
                  }
                  className="w-full"
                >
                  <option value="BEGINNER">Cơ bản</option>
                  <option value="INTERMEDIATE">Trung cấp</option>
                  <option value="ADVANCED">Nâng cao</option>
                </Select>
              </Field>
              <Field label="Ngưỡng đạt (%)" htmlFor="m-deck-pass">
                <Input
                  id="m-deck-pass"
                  type="number"
                  min={40}
                  max={100}
                  value={form.passThreshold}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      passThreshold: Number(e.target.value) || 80,
                    })
                  }
                />
              </Field>
              <Field label="Thứ tự hiển thị" htmlFor="m-deck-order">
                <Input
                  id="m-deck-order"
                  type="number"
                  min={0}
                  value={form.ordering}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      ordering: Number(e.target.value) || 0,
                    })
                  }
                />
              </Field>
            </div>

            <Field label="Mô tả" htmlFor="m-deck-desc">
              <Textarea
                id="m-deck-desc"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Mô tả nội dung bộ từ vựng..."
              />
            </Field>

            <div className="flex flex-wrap items-center gap-6">
              <label className="inline-flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) =>
                    setForm({ ...form, published: e.target.checked })
                  }
                  className="size-4 rounded border"
                />
                Xuất bản cho học viên
              </label>

              {form.scope === 'COURSE' && (
                <label className="inline-flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={form.mandatory}
                    onChange={(e) =>
                      setForm({ ...form, mandatory: e.target.checked })
                    }
                    className="size-4 rounded border"
                  />
                  Tính vào tiến độ khóa học (Bắt buộc)
                </label>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                loading={createDeck.isPending || updateDeck.isPending}
              >
                {editing ? 'Lưu cập nhật' : 'Tạo bộ thẻ'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
