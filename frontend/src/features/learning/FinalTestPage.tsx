import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Clock, Lock, ShieldCheck, Timer } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ProgressBar } from '@/components/ui/progress'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states'
import { CoursePageHeader } from '@/layouts/CourseLayout'
import { useCourseContext } from '@/layouts/courseContext'
import { errorMessage } from '@/lib/api'
import { formatBand } from '@/lib/band'
import { useFinalExamStatus, useStartFinalExam } from '@/lib/queries'
import { formatDuration } from '@/lib/utils'
import { toast } from '@/stores/toast'
import { FinalTestResultCard } from './FinalTestResultCard'

export function FinalTestPage() {
  const { course } = useCourseContext()
  const navigate = useNavigate()
  const { data: status, isLoading, error, refetch } = useFinalExamStatus(course.id)
  const startExam = useStartFinalExam()

  const handleStart = () => {
    startExam.mutate(course.id, {
      onSuccess: (session) => {
        navigate(`/run/${session.exerciseId}`, { state: { finalExamSessionReady: true } })
      },
      onError: (err) => toast.error('Chưa thể bắt đầu bài thi', errorMessage(err)),
    })
  }

  return (
    <div className="space-y-6">
      <CoursePageHeader title="Thi cuối khóa (Final Exam)" />

      {isLoading ? (
        <Skeleton className="h-60" />
      ) : error || !status ? (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      ) : !status.exercise ? (
        <EmptyState
          title="Khóa học chưa có đề Final Exam"
          description="Giảng viên chưa gắn bài thi cuối khóa cho khóa học này."
        />
      ) : (
        <>
          <div className="card space-y-5 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={status.eligible ? 'success-soft' : 'warning'}>
                    {status.eligible ? (
                      <>
                        <ShieldCheck className="size-3.5" /> Đủ điều kiện dự thi
                      </>
                    ) : (
                      <>
                        <Lock className="size-3.5" /> Cần hoàn thành thêm bài học
                      </>
                    )}
                  </Badge>
                  <Badge tone="lavender">
                    Đã thi {status.attemptsUsed}/{status.maxAttempts ?? '∞'} lượt
                  </Badge>
                </div>
                <h2 className="mt-2.5 text-xl font-bold">{status.exercise.title}</h2>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Timer className="size-4 text-primary" /> Thời lượng:{' '}
                    {formatDuration(status.exercise.timeLimit)}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="size-4 text-primary" /> Số câu hỏi:{' '}
                    {status.exercise.questionCount}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="size-4 text-primary" /> Ngưỡng đạt:{' '}
                    {status.passThreshold !== null && status.passThreshold > 9
                      ? `${status.passThreshold}%`
                      : `Band ${formatBand(status.passThreshold)}`}
                  </span>
                </div>
              </div>

              <Button
                disabled={!status.eligible}
                loading={startExam.isPending}
                onClick={handleStart}
              >
                Bắt đầu làm Final Exam <ArrowRight />
              </Button>
            </div>

            <div className="rounded-2xl bg-muted/40 p-4">
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                <span>Tiến độ điều kiện mở khóa</span>
                <span className="text-primary">
                  {status.completedLessons}/{status.totalLessons} bài học đã hoàn thành
                </span>
              </div>
              <ProgressBar value={status.completedLessons} max={Math.max(1, status.totalLessons)} />
              {!status.eligible && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Hãy hoàn thành bài học trong mục{' '}
                  <Link to="../syllabus" className="font-semibold text-primary hover:underline">
                    Lộ trình bài học
                  </Link>{' '}
                  để đủ điều kiện dự thi.
                </p>
              )}
            </div>
          </div>

          {status.bestScore !== null && (
            <FinalTestResultCard
              band={status.bestScore}
              passThreshold={status.passThreshold ?? 6.0}
              passed={status.passed}
            />
          )}
        </>
      )}
    </div>
  )
}
