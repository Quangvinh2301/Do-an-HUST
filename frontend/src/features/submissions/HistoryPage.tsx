import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, RotateCcw } from 'lucide-react'
import { PageTitle } from '@/components/PageHeading'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states'
import { errorMessage } from '@/lib/api'
import { estimateBand, formatBand } from '@/lib/band'
import { useMySubmissions } from '@/lib/queries'
import type { SkillType } from '@/lib/types'
import { EXERCISE_TYPE_LABEL, formatDateTime, SKILL_LABEL } from '@/lib/utils'

export function HistoryPage() {
  const { data, isLoading, error, refetch } = useMySubmissions()
  const [skillFilter, setSkillFilter] = useState<SkillType | ''>('')

  const list = (data ?? []).filter((s) => !skillFilter || s.skillType === skillFilter)

  const skillAvg = (skill: SkillType) => {
    const items = (data ?? []).filter((s) => s.skillType === skill)
    if (!items.length) return null
    const bands = items.map((s) =>
      s.aiScore ?? (s.maxScore ? estimateBand(s.score ?? 0, s.maxScore) : 0),
    )
    const avg = bands.reduce((a, b) => a + b, 0) / bands.length
    return Math.round(avg * 2) / 2
  }

  return (
    <div className="space-y-6">
      <PageTitle
        title="Tiến độ & Lịch sử làm bài"
        subtitle="Theo dõi sự cải thiện Band điểm qua từng kỹ năng và xem lại các bài đã nộp."
        actions={
          <Select
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value as SkillType | '')}
            aria-label="Lọc theo kỹ năng"
          >
            <option value="">Tất cả kỹ năng</option>
            {(['LISTENING', 'READING', 'WRITING', 'SPEAKING'] as SkillType[]).map((sk) => (
              <option key={sk} value={sk}>
                {SKILL_LABEL[sk]}
              </option>
            ))}
          </Select>
        }
      />

      {/* Band summary across 4 skills */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(['LISTENING', 'READING', 'WRITING', 'SPEAKING'] as SkillType[]).map((sk) => {
          const avg = skillAvg(sk)
          return (
            <div key={sk} className="card p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {SKILL_LABEL[sk]}
              </p>
              <p className="mt-2 text-3xl font-extrabold text-primary">
                {avg !== null ? formatBand(avg) : '—'}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">Band ước lượng trung bình</p>
            </div>
          )
        })}
      </div>

      {isLoading ? (
        <Skeleton className="h-64" />
      ) : error ? (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      ) : !list.length ? (
        <EmptyState
          title="Chưa có lượt nộp bài nào"
          description="Hoàn thành một bài luyện Listening, Reading, Writing hoặc Speaking để xem phân tích chi tiết."
          action={
            <Button asChild>
              <Link to="/">Về bảng điều khiển</Link>
            </Button>
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Bài luyện tập</th>
                  <th className="px-4 py-3.5 font-semibold">Kỹ năng</th>
                  <th className="px-4 py-3.5 font-semibold">Điểm / Band</th>
                  <th className="px-4 py-3.5 font-semibold">Thời gian nộp</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {list.map((sub) => {
                  const band =
                    sub.aiScore ??
                    (sub.maxScore ? estimateBand(sub.score ?? 0, sub.maxScore) : null)
                  return (
                    <tr key={sub.id} className="hover:bg-muted/25">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-foreground">{sub.exerciseTitle}</p>
                        <p className="text-xs text-muted-foreground">
                          {EXERCISE_TYPE_LABEL[sub.exerciseType]} · Lần {sub.attemptNumber}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge tone="lavender">{SKILL_LABEL[sub.skillType]}</Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <Badge tone="success">Band {formatBand(band)}</Badge>
                          {sub.gradingMethod === 'AUTO' && sub.maxScore !== null && (
                            <span className="text-xs text-muted-foreground">
                              ({sub.score}/{sub.maxScore})
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        {formatDateTime(sub.submittedAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex gap-2">
                          <Button variant="lavender" size="sm" asChild>
                            <Link to={`/submissions/${sub.id}`}>
                              <Eye /> Kết quả
                            </Link>
                          </Button>
                          <Button variant="outline" size="sm" asChild>
                            <Link to={`/run/${sub.exerciseId}`}>
                              <RotateCcw /> Làm lại
                            </Link>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
