import { VocabChatWidget } from '@/components/vocab/VocabChatWidget'
import { useState } from 'react'
import { AiEngagementWidget } from '@/components/ai/AiEngagementWidget'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileText,
} from 'lucide-react'
import { ExerciseHorizontalCard } from '@/components/ExerciseHorizontalCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EmptyState, ErrorState, PageLoader } from '@/components/ui/states'
import { useCourseContext } from '@/layouts/courseContext'
import { errorMessage } from '@/lib/api'
import { useLesson, useUpdateLessonProgress } from '@/lib/queries'
import { PROGRESS_LABEL } from '@/lib/utils'
import { toast } from '@/stores/toast'

export function LessonPage() {
  const { lessonId } = useParams()
  const { course, section } = useCourseContext()
  const { data: lesson, isLoading, error, refetch } = useLesson(lessonId)
  const updateProgress = useUpdateLessonProgress(course.id)
  const [lessonVideoEl, setLessonVideoEl] = useState<HTMLVideoElement | null>(null)

  if (isLoading) return <PageLoader />
  if (error || !lesson) {
    return <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
  }

  const ordered = [...section.lessons].sort((a, b) => a.ordering - b.ordering)
  const idx = ordered.findIndex((l) => l.id === lesson.id)
  const prev = ordered[idx - 1]
  const next = ordered[idx + 1]
  const completed = lesson.progress?.status === 'COMPLETED'

  const markDone = () => {
    updateProgress.mutate(
      { lessonId: lesson.id, status: completed ? 'IN_PROGRESS' : 'COMPLETED' },
      {
        onSuccess: () =>
          toast.success(
            completed ? 'Đã chuyển về trạng thái đang học' : 'Đã đánh dấu hoàn thành bài học!',
          ),
        onError: (err) => toast.error('Không cập nhật được tiến độ', errorMessage(err)),
      },
    )
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link to="../syllabus">
          <ArrowLeft /> Danh sách bài học
        </Link>
      </Button>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">
            {course.title} · Bài {idx + 1}/{ordered.length}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight lg:text-3xl">{lesson.title}</h1>
        </div>

        <div className="flex items-center gap-2.5">
          {lesson.progress && (
            <Badge tone={completed ? 'success-soft' : 'muted'}>
              {PROGRESS_LABEL[lesson.progress.status]}
            </Badge>
          )}
          <Button
            variant={completed ? 'outline' : 'success'}
            size="sm"
            loading={updateProgress.isPending}
            onClick={markDone}
          >
            <CheckCircle2 /> {completed ? 'Bỏ đánh dấu xong' : 'Hoàn thành bài học'}
          </Button>
        </div>
      </div>

      <AiEngagementWidget
        variant="card"
        lessonId={lesson.id}
        contentType={lesson.videoUrl ? 'VIDEO' : 'PRACTICE'}
        lessonVideo={lessonVideoEl}
      />

      {/* Video / Document area */}
      <div>
        {lesson.videoUrl ? (
          <video ref={setLessonVideoEl} key={lesson.videoUrl}
            src={lesson.videoUrl}
            controls
            className="aspect-video w-full rounded-2xl bg-slate-950 shadow-md"
          />
        ) : lesson.documentUrl ? (
          <a
            href={lesson.documentUrl}
            target="_blank"
            rel="noreferrer"
            className="card flex items-center gap-3 p-5 transition-shadow hover:shadow-md"
          >
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <FileText className="size-6" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold">Tài liệu học tập đi kèm</p>
              <p className="text-xs text-muted-foreground">Bấm để mở tài liệu ở tab mới</p>
            </div>
            <ExternalLink className="size-4 text-primary" />
          </a>
        ) : (
          <div className="card flex items-center gap-3 p-5 text-sm text-muted-foreground">
            <FileText className="size-5 shrink-0 text-primary" />
            Bài học lý thuyết trực tiếp — hãy làm các bài luyện tập bên dưới để củng cố kiến thức.
          </div>
        )}
      </div>

      {/* Exercises attached to this lesson */}
      <section className="space-y-4 pt-2">
        <h2 className="text-lg font-bold">Bài luyện của bài học</h2>
        {lesson.exercises.length ? (
          <div className="grid gap-3.5 md:grid-cols-2">
            {lesson.exercises.map((ex) => (
              <ExerciseHorizontalCard key={ex.id} exercise={ex} />
            ))}
          </div>
        ) : (
          <EmptyState title="Bài học này chưa có bài luyện đính kèm." />
        )}
      </section>

      <div className="flex justify-between gap-4 border-t pt-6">
        {prev ? (
          <Button variant="outline" asChild>
            <Link to={`../lessons/${prev.id}`}>
              <ArrowLeft /> Bài trước
            </Link>
          </Button>
        ) : (
          <span />
        )}
        {next && (
          <Button asChild>
            <Link to={`../lessons/${next.id}`}>
              Bài tiếp theo <ArrowRight />
            </Link>
          </Button>
        )}
      </div>
    
      <VocabChatWidget lessonId={lesson.id} />
    </div>
  )
}
