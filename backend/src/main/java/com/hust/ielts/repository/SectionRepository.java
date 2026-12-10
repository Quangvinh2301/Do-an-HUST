package com.hust.ielts.repository;

import com.hust.ielts.entity.Section;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SectionRepository extends JpaRepository<Section, UUID> {
    List<Section> findByCourseIdOrderByOrderingAsc(UUID courseId);
}
