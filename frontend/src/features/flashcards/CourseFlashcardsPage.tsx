import { Link } from 'react-router-dom'
import { CheckCircle2, ClipboardCheck, Layers, Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ProgressBar } from '@/components/ui/progress'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states'
import { CoursePageHeader } from '@/layouts/CourseLayout'
import { useCourseContext } from '@/layouts/courseContext'
import { errorMessage } from '@/lib/api'
import { useCourseFlashcardDecks } from '@/lib/queries'
import { DIFFICULTY_SHORT } from '@/lib/utils'

export function CourseFlashcardsPage() {
  const { course, section } = useCourseContext()
  const decksQuery = useCourseFlashcardDecks(course.id)

  const allDecks = decksQuery.data ?? []
  const sectionDecks = allDecks.filter((d) => d.sectionId === section.id)
  const otherDecks = allDecks.filter((d) => d.sectionId !== section.id)

  const renderDeckCard = (deck: (typeof allDecks)[number]) => {
    const query = `courseId=${encodeURIComponent(course.id)}&sectionId=${encodeURIComponent(section.id)}`
    return (
      <div
        key={deck.id}
        className="card flex flex-col justify-between gap-4 p-5 transition-shadow hover:shadow-md"
      >
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone="lavender">{deck.topic}</Badge>
              {deck.mandatory && <Badge tone="warning">Bắt buộc</Badge>}
              {deck.difficultyLevel && (
                <Badge tone="muted">
                  {DIFFICULTY_SHORT[deck.difficultyLevel]}
                </Badge>
              )}
            </div>
            {deck.completed && (
              <Badge tone="success-soft">
                <CheckCircle2 className="size-3.5" /> Hoàn thành
              </Badge>
            )}
          </div>

          <div>
            <h3 className="text-base font-bold">{deck.title}</h3>
            {deck.description && (
              <p className="mt-1 text-xs text-muted-foreground">
                {deck.description}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                {deck.cardCount} từ · Đạt tối thiểu {deck.passThreshold}%
              </span>
              {deck.bestScorePct !== null && (
                <span className="font-semibold text-foreground">
                  Cao nhất: {deck.bestScorePct}%
                </span>
              )}
            </div>
            <ProgressBar
              value={deck.studiedCards}
              max={Math.max(1, deck.cardCount)}
              tone={deck.completed ? 'success' : 'primary'}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm" className="flex-1">
              <Link to={`/flashcards/${deck.id}?${query}`}>
                <Sparkles /> Lật thẻ học
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link to={`/flashcards/${deck.id}/quiz?${query}`}>
                <ClipboardCheck /> Làm bài kiểm tra
              </Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <CoursePageHeader title="Flashcards khóa học">
        <Badge tone="lavender">
          Hoàn thành {course.completedFlashcardDecks ?? 0}/
          {course.totalFlashcardDecks ?? 0} bộ thẻ bắt buộc
        </Badge>
      </CoursePageHeader>

      <div className="rounded-2xl border bg-primary-soft/40 p-4 text-sm text-foreground">
        Hoàn thành bài kiểm tra trắc nghiệm phát âm & điền từ của các bộ thẻ bắt buộc sẽ
        tính vào <strong>Tiến độ khóa học</strong>. Lưu ý: điều kiện mở khóa{' '}
        <strong>Final Exam</strong> chỉ dựa trên tiến độ hoàn thành bài học.
      </div>

      {decksQuery.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      ) : decksQuery.isError ? (
        <ErrorState
          message={errorMessage(decksQuery.error)}
          onRetry={() => decksQuery.refetch()}
        />
      ) : allDecks.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="Khóa học chưa có bộ Flashcard nào"
          description="Giảng viên chưa gắn bộ thẻ từ vựng nào vào khóa học này. Bạn vẫn có thể học ở mục Flashcards chung."
          action={
            <Button asChild variant="outline">
              <Link to="/flashcards">Mở kho Flashcards chung</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-8">
          {sectionDecks.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                Thuộc giai đoạn: {section.title}
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {sectionDecks.map(renderDeckCard)}
              </div>
            </section>
          )}

          {otherDecks.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                {sectionDecks.length > 0
                  ? 'Các bộ thẻ khác trong khóa học'
                  : 'Bộ thẻ của khóa học'}
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {otherDecks.map(renderDeckCard)}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
