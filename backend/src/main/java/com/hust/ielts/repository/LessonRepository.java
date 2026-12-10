package com.hust.ielts.repository;

import com.hust.ielts.entity.Lesson;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LessonRepository extends JpaRepository<Lesson, UUID> {
    List<Lesson> findBySectionIdOrderByOrderingAsc(UUID sectionId);

    List<Lesson> findBySectionCourseIdOrderBySectionOrderingAscOrderingAsc(UUID courseId);

    long countBySectionCourseId(UUID courseId);
}
