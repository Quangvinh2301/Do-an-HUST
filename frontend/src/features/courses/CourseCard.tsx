import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Clock,
  GraduationCap,
  Headphones,
  Mic,
  PenTool,
  Trophy,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ProgressBar } from '@/components/ui/progress'
import { formatBand } from '@/lib/band'
import type { Course, MyCourse } from '@/lib/types'
import { DIFFICULTY_SHORT, formatVnd } from '@/lib/utils'

function pickCourseTheme(course: Course) {
  const title = course.title.toLowerCase()
  if (title.includes('writing')) {
    return {
      Icon: PenTool,
      cover: 'from-blue-50 via-indigo-50/80 to-sky-50 dark:from-blue-950/60 dark:to-indigo-950/40',
      iconBg: 'bg-blue-600 text-white shadow-[0_6px_14px_-4px_rgba(37,99,235,0.5)]',
      tagText: 'text-blue-700 dark:text-blue-300',
      ring: 'stroke-blue-300/45 dark:stroke-blue-400/20',
      tag: 'Writing AI 5-Tab',
    }
  }
  if (title.includes('speaking')) {
    return {
      Icon: Mic,
      cover: 'from-emerald-50 via-teal-50/80 to-cyan-50 dark:from-emerald-950/60 dark:to-teal-950/40',
      iconBg: 'bg-teal-600 text-white shadow-[0_6px_14px_-4px_rgba(13,148,136,0.5)]',
      tagText: 'text-teal-700 dark:text-teal-300',
      ring: 'stroke-teal-300/45 dark:stroke-teal-400/20',
      tag: 'Speaking Whisper',
    }
  }
  if (title.includes('listening') && !title.includes('reading')) {
    return {
      Icon: Headphones,
      cover: 'from-sky-50 via-cyan-50/80 to-blue-50 dark:from-sky-950/60 dark:to-cyan-950/40',
      iconBg: 'bg-sky-600 text-white shadow-[0_6px_14px_-4px_rgba(2,132,199,0.5)]',
      tagText: 'text-sky-700 dark:text-sky-300',
      ring: 'stroke-sky-300/45 dark:stroke-sky-400/20',
      tag: 'Listening Lab',
    }
  }
  if (title.includes('reading') && !title.includes('listening')) {
    return {
      Icon: BookOpen,
      cover: 'from-blue-50 via-sky-50/80 to-cyan-50 dark:from-blue-950/60 dark:to-sky-950/40',
      iconBg: 'bg-blue-700 text-white shadow-[0_6px_14px_-4px_rgba(29,78,216,0.5)]',
      tagText: 'text-blue-700 dark:text-blue-300',
      ring: 'stroke-blue-300/45 dark:stroke-blue-400/20',
      tag: 'Academic Reading',
    }
  }
  if (course.difficultyLevel === 'ADVANCED') {
    return {
      Icon: Trophy,
      cover: 'from-amber-50 via-orange-50/70 to-yellow-50 dark:from-amber-950/50 dark:to-orange-950/35',
      iconBg: 'bg-amber-600 text-white shadow-[0_6px_14px_-4px_rgba(217,119,6,0.45)]',
      tagText: 'text-amber-700 dark:text-amber-300',
      ring: 'stroke-amber-300/50 dark:stroke-amber-400/20',
      tag: 'Band 7.5 – 8.5+',
    }
  }
  if (title.includes('listening') || title.includes('reading')) {
    return {
      Icon: Headphones,
      cover: 'from-cyan-50 via-sky-50/80 to-teal-50 dark:from-cyan-950/60 dark:to-teal-950/40',
      iconBg: 'bg-cyan-600 text-white shadow-[0_6px_14px_-4px_rgba(8,145,178,0.45)]',
      tagText: 'text-cyan-700 dark:text-cyan-300',
      ring: 'stroke-cyan-300/45 dark:stroke-cyan-400/20',
      tag: 'Listening & Reading',
    }
  }
  return {
    Icon: GraduationCap,
    cover: 'from-blue-50 via-sky-50/80 to-emerald-50/60 dark:from-blue-950/60 dark:to-teal-950/40',
    iconBg: 'bg-gradient-to-br from-blue-600 to-teal-600 text-white shadow-[0_6px_14px_-4px_rgba(37,99,235,0.45)]',
    tagText: 'text-blue-700 dark:text-blue-300',
    ring: 'stroke-blue-300/45 dark:stroke-blue-400/20',
    tag: '4 Kỹ năng IELTS',
  }
}

export function CourseCard({
  course,
  enrolled,
}: {
  course: Course
  enrolled?: MyCourse
}) {
  const { Icon, cover, iconBg, tagText, ring, tag } = pickCourseTheme(course)
  const passLabel =
    course.passThreshold <= 9
      ? `Band ${formatBand(course.passThreshold)}`
      : `Đạt ${Math.round(course.passThreshold)}%`

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }

  return (
    <article
      onMouseMove={handleMouseMove}
      className="card-spotlight group flex flex-col justify-between overflow-hidden"
    >
      <div>
        {/* Airy Prep-style pastel cover strip with glossy sweep & concentric geometry */}
        <div className={`btn-shimmer relative h-28 overflow-hidden border-b border-border/60 bg-gradient-to-br ${cover} p-5`}>
          <svg
            viewBox="0 0 120 120"
            className="pointer-events-none absolute -right-4 -top-4 size-32"
            aria-hidden
          >
            <circle cx="80" cy="40" r="32" fill="none" strokeWidth="1.5" className={ring} />
            <circle cx="80" cy="40" r="52" fill="none" strokeWidth="1.2" className={ring} />
          </svg>
          <div className="relative flex h-full flex-col justify-between">
            <div className="flex items-start justify-between gap-2">
              <div
                className={`flex size-11 shrink-0 items-center justify-center rounded-2xl transition-all duration-300 group-hover:-translate-y-0.5 group-hover:scale-110 group-hover:rotate-3 ${iconBg}`}
              >
                <Icon className="size-5" />
              </div>
              <Badge
                tone={
                  enrolled
                    ? enrolled.progressPercentage >= 100 || enrolled.passed
                      ? 'success-soft'
                      : 'lavender'
                    : 'muted'
                }
                className="bg-surface/90 shadow-xs backdrop-blur-sm"
              >
                {enrolled
                  ? enrolled.progressPercentage >= 100
                    ? 'Đã hoàn thành'
                    : enrolled.passed
                      ? 'Đã đạt Final Exam'
                      : 'Đang học'
                  : DIFFICULTY_SHORT[course.difficultyLevel]}
              </Badge>
            </div>
            <p className={`text-[11px] font-bold uppercase tracking-wider ${tagText}`}>{tag}</p>
          </div>
        </div>

        <div className="p-5 pb-0">
          <h3 className="line-clamp-2 text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
            {course.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {course.description}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-3 border-t p-5 pt-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-muted/65 px-2.5 py-1 font-medium">
            <Clock className="size-3.5 text-primary" /> {course.estimatedDuration} giờ
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-muted/65 px-2.5 py-1 font-medium">
            <GraduationCap className="size-3.5 text-primary" /> {passLabel}
          </span>
        </div>

        {!enrolled && (
          <div className="flex items-baseline justify-between">
            <span
              className={`text-base font-extrabold ${
                (course.priceVnd ?? 0) <= 0 ? 'text-success' : 'text-primary'
              }`}
            >
              {formatVnd(course.priceVnd)}
            </span>
            {(course.originalPriceVnd ?? 0) > (course.priceVnd ?? 0) &&
              (course.priceVnd ?? 0) > 0 && (
                <span className="text-xs text-muted-foreground line-through">
                  {formatVnd(course.originalPriceVnd)}
                </span>
              )}
          </div>
        )}

        {enrolled && (
          <div>
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="text-muted-foreground">Tiến độ hoàn thành</span>
              <span className="font-bold tabular-nums text-primary">
                {Math.round(enrolled.progressPercentage)}%
              </span>
            </div>
            <ProgressBar value={enrolled.progressPercentage} />
          </div>
        )}

        <Button
          variant={enrolled ? 'lavender' : 'primary'}
          size="sm"
          className="w-full justify-between"
          asChild
        >
          <Link to={`/courses/${course.id}`}>
            <span>{enrolled ? 'Tiếp tục học' : 'Xem chi tiết'}</span>
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </Button>
      </div>
    </article>
  )
}
