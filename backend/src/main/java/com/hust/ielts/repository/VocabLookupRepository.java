package com.hust.ielts.repository;

import com.hust.ielts.entity.VocabLookup;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VocabLookupRepository extends JpaRepository<VocabLookup, UUID> {

    Optional<VocabLookup> findFirstByUser_IdAndNormalizedTermAndLastLookedUpAtBetweenOrderByLastLookedUpAtDesc(
            UUID userId, String normalizedTerm, LocalDateTime start, LocalDateTime end);

    List<VocabLookup> findByUser_IdAndLastLookedUpAtBetweenOrderByLastLookedUpAtDesc(
            UUID userId, LocalDateTime start, LocalDateTime end);

    List<VocabLookup> findByUser_IdAndStudySessionIdOrderByLastLookedUpAtDesc(
            UUID userId, UUID studySessionId);

    Optional<VocabLookup> findByIdAndUser_Id(UUID id, UUID userId);
}
