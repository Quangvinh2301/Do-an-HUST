package com.hust.ielts.repository;

import com.hust.ielts.entity.QuestionGroup;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QuestionGroupRepository extends JpaRepository<QuestionGroup, UUID> {
    List<QuestionGroup> findByExerciseIdOrderByOrderingAsc(UUID exerciseId);
}
