package com.hust.ielts.repository;

import com.hust.ielts.entity.UserSubmission;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserSubmissionRepository extends JpaRepository<UserSubmission, UUID> {
    List<UserSubmission> findByUserIdAndExerciseIdOrderByAttemptNumberDesc(UUID userId, UUID exerciseId);

    List<UserSubmission> findByUserIdOrderByCreatedAtDesc(UUID userId);

    long countByUserIdAndExerciseId(UUID userId, UUID exerciseId);
}
