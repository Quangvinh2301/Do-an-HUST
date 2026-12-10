import { EmptyState } from '@/components/ui/states'
import { CoursePageHeader } from '@/layouts/CourseLayout'
import { useCourseContext } from '@/layouts/courseContext'
import { useExercises } from '@/lib/queries'
import { ChapterAccordionList } from './ChapterAccordionList'

export function SyllabusPage() {
  const { course, section } = useCourseContext()
  const exercises = useExercises({ courseId: course.id })

  return (
    <div>
      <CoursePageHeader title="Bài học & Lộ trình chương" />

      {!course.sections.length ? (
        <EmptyState title="Khóa học này chưa có chương hoặc bài học nào." />
      ) : (
        <ChapterAccordionList
          course={course}
          exercises={exercises.data}
          defaultExpandedIds={[section.id]}
          enrolled={true}
        />
      )}
    </div>
  )
}
