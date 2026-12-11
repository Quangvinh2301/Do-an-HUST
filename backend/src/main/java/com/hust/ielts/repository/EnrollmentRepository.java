package com.hust.ielts.repository;

import com.hust.ielts.entity.Enrollment;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EnrollmentRepository extends JpaRepository<Enrollment, UUID> {
    Optional<Enrollment> findByUserIdAndCourseId(UUID userId, UUID courseId);

    List<Enrollment> findByUserIdOrderByEnrollmentDateDesc(UUID userId);

    List<Enrollment> findByCourseIdOrderByEnrollmentDateDesc(UUID courseId);

    boolean existsByUserIdAndCourseId(UUID userId, UUID courseId);
}
