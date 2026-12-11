package com.hust.ielts.repository;

import com.hust.ielts.entity.Exercise;
import com.hust.ielts.enums.ExerciseType;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface ExerciseRepository extends JpaRepository<Exercise, UUID>, JpaSpecificationExecutor<Exercise> {
    List<Exercise> findByLessonIdOrderByOrderingAsc(UUID lessonId);

    List<Exercise> findByCourseIdAndExerciseTypeOrderByOrderingAsc(UUID courseId, ExerciseType exerciseType);

    List<Exercise> findByLessonSectionIdOrderByOrderingAsc(UUID sectionId);

    List<Exercise> findByDueDateBetween(LocalDateTime from, LocalDateTime to);
}
