import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  Award,
  Clock,
  Crown,
  GraduationCap,
  Layers,
  QrCode,
  Star,
  UserCheck,
} from 'lucide-react'
import { ChapterAccordionList } from '@/features/learning/ChapterAccordionList'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/input'
import { SpotlightCard } from '@/components/ui/MotionReveal'
import { NeuralAuroraCanvas } from '@/components/ui/NeuralAuroraCanvas'
import { ProgressBar } from '@/components/ui/progress'
import { ErrorState, PageLoader } from '@/components/ui/states'
import { TiltStage3D } from '@/components/ui/TiltStage3D'
import { api, errorMessage } from '@/lib/api'
import {
  useCourseDetail,
  useCourseReviews,
  useEnrollCourse,
  useExercises,
} from '@/lib/queries'
import { formatBand } from '@/lib/band'
import { DIFFICULTY_LABEL, formatDateSlash, formatVnd } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/stores/toast'

export function CourseDetailPage() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const { data: course, isLoading, error, refetch } = useCourseDetail(courseId)
  const exercises = useExercises({ courseId })
  const reviewsQuery = useCourseReviews(courseId)
  const enroll = useEnrollCourse()

  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)
  const [issuingCert, setIssuingCert] = useState(false)

  if (isLoading) return <PageLoader />
  if (error || !course) {
    return <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
  }

  const firstSection = course.sections[0]
  const totalLessons = course.sections.reduce((n, s) => n + s.lessons.length, 0)
  const priceVnd = course.priceVnd ?? 0
  const hasProOrVip = user?.planTier === 'PRO' || user?.planTier === 'VIP'
  const requiresPayment = priceVnd > 0 && !hasProOrVip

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

  const handleIssueCert = async () => {
    setIssuingCert(true)
    try {
      const cert = await api.issueCourseCertificate(course.id)
      qc.invalidateQueries({ queryKey: ['my-certificates'] })
      toast.success(`Đã cấp chứng chỉ ${cert.certificateCode}!`)
      navigate('/certificates')
    } catch (err) {
      toast.error('Chưa đủ điều kiện cấp chứng chỉ', errorMessage(err))
    } finally {
      setIssuingCert(false)
    }
  }

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmittingReview(true)
    try {
      await api.upsertCourseReview(course.id, { rating, comment: comment.trim() })
      setComment('')
      qc.invalidateQueries({ queryKey: ['course-reviews', course.id] })
      toast.success('Cảm ơn bạn đã gửi đánh giá khóa học!')
    } catch (err) {
      toast.error('Không thể gửi đánh giá', errorMessage(err))
    } finally {
      setSubmittingReview(false)
    }
  }

  const reviews = reviewsQuery.data

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link to="/courses">
          <ArrowLeft /> Quay lại danh sách khóa học
        </Link>
      </Button>

      <div className="bento-hero-blue animate-fade-up p-6 lg:p-8">
        <NeuralAuroraCanvas variant="dark" density={18} className="opacity-80" />
        <div className="animate-aurora-a pointer-events-none absolute -right-14 -top-14 size-64 rounded-full bg-sky-300/25 blur-3xl" />
        <div className="animate-aurora-b pointer-events-none absolute -bottom-16 left-1/3 size-56 rounded-full bg-emerald-300/20 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-3 py-0.5 text-xs font-bold text-white backdrop-blur-md">
                {DIFFICULTY_LABEL[course.difficultyLevel]}
              </span>
              {course.enrolled && (
                <span className="inline-flex items-center rounded-full bg-emerald-400/25 px-3 py-0.5 text-xs font-bold text-emerald-100 backdrop-blur-md">
                  ✓ Đã đăng ký
                </span>
              )}
              {reviews && reviews.totalReviews > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/25 px-2.5 py-0.5 text-xs font-bold text-amber-200 backdrop-blur-md">
                  <Star className="size-3.5 fill-amber-300 text-amber-300" />
                  {reviews.averageRating.toFixed(1)} ({reviews.totalReviews} đánh giá)
                </span>
              )}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white lg:text-3xl">{course.title}</h1>
            <p className="text-sm leading-relaxed text-blue-100/90">{course.description}</p>
            <div className="flex flex-wrap gap-2.5 pt-2 text-xs font-semibold text-white/95">
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 backdrop-blur-md">
                <UserCheck className="size-3.5 text-sky-200" /> GV: {course.teacherName}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 backdrop-blur-md">
                <Layers className="size-3.5 text-emerald-200" /> {course.sections.length} giai đoạn ·{' '}
                {totalLessons} bài học
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 backdrop-blur-md">
                <Clock className="size-3.5 text-amber-200" /> {course.estimatedDuration} giờ
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 backdrop-blur-md">
                <GraduationCap className="size-3.5 text-cyan-200" />{' '}
                {course.passThreshold > 9
                  ? `Đạt từ ${Math.round(course.passThreshold)}%`
                  : `Đạt từ Band ${formatBand(course.passThreshold)}`}
              </span>
            </div>
          </div>

          <TiltStage3D maxTilt={4} className="shrink-0 rounded-3xl lg:w-80">
            <div className="beam-card">
              <div className="beam-card-inner flex flex-col gap-3 p-5 text-foreground">
                {course.enrolled && course.enrollment ? (
                  <>
                    <div className="flex items-center justify-between text-sm font-bold">
                      <span>Tiến độ khóa học</span>
                      <span className="text-gradient text-base font-extrabold">{course.enrollment.progressPercentage}%</span>
                    </div>
                    <ProgressBar value={course.enrollment.progressPercentage} />
                    {firstSection && (
                      <Button className="mt-1 w-full" asChild>
                        <Link to={`/learn/${course.id}/${firstSection.id}/overview`}>
                          Vào không gian học tập
                        </Link>
                      </Button>
                    )}
                    {(course.enrollment.passed || course.enrollment.progressPercentage >= 80) && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        loading={issuingCert}
                        onClick={handleIssueCert}
                      >
                        <Award className="size-4" /> Nhận / Xem Chứng chỉ PDF
                      </Button>
                    )}
                  </>
                ) : requiresPayment ? (
                  <>
                    <div className="flex items-baseline gap-2">
                      <span className="text-gradient text-2xl font-extrabold">
                        {formatVnd(priceVnd)}
                      </span>
                      {(course.originalPriceVnd ?? 0) > priceVnd && (
                        <span className="text-xs text-muted-foreground line-through">
                          {formatVnd(course.originalPriceVnd)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Thanh toán 1 lần qua VietQR (hỗ trợ mã giảm giá <strong>HUST2026</strong>) hoặc nâng cấp Pro/VIP để mở khóa toàn bộ 8 khóa học.
                    </p>
                    <Button className="w-full" asChild>
                      <Link to={`/checkout?courseId=${course.id}`}>
                        <QrCode className="size-4" /> Mua khóa học qua VietQR
                      </Link>
                    </Button>
                    <Button variant="outline" size="sm" className="w-full" asChild>
                      <Link to="/pricing">
                        <Crown className="size-4" /> Nâng cấp Pro (mở cả 8 khóa)
                      </Link>
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold">
                        {hasProOrVip && priceVnd > 0
                          ? `Đặc quyền gói ${user?.planTier}`
                          : 'Khóa học miễn phí'}
                      </p>
                      <Badge tone="success-soft">0đ</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Ghi danh ngay để mở khóa toàn bộ bài giảng tương tác, Flashcard và đề thi thử.
                    </p>
                    <Button className="w-full" loading={enroll.isPending} onClick={handleEnroll}>
                      Đăng ký học ngay
                    </Button>
                  </>
                )}
              </div>
            </div>
          </TiltStage3D>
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
              toast.info(
                requiresPayment
                  ? 'Vui lòng thanh toán khóa học qua VietQR để mở khóa bài học.'
                  : 'Vui lòng bấm đăng ký khóa học để bắt đầu vào học.',
              )
            }
          />
        )}
      </div>

      {/* Course Reviews Section */}
      <SpotlightCard className="space-y-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">
            Đánh giá từ học viên ({reviews?.totalReviews ?? 0})
          </h2>
          {reviews && reviews.totalReviews > 0 && (
            <div className="flex items-center gap-1.5 text-sm font-bold text-amber-600">
              <Star className="size-4 fill-amber-400 text-amber-400" />
              {reviews.averageRating.toFixed(1)} / 5.0
            </div>
          )}
        </div>

        <form onSubmit={handleSubmitReview} className="space-y-3 rounded-2xl bg-muted/35 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-foreground">Đánh giá của bạn:</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-0.5 transition-transform hover:scale-110"
                  aria-label={`${star} sao`}
                >
                  <Star
                    className={`size-5 ${
                      star <= rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-muted-foreground/40'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
          <Textarea
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Chia sẻ trải nghiệm học tập, chất lượng bài giảng hoặc chấm bài AI..."
          />
          <div className="flex justify-end">
            <Button type="submit" size="sm" loading={submittingReview}>
              {reviews?.myReview ? 'Cập nhật đánh giá' : 'Gửi đánh giá'}
            </Button>
          </div>
        </form>

        <div className="space-y-3">
          {(reviews?.reviews ?? []).length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Chưa có đánh giá nào cho khóa học này.
            </p>
          ) : (
            (reviews?.reviews ?? []).map((r) => (
              <div key={r.id} className="flex items-start gap-3 rounded-xl border p-4">
                <Avatar name={r.userFullName} src={r.userAvatarUrl} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold">{r.userFullName}</span>
                    <span className="text-[11px] text-muted-foreground">
                      {formatDateSlash(r.createdAt)}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-0.5">
                    {Array.from({ length: r.rating }).map((_, idx) => (
                      <Star key={idx} className="size-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  {r.comment && (
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {r.comment}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </SpotlightCard>
    </div>
  )
}
