package com.hust.ielts.repository;

import com.hust.ielts.entity.PlacementAttempt;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PlacementAttemptRepository extends JpaRepository<PlacementAttempt, UUID> {
    List<PlacementAttempt> findTop10ByUserIdOrderByCreatedAtDesc(UUID userId);
}
