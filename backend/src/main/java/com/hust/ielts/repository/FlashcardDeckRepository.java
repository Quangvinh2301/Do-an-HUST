package com.hust.ielts.repository;

import com.hust.ielts.entity.FlashcardDeck;
import com.hust.ielts.enums.DeckScope;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FlashcardDeckRepository extends JpaRepository<FlashcardDeck, UUID> {

    List<FlashcardDeck> findByScopeAndPublishedTrueOrderByOrderingAscCreatedAtDesc(DeckScope scope);

    List<FlashcardDeck> findByOwnerIdAndScopeOrderByCreatedAtDesc(UUID ownerId, DeckScope scope);

    List<FlashcardDeck> findByCourseIdAndPublishedTrueOrderByOrderingAsc(UUID courseId);

    List<FlashcardDeck> findByCourseIdOrderByOrderingAsc(UUID courseId);

    List<FlashcardDeck> findByOwnerIdAndScopeInOrderByCreatedAtDesc(UUID ownerId, Collection<DeckScope> scopes);

    List<FlashcardDeck> findByScopeInOrderByCreatedAtDesc(Collection<DeckScope> scopes);
}
