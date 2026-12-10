package com.hust.ielts.repository;

import com.hust.ielts.entity.AttentionEvent;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AttentionEventRepository extends JpaRepository<AttentionEvent, UUID> {
}
