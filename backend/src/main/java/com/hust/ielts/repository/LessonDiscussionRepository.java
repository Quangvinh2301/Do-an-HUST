package com.hust.ielts.repository;

import com.hust.ielts.entity.LessonDiscussion;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LessonDiscussionRepository extends JpaRepository<LessonDiscussion, UUID> {
    List<LessonDiscussion> findByLessonIdOrderByCreatedAtAsc(UUID lessonId);
}
