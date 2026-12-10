import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Clock,
  GraduationCap,
  Layers,
  UserCheck,
} from 'lucide-react'
import { ChapterAccordionList } from '@/features/learning/ChapterAccordionList'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ProgressBar } from '@/components/ui/progress'
import { ErrorState, PageLoader } from '@/components/ui/states'
import { errorMessage } from '@/lib/api'
import { useCourseDetail, useEnrollCourse, useExercises } from '@/lib/queries'
import { DIFFICULTY_LABEL } from '@/lib/utils'
import { toast } from '@/stores/toast'

export function CourseDetailPage() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const { data: course, isLoading, error, refetch } = useCourseDetail(courseId)
  const exercises = useExercises({ courseId })
  const enroll = useEnrollCourse()

  if (isLoading) return <PageLoader />
  if (error || !course) {
    return <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
  }

  const firstSection = course.sections[0]
  const totalLessons = course.sections.reduce((n, s) => n + s.lessons.length, 0)

  const handleEnroll = () => {
    enroll.mutate(course.id, {
      onSuccess: () => {
        toast.success('Đăng ký khóa học thành công!', 'Bạn có thể bắt đầu học ngay bây giờ.')
        if (firstSection) {
          navigate(`/learn/${course.id}/${firstSection.id}/overview`)
        }
      },
      onError: (err) => toast.error('Không thể đăng ký khóa học', errorMessage(err)),
    })
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link to="/courses">
          <ArrowLeft /> Quay lại danh sách khóa học
        </Link>
      </Button>

      <div className="card p-6 lg:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="lavender">{DIFFICULTY_LABEL[course.difficultyLevel]}</Badge>
              {course.enrolled && <Badge tone="success">Đã đăng ký</Badge>}
            </div>
            <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">{course.title}</h1>
            <p className="text-sm leading-relaxed text-muted-foreground">{course.description}</p>
            <div className="flex flex-wrap gap-4 pt-2 text-xs font-medium text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <UserCheck className="size-4 text-primary" /> GV: {course.teacherName}
              </span>
              <span className="flex items-center gap-1.5">
                <Layers className="size-4 text-primary" /> {course.sections.length} giai đoạn ·{' '}
                {totalLessons} bài học
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="size-4 text-primary" /> {course.estimatedDuration} giờ
              </span>
              <span className="flex items-center gap-1.5">
                <GraduationCap className="size-4 text-primary" /> Đạt từ Band {course.passThreshold}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-3 rounded-2xl border bg-muted/40 p-5 lg:w-72">
            {course.enrolled && course.enrollment ? (
              <>
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span>Tiến độ khóa học</span>
                  <span className="text-primary">{course.enrollment.progressPercentage}%</span>
                </div>
                <ProgressBar value={course.enrollment.progressPercentage} />
                {firstSection && (
                  <Button className="mt-2 w-full" asChild>
                    <Link to={`/learn/${course.id}/${firstSection.id}/overview`}>
                      Vào không gian học tập
                    </Link>
                  </Button>
                )}
              </>
            ) : (
              <>
                <p className="text-sm font-semibold">Sẵn sàng bắt đầu?</p>
                <p className="text-xs text-muted-foreground">
                  Đăng ký khóa học miễn phí để mở khóa toàn bộ bài giảng và đề thi thử.
                </p>
                <Button className="w-full" loading={enroll.isPending} onClick={handleEnroll}>
                  Đăng ký khóa học ngay
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Sections & Syllabus preview */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold">Nội dung lộ trình học</h2>
        {course.sections.length === 0 ? (
          <div className="card p-6 text-sm text-muted-foreground">
            Khóa học hiện chưa có giai đoạn nào.
          </div>
        ) : (
          <ChapterAccordionList
            course={course}
            exercises={exercises.data}
            defaultExpandedIds={firstSection ? [firstSection.id] : []}
            enrolled={Boolean(course.enrolled)}
            onRequireEnroll={() =>
              toast.info('Vui lòng đăng ký khóa học để bắt đầu vào học.')
            }
          />
        )}
      </div>
    </div>
  )
}
