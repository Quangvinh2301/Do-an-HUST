import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Clock,
  GraduationCap,
  Headphones,
  Mic,
  PenTool,
  Sparkles,
  Trophy,
  UserCheck,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ProgressBar } from '@/components/ui/progress'
import { formatBand } from '@/lib/band'
import type { Course, MyCourse } from '@/lib/types'
import { cn, DIFFICULTY_SHORT } from '@/lib/utils'

function pickCourseTheme(course: Course) {
  const title = course.title.toLowerCase()
  if (title.includes('writing')) {
    return {
      gradient: 'from-amber-500 via-orange-500 to-rose-500',
      icon: PenTool,
      tag: 'Writing AI · 5 Tab',
    }
  }
  if (title.includes('speaking')) {
    return {
      gradient: 'from-emerald-500 via-teal-500 to-cyan-500',
      icon: Mic,
      tag: 'Speaking · Whisper AI',
    }
  }
  if (title.includes('listening') && !title.includes('reading')) {
    return {
      gradient: 'from-sky-500 via-blue-600 to-indigo-600',
      icon: Headphones,
      tag: 'Listening Mastery',
    }
  }
  if (title.includes('reading') && !title.includes('listening')) {
    return {
      gradient: 'from-violet-600 via-purple-600 to-fuchsia-600',
      icon: BookOpen,
      tag: 'Academic Reading',
    }
  }
  if (course.difficultyLevel === 'ADVANCED') {
    return {
      gradient: 'from-indigo-600 via-violet-600 to-fuchsia-600',
      icon: Trophy,
      tag: 'Target 7.5 – 8.5+',
    }
  }
  if (course.difficultyLevel === 'BEGINNER') {
    return {
      gradient: 'from-teal-500 via-emerald-500 to-sky-500',
      icon: Sparkles,
      tag: 'Xây nền tảng vững',
    }
  }
  return {
    gradient: 'from-indigo-600 via-primary to-sky-500',
    icon: GraduationCap,
    tag: 'Lộ trình 4 kỹ năng',
  }
}

export function CourseCard({
  course,
  enrolled,
}: {
  course: Course
  enrolled?: MyCourse
}) {
  const theme = pickCourseTheme(course)
  const Icon = theme.icon
  const passLabel =
    course.passThreshold <= 9
      ? `Band ${formatBand(course.passThreshold)}`
      : `${Math.round(course.passThreshold)}%`

  return (
    <article className="card-interactive group flex flex-col overflow-hidden">
      {/* Vibrant visual cover header */}
      <div
        className={cn(
          'relative flex h-32 flex-col justify-between overflow-hidden bg-gradient-to-br p-4 text-white',
          theme.gradient,
        )}
      >
        <div className="pointer-events-none absolute -right-8 -top-8 size-32 rounded-full bg-white/15 blur-xl transition-transform duration-500 group-hover:scale-125" />
        <div className="pointer-events-none absolute -bottom-10 left-10 size-28 rounded-full bg-black/15 blur-xl" />

        <div className="relative flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold backdrop-blur-md">
            <Icon className="size-3.5" /> {theme.tag}
          </span>
          <Badge
            tone={enrolled ? (enrolled.passed ? 'success' : 'primary') : 'neutral'}
            className="border border-white/25 bg-black/25 text-white backdrop-blur-md"
          >
            {enrolled
              ? enrolled.passed
                ? 'Đã hoàn thành'
                : 'Đang học'
              : DIFFICULTY_SHORT[course.difficultyLevel]}
          </Badge>
        </div>

        <div className="relative flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white/90">
            <UserCheck className="size-3.5" /> {course.teacherName ?? 'Giảng viên IELTS'}
          </span>
          <span className="rounded-lg bg-white/20 px-2 py-0.5 text-[11px] font-bold backdrop-blur-md">
            {DIFFICULTY_SHORT[course.difficultyLevel]}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="line-clamp-2 text-lg font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
            {course.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {course.description}
          </p>
        </div>

        <div className="mt-5 space-y-3.5 border-t pt-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-muted/70 px-2.5 py-1">
              <Clock className="size-3.5 text-primary" /> {course.estimatedDuration} giờ
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-muted/70 px-2.5 py-1">
              <GraduationCap className="size-3.5 text-success" /> Đạt từ {passLabel}
            </span>
          </div>

          {enrolled && (
            <div>
              <div className="mb-1.5 flex justify-between text-xs font-semibold">
                <span className="text-muted-foreground">Tiến độ hoàn thành</span>
                <span className="font-bold text-primary">
                  {Math.round(enrolled.progressPercentage)}%
                </span>
              </div>
              <ProgressBar value={enrolled.progressPercentage} />
            </div>
          )}

          <Button
            variant={enrolled ? 'lavender' : 'primary'}
            className="w-full justify-between px-4"
            asChild
          >
            <Link to={`/courses/${course.id}`}>
              <span>{enrolled ? 'Tiếp tục học ngay' : 'Xem chi tiết & Đăng ký'}</span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  )
}
