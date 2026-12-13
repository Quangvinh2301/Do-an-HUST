import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  Lightbulb,
  Play,
} from 'lucide-react'
import type { CourseDetail, ExerciseSummary } from '@/lib/types'
import { cn, formatDuration } from '@/lib/utils'

interface ChapterAccordionListProps {
  course: CourseDetail
  exercises?: ExerciseSummary[]
  defaultExpandedIds?: string[]
  enrolled: boolean
  onRequireEnroll?: () => void
}

function cleanChapterTitle(title: string) {
  return title.replace(/^(Section|Module|Chương)\s*\d+\s*[:.\-–]\s*/i, '').trim()
}

export function ChapterAccordionList({
  course,
  exercises = [],
  defaultExpandedIds = [],
  enrolled,
  onRequireEnroll,
}: ChapterAccordionListProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(defaultExpandedIds),
  )

  const defaultExpandedKey = defaultExpandedIds.filter(Boolean).join(',')

  useEffect(() => {
    if (!defaultExpandedKey) return
    const ids = defaultExpandedKey.split(',')
    setExpandedIds((prev) => {
      const next = new Set(prev)
      let changed = false
      for (const id of ids) {
        if (id && !next.has(id)) {
          next.add(id)
          changed = true
        }
      }
      return changed ? next : prev
    })
  }, [defaultExpandedKey])

  const toggle = (secId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(secId)) next.delete(secId)
      else next.add(secId)
      return next
    })
  }

  const sections = course.sections
    .slice()
    .sort((a, b) => a.ordering - b.ordering)

  return (
    <div className="space-y-3">
      {sections.map((sec) => {
        const isExpanded = expandedIds.has(sec.id)
        const lessons = sec.lessons
          .slice()
          .sort((a, b) => a.ordering - b.ordering)
        const lessonIds = new Set(lessons.map((l) => l.id))
        const sectionExercises = exercises
          .filter(
            (ex) =>
              ex.exerciseType !== 'FINAL_EXAM' &&
              (ex.sectionId === sec.id ||
                (ex.lessonId ? lessonIds.has(ex.lessonId) : false)),
          )
          .slice()
          .sort((a, b) => a.ordering - b.ordering)

        const totalItems = lessons.length + sectionExercises.length
        const firstIncompleteLessonId = lessons.find(
          (l) => l.progressStatus !== 'COMPLETED',
        )?.id

        return (
          <section
            key={sec.id}
            className="overflow-hidden rounded-2xl border bg-surface shadow-xs transition-shadow hover:shadow-sm"
          >
            <button
              type="button"
              onClick={() => toggle(sec.id)}
              aria-expanded={isExpanded}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-muted/40"
            >
              <span className="text-sm font-bold tracking-wide text-foreground sm:text-[15px]">
                CHƯƠNG {sec.ordering}. {cleanChapterTitle(sec.title).toUpperCase()}
              </span>
              <span className="flex shrink-0 items-center gap-3 text-xs font-medium text-muted-foreground sm:text-sm">
                <span>{totalItems} bài học</span>
                {isExpanded ? (
                  <ChevronUp className="size-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="size-4 text-muted-foreground" />
                )}
              </span>
            </button>

            {isExpanded && (
              <div className="space-y-1 border-t border-border/60 px-4 py-3 sm:px-5">
                {lessons.length === 0 && sectionExercises.length === 0 ? (
                  <p className="py-2 text-xs text-muted-foreground">
                    Chương này chưa có bài học nào.
                  </p>
                ) : (
                  <>
                    {lessons.map((les) => {
                      const isDone = les.progressStatus === 'COMPLETED'
                      const isActive = les.id === firstIncompleteLessonId
                      const statusCircle = isDone ? (
                        <CheckCircle2 className="size-5 shrink-0 text-success" />
                      ) : les.progressStatus === 'IN_PROGRESS' ? (
                        <span className="block size-5 shrink-0 rounded-full border-2 border-primary" />
                      ) : (
                        <span className="block size-5 shrink-0 rounded-full border border-slate-300 dark:border-slate-600" />
                      )

                      const typeIcon =
                        les.lessonType === 'DOCUMENT' ? (
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-full border-[1.75px] border-slate-500 text-slate-600 dark:border-slate-400 dark:text-slate-300">
                            <FileText className="size-3.5" />
                          </span>
                        ) : (
                          <span
                            className={cn(
                              'flex size-7 shrink-0 items-center justify-center rounded-full border-[1.75px]',
                              isActive
                                ? 'border-slate-800 text-slate-900 dark:border-slate-100 dark:text-slate-100'
                                : 'border-slate-400 text-slate-500 dark:border-slate-500 dark:text-slate-400',
                            )}
                          >
                            <Play className="size-3 translate-x-[0.5px] fill-current" />
                          </span>
                        )

                      const rowContent = (
                        <>
                          {statusCircle}
                          {typeIcon}
                          <span
                            className={cn(
                              'min-w-0 flex-1 truncate text-sm transition-colors',
                              isActive || isDone
                                ? 'font-semibold text-foreground'
                                : 'font-medium text-muted-foreground group-hover:text-foreground',
                            )}
                          >
                            {les.title}
                          </span>
                          {les.videoDuration && (
                            <span className="hidden shrink-0 text-xs text-muted-foreground sm:inline">
                              {formatDuration(les.videoDuration)}
                            </span>
                          )}
                        </>
                      )

                      const rowClass =
                        'group flex w-full items-center gap-3.5 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-muted/60'

                      return enrolled ? (
                        <Link
                          key={les.id}
                          to={`/learn/${course.id}/${sec.id}/lessons/${les.id}`}
                          className={rowClass}
                        >
                          {rowContent}
                        </Link>
                      ) : (
                        <button
                          key={les.id}
                          type="button"
                          onClick={onRequireEnroll}
                          className={rowClass}
                        >
                          {rowContent}
                        </button>
                      )
                    })}

                    {sectionExercises.map((ex) => {
                      const attempted = ex.attemptsUsed > 0
                      const statusCircle = attempted ? (
                        <CheckCircle2 className="size-5 shrink-0 text-success" />
                      ) : (
                        <span className="block size-5 shrink-0 rounded-full border border-slate-300 dark:border-slate-600" />
                      )

                      const rowContent = (
                        <>
                          {statusCircle}
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-full text-amber-500">
                            <Lightbulb className="size-5" />
                          </span>
                          <span className="min-w-0 flex-1 truncate text-sm font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                            {ex.title}
                          </span>
                          <span className="hidden shrink-0 text-xs text-muted-foreground sm:inline">
                            {ex.questionCount} câu
                          </span>
                        </>
                      )

                      const rowClass =
                        'group flex w-full items-center gap-3.5 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-muted/60'

                      return enrolled ? (
                        <Link key={ex.id} to={`/run/${ex.id}`} className={rowClass}>
                          {rowContent}
                        </Link>
                      ) : (
                        <button
                          key={ex.id}
                          type="button"
                          onClick={onRequireEnroll}
                          className={rowClass}
                        >
                          {rowContent}
                        </button>
                      )
                    })}
                  </>
                )}
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}
