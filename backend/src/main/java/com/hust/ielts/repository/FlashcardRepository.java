package com.hust.ielts.repository;

import com.hust.ielts.entity.Flashcard;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FlashcardRepository extends JpaRepository<Flashcard, UUID> {

    List<Flashcard> findByDeckIdOrderByOrderingAscCreatedAtAsc(UUID deckId);

    long countByDeckId(UUID deckId);
}
