package com.hust.ielts.repository;

import com.hust.ielts.entity.StudySession;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudySessionRepository extends JpaRepository<StudySession, UUID> {
}
