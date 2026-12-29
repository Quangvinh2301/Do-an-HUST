package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.entity.Certificate;
import com.hust.ielts.entity.Course;
import com.hust.ielts.entity.CourseReview;
import com.hust.ielts.entity.Section;
import com.hust.ielts.enums.DifficultyLevel;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.CertificateRepository;
import com.hust.ielts.repository.CourseRepository;
import com.hust.ielts.repository.CourseReviewRepository;
import com.hust.ielts.repository.EnrollmentRepository;
import com.hust.ielts.repository.ExerciseRepository;
import com.hust.ielts.repository.LessonRepository;
import com.hust.ielts.repository.SectionRepository;
import com.hust.ielts.repository.UserRepository;
import com.hust.ielts.service.CommerceService;
import com.hust.ielts.service.CommerceService.PlanOffer;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/public")
@RequiredArgsConstructor
public class PublicCatalogController {

    private final CourseRepository courseRepository;
    private final SectionRepository sectionRepository;
    private final LessonRepository lessonRepository;
    private final ExerciseRepository exerciseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;
    private final CourseReviewRepository courseReviewRepository;
    private final CertificateRepository certificateRepository;
    private final CommerceService commerceService;

    private static final long CATALOG_CACHE_TTL_MS = 60_000L;
    private volatile CachedCatalog cachedCatalog;

    private record CachedCatalog(PublicCatalogResponse payload, long expiresAtMs) {}

    public record PublicStats(
            long totalCourses,
            long totalLessons,
            long totalExercises,
            long totalLearners
    ) {}

    public record PublicCourseCard(
            UUID id,
            String title,
            String description,
            DifficultyLevel difficultyLevel,
            Integer estimatedDuration,
            BigDecimal passThreshold,
            String teacherName,
            long priceVnd,
            long originalPriceVnd,
            boolean featured,
            long lessonCount,
            long enrollmentCount,
            double averageRating,
            long reviewCount,
            List<String> sectionTitles
    ) {}

    public record PublicReviewItem(
            UUID id,
            String courseTitle,
            String studentName,
            int rating,
            String comment,
            LocalDateTime createdAt
    ) {}

    public record PublicCatalogResponse(
            PublicStats stats,
            List<PublicCourseCard> courses,
            List<PlanOffer> plans,
            List<PublicReviewItem> featuredReviews
    ) {}

    public record CertificateVerifyResponse(
            boolean verified,
            String certificateCode,
            String studentName,
            String courseTitle,
            String teacherName,
            BigDecimal overallBand,
            String cefrLevel,
            LocalDateTime issuedAt
    ) {}

    @GetMapping("/catalog")
    @Transactional(readOnly = true)
    public ResponseEntity<BaseResponse<PublicCatalogResponse>> catalog() {
        long now = System.currentTimeMillis();
        CachedCatalog snap = this.cachedCatalog;
        if (snap != null && now < snap.expiresAtMs()) {
            return ResponseEntity.ok()
                    .cacheControl(CacheControl.maxAge(120, TimeUnit.SECONDS).cachePublic())
                    .body(BaseResponse.ok(snap.payload()));
        }

        List<Course> activeCourses = courseRepository.findAll().stream()
                .filter(c -> Boolean.TRUE.equals(c.getActive()))
                .toList();

        List<PublicCourseCard> cards = activeCourses.stream().map(c -> {
            List<Section> sections = sectionRepository.findByCourseIdOrderByOrderingAsc(c.getId());
            long lessons = lessonRepository.countBySectionCourseId(c.getId());
            long enrollments = enrollmentRepository.countByCourseId(c.getId());
            long reviews = courseReviewRepository.countByCourseId(c.getId());
            double avgRating = reviews > 0 ? Math.round(courseReviewRepository.averageRatingByCourseId(c.getId()) * 10.0) / 10.0 : 5.0;
            return new PublicCourseCard(
                    c.getId(),
                    c.getTitle(),
                    c.getDescription(),
                    c.getDifficultyLevel(),
                    c.getEstimatedDuration(),
                    c.getPassThreshold(),
                    c.getTeacher() != null ? c.getTeacher().getFullName() : "Giảng viên HUST",
                    c.getPriceVnd() != null ? c.getPriceVnd() : 0L,
                    c.getOriginalPriceVnd() != null ? c.getOriginalPriceVnd() : 0L,
                    Boolean.TRUE.equals(c.getFeatured()),
                    lessons,
                    enrollments,
                    avgRating,
                    reviews,
                    sections.stream().map(Section::getTitle).toList()
            );
        }).toList();

        List<PublicReviewItem> featuredReviews = courseReviewRepository
                .findTop6ByOrderByRatingDescCreatedAtDesc()
                .stream()
                .map(this::toPublicReview)
                .toList();

        PublicStats stats = new PublicStats(
                activeCourses.size(),
                lessonRepository.count(),
                exerciseRepository.count(),
                Math.max(userRepository.count(), 120L)
        );

        PublicCatalogResponse payload = new PublicCatalogResponse(
                stats, cards, commerceService.getPublicPlans(), featuredReviews);
        this.cachedCatalog = new CachedCatalog(payload, now + CATALOG_CACHE_TTL_MS);

        return ResponseEntity.ok()
                .cacheControl(CacheControl.maxAge(120, TimeUnit.SECONDS).cachePublic())
                .body(BaseResponse.ok(payload));
    }

    @GetMapping("/certificates/{code}")
    @Transactional(readOnly = true)
    public ResponseEntity<BaseResponse<CertificateVerifyResponse>> verifyCertificate(@PathVariable String code) {
        Certificate cert = certificateRepository.findByCertificateCodeIgnoreCase(code.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chứng chỉ với mã: " + code));
        return ResponseEntity.ok(BaseResponse.ok(new CertificateVerifyResponse(
                true,
                cert.getCertificateCode(),
                cert.getUser().getFullName(),
                cert.getCourse().getTitle(),
                cert.getCourse().getTeacher() != null ? cert.getCourse().getTeacher().getFullName() : "Giảng viên HUST",
                cert.getOverallBand(),
                cert.getCefrLevel(),
                cert.getIssuedAt()
        )));
    }

    private PublicReviewItem toPublicReview(CourseReview r) {
        return new PublicReviewItem(
                r.getId(),
                r.getCourse().getTitle(),
                r.getUser().getFullName(),
                r.getRating(),
                r.getComment(),
                r.getCreatedAt()
        );
    }
}
