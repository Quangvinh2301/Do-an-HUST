import { useState } from 'react'
import { ExerciseHorizontalCard } from '@/components/ExerciseHorizontalCard'
import { Pagination } from '@/components/ui/pagination'
import { Select } from '@/components/ui/select'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states'
import { CoursePageHeader } from '@/layouts/CourseLayout'
import { useCourseContext } from '@/layouts/courseContext'
import { errorMessage } from '@/lib/api'
import { useExercises, useSectionExercises } from '@/lib/queries'
import type { SkillType } from '@/lib/types'
import { SKILL_LABEL } from '@/lib/utils'

const PAGE_SIZE = 8

export function ExercisesPage() {
  const { course, section } = useCourseContext()
  const secEx = useSectionExercises(section.id)
  const courseEx = useExercises({ courseId: course.id })
  const [skill, setSkill] = useState<SkillType | ''>('')
  const [page, setPage] = useState(1)

  const rawList =
    (secEx.data && secEx.data.length > 0 ? secEx.data : courseEx.data) ?? []
  const filtered = rawList
    .filter((e) => e.exerciseType !== 'FINAL_EXAM')
    .filter((e) => !skill || e.skillType === skill)

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  return (
    <div>
      <CoursePageHeader title="Bài luyện tập & Quiz">
        <Select
          value={skill}
          onChange={(e) => {
            setSkill(e.target.value as SkillType | '')
            setPage(1)
          }}
          aria-label="Lọc theo kỹ năng"
        >
          <option value="">Tất cả 4 kỹ năng</option>
          {(['LISTENING', 'READING', 'WRITING', 'SPEAKING'] as SkillType[]).map((sk) => (
            <option key={sk} value={sk}>
              {SKILL_LABEL[sk]}
            </option>
          ))}
        </Select>
      </CoursePageHeader>

      {secEx.isLoading ? (
        <div className="grid gap-3.5 md:grid-cols-2">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : secEx.error ? (
        <ErrorState message={errorMessage(secEx.error)} onRetry={() => secEx.refetch()} />
      ) : !paged.length ? (
        <EmptyState title="Chưa có bài luyện phù hợp với bộ lọc." />
      ) : (
        <>
          <div className="grid gap-3.5 md:grid-cols-2">
            {paged.map((ex) => (
              <ExerciseHorizontalCard key={ex.id} exercise={ex} />
            ))}
          </div>
          <Pagination
            page={safePage}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  )
}
