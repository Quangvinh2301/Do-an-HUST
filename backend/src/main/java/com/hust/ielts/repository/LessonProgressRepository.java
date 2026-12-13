package com.hust.ielts.repository;

import com.hust.ielts.entity.LessonProgress;
import com.hust.ielts.enums.LessonProgressStatus;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LessonProgressRepository extends JpaRepository<LessonProgress, UUID> {
    Optional<LessonProgress> findByUserIdAndLessonId(UUID userId, UUID lessonId);

    List<LessonProgress> findByUserId(UUID userId);

    List<LessonProgress> findByUserIdAndLessonIdIn(UUID userId, Collection<UUID> lessonIds);

    long countByUserIdAndLessonSectionCourseIdAndStatus(UUID userId, UUID courseId, LessonProgressStatus status);
}
