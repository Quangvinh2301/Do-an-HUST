import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Field, Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { errorMessage } from '@/lib/api'
import { useCreateCourse } from '@/lib/queries'
import type { DifficultyLevel } from '@/lib/types'
import { DIFFICULTY_LABEL } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/stores/toast'

interface FormValues {
  title: string
  description: string
  difficultyLevel: DifficultyLevel
  estimatedDuration: number
  passThreshold: number
}

export function CourseFormDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const user = useAuthStore((s) => s.user)
  const createCourse = useCreateCourse()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      title: '',
      description: '',
      difficultyLevel: 'INTERMEDIATE',
      estimatedDuration: 30,
      passThreshold: 6.5,
    },
  })

  const onSubmit = (values: FormValues) => {
    createCourse.mutate(
      {
        teacherId: user?.id ?? 'u-teacher-1',
        title: values.title.trim(),
        description: values.description.trim(),
        difficultyLevel: values.difficultyLevel,
        estimatedDuration: Number(values.estimatedDuration),
        passThreshold: Number(values.passThreshold),
      },
      {
        onSuccess: () => {
          toast.success('Đã tạo khóa học mới')
          reset()
          onOpenChange(false)
        },
        onError: (err) => toast.error('Không thể tạo khóa học', errorMessage(err)),
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle className="text-lg font-bold">Tạo khóa học IELTS mới</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
          <Field
            label="Tên khóa học"
            htmlFor="c-title"
            error={errors.title?.message}
          >
            <Input
              id="c-title"
              placeholder="Ví dụ: IELTS Reading Intensive 7.0+"
              {...register('title', { required: 'Vui lòng nhập tên khóa học' })}
            />
          </Field>

          <Field label="Mô tả khóa học" htmlFor="c-desc">
            <Textarea
              id="c-desc"
              placeholder="Mục tiêu đầu ra, đối tượng học viên..."
              {...register('description')}
            />
          </Field>

          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Trình độ" htmlFor="c-level">
              <Select id="c-level" className="w-full" {...register('difficultyLevel')}>
                {(['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as DifficultyLevel[]).map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {DIFFICULTY_LABEL[lvl]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Thời lượng (giờ)" htmlFor="c-dur">
              <Input
                id="c-dur"
                type="number"
                min={1}
                {...register('estimatedDuration', { valueAsNumber: true, min: 1 })}
              />
            </Field>
            <Field label="Điểm đạt (Band)" htmlFor="c-pass">
              <Input
                id="c-pass"
                type="number"
                step="0.5"
                min={1}
                max={9}
                {...register('passThreshold', { valueAsNumber: true })}
              />
            </Field>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" loading={createCourse.isPending}>
              Tạo khóa học
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
