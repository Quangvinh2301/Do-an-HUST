import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  FilePlus2,
  FileText,
  Pencil,
  PlayCircle,
  Plus,
  Trash2,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Field, Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { EmptyState, ErrorState, PageLoader } from '@/components/ui/states'
import { errorMessage } from '@/lib/api'
import {
  useCourseDetail,
  useDeleteExercise,
  useDeleteLesson,
  useExercises,
  useUpdateCourse,
} from '@/lib/queries'
import type { DifficultyLevel } from '@/lib/types'
import {
  DIFFICULTY_LABEL,
  EXERCISE_TYPE_LABEL,
  LESSON_TYPE_LABEL,
  SKILL_LABEL,
} from '@/lib/utils'
import { toast } from '@/stores/toast'
import { LessonFormDialog } from './LessonFormDialog'
import { SectionFormDialog } from './SectionFormDialog'

export function TeacherCourseDetailPage() {
  const { courseId } = useParams()
  const { data: course, isLoading, error, refetch } = useCourseDetail(courseId)
  const exercises = useExercises({ courseId })
  const delLesson = useDeleteLesson(courseId ?? '')
  const updateCourse = useUpdateCourse()
  const delExercise = useDeleteExercise()

  const [secOpen, setSecOpen] = useState(false)
  const [lessonTargetSection, setLessonTargetSection] = useState<string | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [editTitle, setEditTitle] = useState('')
  const [editDesc, setEditDesc] = useState('')
  const [editDiff, setEditDiff] = useState<DifficultyLevel>('INTERMEDIATE')
  const [editDuration, setEditDuration] = useState(20)
  const [editPass, setEditPass] = useState(6.0)

  useEffect(() => {
    if (course && editOpen) {
      setEditTitle(course.title)
      setEditDesc(course.description)
      setEditDiff(course.difficultyLevel)
      setEditDuration(course.estimatedDuration || 20)
      setEditPass(course.passThreshold || 6.0)
    }
  }, [course, editOpen])

  if (isLoading) return <PageLoader />
  if (error || !course) {
    return <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
  }

  const exList = exercises.data ?? []

  const handleSaveCourse = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editTitle.trim()) return
    updateCourse.mutate(
      {
        courseId: course.id,
        payload: {
          title: editTitle.trim(),
          description: editDesc.trim(),
          difficultyLevel: editDiff,
          estimatedDuration: Number(editDuration),
          passThreshold: Number(editPass),
        },
      },
      {
        onSuccess: () => {
          toast.success('Đã cập nhật thông tin khóa học')
          setEditOpen(false)
        },
        onError: (err) => toast.error('Không thể cập nhật khóa học', errorMessage(err)),
      },
    )
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link to="/teacher/courses">
          <ArrowLeft /> Danh sách khóa học
        </Link>
      </Button>

      <div className="card flex flex-wrap items-start justify-between gap-4 p-6">
        <div>
          <Badge tone="lavender">Biên tập khóa học</Badge>
          <h1 className="mt-2 text-2xl font-bold">{course.title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{course.description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setEditOpen(true)}>
            <Pencil className="size-4" /> Sửa khóa học
          </Button>
          <Button variant="lavender" onClick={() => setSecOpen(true)}>
            <Plus /> Thêm giai đoạn
          </Button>
          <Button asChild variant="outline">
            <Link to={`/teacher/flashcards?courseId=${course.id}`}>
              Flashcards khóa học
            </Link>
          </Button>
          <Button asChild>
            <Link to={`/teacher/exercises/new?courseId=${course.id}`}>
              <FilePlus2 /> Tạo bài tập
            </Link>
          </Button>
        </div>
      </div>

      {course.sections.length === 0 ? (
        <EmptyState
          title="Chưa có giai đoạn nào"
          description="Bắt đầu bằng việc thêm Giai đoạn 1 cho khóa học này."
          action={
            <Button onClick={() => setSecOpen(true)}>
              <Plus /> Thêm giai đoạn đầu tiên
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {course.sections
            .slice()
            .sort((a, b) => a.ordering - b.ordering)
            .map((sec) => (
              <section key={sec.id} className="card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/30 px-5 py-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge tone="primary">Giai đoạn {sec.ordering}</Badge>
                      {sec.skillType && <Badge tone="lavender">{SKILL_LABEL[sec.skillType]}</Badge>}
                    </div>
                    <h2 className="mt-1 text-base font-bold">{sec.title}</h2>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setLessonTargetSection(sec.id)}
                  >
                    <Plus /> Thêm bài học
                  </Button>
                </div>

                {sec.lessons.length === 0 ? (
                  <p className="px-5 py-4 text-sm text-muted-foreground">
                    Giai đoạn này chưa có bài học nào.
                  </p>
                ) : (
                  <ul className="divide-y">
                    {sec.lessons
                      .slice()
                      .sort((a, b) => a.ordering - b.ordering)
                      .map((les) => {
                        const attachedEx = exList.filter((e) => e.lessonId === les.id)
                        return (
                          <li
                            key={les.id}
                            className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              {les.lessonType === 'VIDEO' ? (
                                <PlayCircle className="size-5 text-primary" />
                              ) : (
                                <FileText className="size-5 text-info" />
                              )}
                              <div>
                                <p className="text-sm font-semibold">{les.title}</p>
                                <p className="text-xs text-muted-foreground">
                                  {LESSON_TYPE_LABEL[les.lessonType]} · {attachedEx.length} bài tập
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button variant="lavender" size="sm" asChild>
                                <Link
                                  to={`/teacher/exercises/new?courseId=${course.id}&lessonId=${les.id}`}
                                >
                                  <FilePlus2 /> Gắn bài tập
                                </Link>
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-danger"
                                aria-label="Xóa bài học"
                                onClick={() => {
                                  if (!window.confirm(`Bạn có chắc muốn xóa bài học "${les.title}"?`)) return
                                  delLesson.mutate(les.id, {
                                    onSuccess: () => toast.info('Đã xóa bài học'),
                                    onError: (err) => toast.error('Không xóa được bài học', errorMessage(err)),
                                  })
                                }}
                              >
                                <Trash2 />
                              </Button>
                            </div>
                          </li>
                        )
                      })}
                  </ul>
                )}
              </section>
            ))}
        </div>
      )}

      <SectionFormDialog
        courseId={course.id}
        nextOrdering={course.sections.length + 1}
        open={secOpen}
        onOpenChange={setSecOpen}
      />

      {exList.length > 0 && (
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b bg-muted/30 px-5 py-4">
            <h2 className="text-base font-bold">Bài tập & Đề thi trong khóa ({exList.length})</h2>
            <Button size="sm" variant="outline" asChild>
              <Link to={`/teacher/exercises/new?courseId=${course.id}`}>
                <FilePlus2 className="size-4" /> Thêm bài tập
              </Link>
            </Button>
          </div>
          <ul className="divide-y">
            {exList.map((ex) => (
              <li
                key={ex.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
              >
                <div className="min-w-0">
                  <p className="font-semibold">{ex.title}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                    <Badge tone="lavender">{SKILL_LABEL[ex.skillType]}</Badge>
                    <Badge tone="primary">{EXERCISE_TYPE_LABEL[ex.exerciseType]}</Badge>
                    <span>{ex.questionCount} câu</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button size="sm" variant="outline" asChild>
                    <Link to={`/teacher/exercises/${ex.id}`}>
                      <Pencil className="size-3.5" /> Sửa
                    </Link>
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-danger"
                    aria-label="Xóa bài tập"
                    onClick={() => {
                      if (!window.confirm(`Bạn có chắc muốn xóa bài tập "${ex.title}"?`)) return
                      delExercise.mutate(ex.id, {
                        onSuccess: () => toast.info('Đã xóa bài tập'),
                        onError: (err) => toast.error('Không xóa được bài tập', errorMessage(err)),
                      })
                    }}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogTitle className="text-lg font-bold">Chỉnh sửa khóa học</DialogTitle>
          <form onSubmit={handleSaveCourse} className="mt-4 space-y-4">
            <Field label="Tên khóa học" htmlFor="ec-title">
              <Input
                id="ec-title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                required
              />
            </Field>
            <Field label="Mô tả" htmlFor="ec-desc">
              <Textarea
                id="ec-desc"
                rows={3}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Trình độ" htmlFor="ec-diff">
                <Select
                  id="ec-diff"
                  value={editDiff}
                  onChange={(e) => setEditDiff(e.target.value as DifficultyLevel)}
                >
                  {(['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as DifficultyLevel[]).map((d) => (
                    <option key={d} value={d}>
                      {DIFFICULTY_LABEL[d]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Thời lượng (giờ)" htmlFor="ec-dur">
                <Input
                  id="ec-dur"
                  type="number"
                  min={1}
                  value={editDuration}
                  onChange={(e) => setEditDuration(Number(e.target.value))}
                />
              </Field>
              <Field label="Ngưỡng đạt (Band)" htmlFor="ec-pass">
                <Input
                  id="ec-pass"
                  type="number"
                  step={0.5}
                  min={0}
                  max={9}
                  value={editPass}
                  onChange={(e) => setEditPass(Number(e.target.value))}
                />
              </Field>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>
                Hủy
              </Button>
              <Button type="submit" loading={updateCourse.isPending}>
                Lưu thay đổi
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <LessonFormDialog
        courseId={course.id}
        sectionId={lessonTargetSection}
        nextOrdering={
          (course.sections.find((s) => s.id === lessonTargetSection)?.lessons.length ?? 0) + 1
        }
        open={Boolean(lessonTargetSection)}
        onOpenChange={(o) => !o && setLessonTargetSection(null)}
      />
    </div>
  )
}
