package com.hust.ielts.repository;

import com.hust.ielts.entity.Enrollment;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EnrollmentRepository extends JpaRepository<Enrollment, UUID> {
    Optional<Enrollment> findByUserIdAndCourseId(UUID userId, UUID courseId);

    List<Enrollment> findByCourseId(UUID courseId);

    List<Enrollment> findByCourseIdIn(Collection<UUID> courseIds);

    List<Enrollment> findByUserIdOrderByEnrollmentDateDesc(UUID userId);

    boolean existsByUserIdAndCourseId(UUID userId, UUID courseId);

    long countByCourseId(UUID courseId);
}
