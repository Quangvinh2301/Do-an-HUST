import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Field, Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { errorMessage } from '@/lib/api'
import { useCreateSection } from '@/lib/queries'
import type { SkillType } from '@/lib/types'
import { SKILL_LABEL } from '@/lib/utils'
import { toast } from '@/stores/toast'

interface FormValues {
  title: string
  skillType: SkillType | ''
  description: string
  ordering: number
}

export function SectionFormDialog({
  courseId,
  nextOrdering,
  open,
  onOpenChange,
}: {
  courseId: string
  nextOrdering: number
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const createSection = useCreateSection(courseId)
  const { register, handleSubmit, reset, setValue } = useForm<FormValues>({
    defaultValues: {
      title: '',
      skillType: 'READING',
      description: '',
      ordering: nextOrdering,
    },
  })

  useEffect(() => {
    if (open) {
      setValue('ordering', nextOrdering)
    }
  }, [open, nextOrdering, setValue])

  const onSubmit = (values: FormValues) => {
    createSection.mutate(
      {
        title: values.title.trim(),
        skillType: values.skillType || null,
        description: values.description.trim(),
        ordering: Number(values.ordering),
      },
      {
        onSuccess: () => {
          toast.success('Đã thêm giai đoạn mới')
          reset()
          onOpenChange(false)
        },
        onError: (err) => toast.error('Không thể thêm giai đoạn', errorMessage(err)),
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle className="text-lg font-bold">Thêm giai đoạn (Section)</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
          <Field label="Tiêu đề giai đoạn" htmlFor="sec-title">
            <Input
              id="sec-title"
              placeholder="Ví dụ: Giai đoạn 3 — Luyện đề Reading & Listening"
              {...register('title', { required: true })}
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Kỹ năng trọng tâm" htmlFor="sec-skill">
              <Select id="sec-skill" className="w-full" {...register('skillType')}>
                <option value="">Tổng hợp</option>
                {(['LISTENING', 'READING', 'WRITING', 'SPEAKING'] as SkillType[]).map((sk) => (
                  <option key={sk} value={sk}>
                    {SKILL_LABEL[sk]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Thứ tự" htmlFor="sec-order">
              <Input
                id="sec-order"
                type="number"
                min={1}
                {...register('ordering', { valueAsNumber: true })}
              />
            </Field>
          </div>
          <Field label="Mô tả ngắn" htmlFor="sec-desc">
            <Textarea id="sec-desc" {...register('description')} />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" loading={createSection.isPending}>
              Thêm giai đoạn
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
