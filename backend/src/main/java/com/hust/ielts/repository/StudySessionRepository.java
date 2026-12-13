package com.hust.ielts.repository;

import com.hust.ielts.entity.StudySession;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface StudySessionRepository extends JpaRepository<StudySession, UUID> {
    Optional<StudySession> findFirstBySubmissionIdOrderByCreatedAtDesc(UUID submissionId);

    List<StudySession> findByUserIdOrderByStartedAtDesc(UUID userId);

    @Query("""
            SELECT s FROM StudySession s
            JOIN FETCH s.user u
            LEFT JOIN FETCH s.lesson l
            LEFT JOIN FETCH l.section sec
            LEFT JOIN FETCH sec.course lc
            LEFT JOIN FETCH s.submission sub
            LEFT JOIN FETCH sub.exercise ex
            LEFT JOIN FETCH ex.course ec
            ORDER BY s.startedAt DESC
            """)
    List<StudySession> findAllWithDetailsOrderByStartedAtDesc();
}
