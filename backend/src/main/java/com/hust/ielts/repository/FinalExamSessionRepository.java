package com.hust.ielts.repository;

import com.hust.ielts.entity.FinalExamSession;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FinalExamSessionRepository extends JpaRepository<FinalExamSession, UUID> {
    Optional<FinalExamSession> findFirstByUserIdAndExerciseIdAndSubmittedAtIsNullOrderByStartedAtDesc(
            UUID userId, UUID exerciseId);
}
