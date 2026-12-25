package com.hust.ielts.repository;

import com.hust.ielts.entity.CourseReview;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CourseReviewRepository extends JpaRepository<CourseReview, UUID> {
    List<CourseReview> findByCourseIdOrderByCreatedAtDesc(UUID courseId);
    List<CourseReview> findTop6ByOrderByRatingDescCreatedAtDesc();
    Optional<CourseReview> findByCourseIdAndUserId(UUID courseId, UUID userId);
    long countByCourseId(UUID courseId);

    @Query("SELECT COALESCE(AVG(r.rating), 0) FROM CourseReview r WHERE r.course.id = :courseId")
    double averageRatingByCourseId(@Param("courseId") UUID courseId);
}
