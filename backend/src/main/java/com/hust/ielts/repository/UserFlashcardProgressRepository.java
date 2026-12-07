package com.hust.ielts.repository;

import com.hust.ielts.entity.UserFlashcardProgress;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserFlashcardProgressRepository extends JpaRepository<UserFlashcardProgress, UUID> {

    Optional<UserFlashcardProgress> findByUserIdAndFlashcardId(UUID userId, UUID flashcardId);

    List<UserFlashcardProgress> findByUserIdAndFlashcardDeckId(UUID userId, UUID deckId);

    long countByUserIdAndFlashcardDeckIdAndReviewCountGreaterThan(UUID userId, UUID deckId, int minCount);
}
