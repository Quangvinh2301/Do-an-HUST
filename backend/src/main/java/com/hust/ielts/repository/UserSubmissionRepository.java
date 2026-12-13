package com.hust.ielts.repository;

import com.hust.ielts.entity.UserSubmission;
import com.hust.ielts.enums.SubmissionStatus;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserSubmissionRepository extends JpaRepository<UserSubmission, UUID> {
    List<UserSubmission> findByUserIdAndExerciseIdOrderByAttemptNumberDesc(UUID userId, UUID exerciseId);

    List<UserSubmission> findByUserIdAndExerciseIdIn(UUID userId, Collection<UUID> exerciseIds);

    List<UserSubmission> findByUserIdOrderByCreatedAtDesc(UUID userId);

    long countByUserIdAndExerciseId(UUID userId, UUID exerciseId);

    long countByUserIdAndExerciseIdAndStatusNot(UUID userId, UUID exerciseId, SubmissionStatus status);

    @Query("""
            SELECT s FROM UserSubmission s
            JOIN FETCH s.user u
            JOIN FETCH s.exercise ex
            JOIN FETCH ex.course c
            WHERE c.id IN :courseIds
            ORDER BY s.createdAt DESC
            """)
    List<UserSubmission> findByCourseIdInWithDetailsOrderByCreatedAtDesc(@Param("courseIds") Collection<UUID> courseIds);
}
