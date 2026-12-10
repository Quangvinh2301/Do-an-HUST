import { useOutletContext } from 'react-router-dom'
import type { CourseDetail, SectionWithLessons } from '@/lib/types'

export interface CourseContext {
  course: CourseDetail
  section: SectionWithLessons
}

export function useCourseContext() {
  return useOutletContext<CourseContext>()
}
