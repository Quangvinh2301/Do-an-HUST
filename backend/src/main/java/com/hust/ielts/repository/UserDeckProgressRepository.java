package com.hust.ielts.repository;

import com.hust.ielts.entity.UserDeckProgress;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserDeckProgressRepository extends JpaRepository<UserDeckProgress, UUID> {

    Optional<UserDeckProgress> findByUserIdAndDeckId(UUID userId, UUID deckId);

    List<UserDeckProgress> findByUserIdAndDeckIdIn(UUID userId, Collection<UUID> deckIds);

    long countByUserIdAndDeckIdInAndCompletedTrue(UUID userId, Collection<UUID> deckIds);
}
