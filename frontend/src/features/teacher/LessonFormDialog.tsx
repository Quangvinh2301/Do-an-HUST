import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Field, Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { api, errorMessage } from '@/lib/api'
import { useCreateLesson } from '@/lib/queries'
import type { LessonType } from '@/lib/types'
import { LESSON_TYPE_LABEL } from '@/lib/utils'
import { toast } from '@/stores/toast'

interface FormValues {
  title: string
  lessonType: LessonType
  videoUrl: string
  documentUrl: string
  ordering: number
}

export function LessonFormDialog({
  courseId,
  sectionId,
  nextOrdering,
  open,
  onOpenChange,
}: {
  courseId: string
  sectionId: string | null
  nextOrdering: number
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const createLesson = useCreateLesson(courseId)
  const [uploadingDoc, setUploadingDoc] = useState(false)
  const { register, handleSubmit, reset, setValue } = useForm<FormValues>({
    defaultValues: {
      title: '',
      lessonType: 'VIDEO',
      videoUrl: '',
      documentUrl: '',
      ordering: nextOrdering,
    },
  })

  useEffect(() => {
    if (open) {
      setValue('ordering', nextOrdering)
    }
  }, [open, nextOrdering, setValue])

  const onSubmit = (values: FormValues) => {
    if (!sectionId) return
    createLesson.mutate(
      {
        sectionId,
        payload: {
          title: values.title.trim(),
          lessonType: values.lessonType,
          videoUrl: values.videoUrl.trim() || null,
          documentUrl: values.documentUrl.trim() || null,
          ordering: Number(values.ordering),
        },
      },
      {
        onSuccess: () => {
          toast.success('Đã thêm bài học mới')
          reset()
          onOpenChange(false)
        },
        onError: (err) => toast.error('Không thể thêm bài học', errorMessage(err)),
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle className="text-lg font-bold">Thêm bài học mới</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
          <Field label="Tên bài học" htmlFor="les-title">
            <Input
              id="les-title"
              placeholder="Ví dụ: Matching Headings trong IELTS Reading"
              {...register('title', { required: true })}
            />
          </Field>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Loại bài học" htmlFor="les-type">
              <Select id="les-type" className="w-full" {...register('lessonType')}>
                {(['VIDEO', 'DOCUMENT', 'MIXED'] as LessonType[]).map((t) => (
                  <option key={t} value={t}>
                    {LESSON_TYPE_LABEL[t]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Thứ tự" htmlFor="les-order">
              <Input
                id="les-order"
                type="number"
                min={1}
                {...register('ordering', { valueAsNumber: true })}
              />
            </Field>
          </div>

          <Field label="URL Video (nếu có)" htmlFor="les-video">
            <Input id="les-video" placeholder="https://..." {...register('videoUrl')} />
          </Field>

          <Field label="URL Tài liệu PDF (hoặc tải tệp PDF từ máy)" htmlFor="les-doc">
            <div className="flex gap-2">
              <Input id="les-doc" placeholder="https://... hoặc /api/v1/media/..." {...register('documentUrl')} />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border bg-muted/50 px-3 text-xs font-semibold hover:bg-muted">
                <Upload className="size-3.5" />
                {uploadingDoc ? 'Đang tải...' : 'Tải PDF'}
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  disabled={uploadingDoc}
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    setUploadingDoc(true)
                    try {
                      const res = await api.uploadMedia(file, 'documents')
                      setValue('documentUrl', res.url)
                      toast.success('Đã tải tệp PDF lên máy chủ')
                    } catch (err) {
                      toast.error('Tải tệp thất bại', errorMessage(err))
                    } finally {
                      setUploadingDoc(false)
                      e.target.value = ''
                    }
                  }}
                />
              </label>
            </div>
          </Field>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" loading={createLesson.isPending}>
              Thêm bài học
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
