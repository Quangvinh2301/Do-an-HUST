package com.hust.ielts.repository;

import com.hust.ielts.entity.Question;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface QuestionRepository extends JpaRepository<Question, UUID> {
    List<Question> findByExerciseIdOrderByOrderingAsc(UUID exerciseId);

    long countByExerciseId(UUID exerciseId);

    @Query("SELECT q.exercise.id, COUNT(q) FROM Question q WHERE q.exercise.id IN :exerciseIds GROUP BY q.exercise.id")
    List<Object[]> countGroupedByExerciseIdIn(@Param("exerciseIds") Collection<UUID> exerciseIds);
}
