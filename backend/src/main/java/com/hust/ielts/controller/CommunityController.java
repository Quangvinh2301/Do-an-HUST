package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.entity.Certificate;
import com.hust.ielts.entity.Course;
import com.hust.ielts.entity.CourseReview;
import com.hust.ielts.entity.Enrollment;
import com.hust.ielts.entity.Lesson;
import com.hust.ielts.entity.LessonDiscussion;
import com.hust.ielts.entity.PlacementAttempt;
import com.hust.ielts.entity.User;
import com.hust.ielts.enums.DifficultyLevel;
import com.hust.ielts.enums.NotificationType;
import com.hust.ielts.enums.Role;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.CertificateRepository;
import com.hust.ielts.repository.CourseRepository;
import com.hust.ielts.repository.CourseReviewRepository;
import com.hust.ielts.repository.EnrollmentRepository;
import com.hust.ielts.repository.LessonDiscussionRepository;
import com.hust.ielts.repository.LessonRepository;
import com.hust.ielts.repository.PlacementAttemptRepository;
import com.hust.ielts.repository.UserRepository;
import com.hust.ielts.service.NotificationService;
import com.hust.ielts.service.NotificationService.NotificationItem;
import com.hust.ielts.service.NotificationService.NotificationListResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class CommunityController {

    private final NotificationService notificationService;
    private final CourseRepository courseRepository;
    private final CourseReviewRepository courseReviewRepository;
    private final LessonRepository lessonRepository;
    private final LessonDiscussionRepository lessonDiscussionRepository;
    private final CertificateRepository certificateRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final PlacementAttemptRepository placementAttemptRepository;
    private final UserRepository userRepository;

    public record ReviewRequest(@NotNull @Min(1) @Max(5) Integer rating, @Size(max = 2000) String comment) {}

    public record ReviewItem(
            UUID id,
            UUID userId,
            String userFullName,
            String userAvatarUrl,
            int rating,
            String comment,
            LocalDateTime createdAt
    ) {}

    public record CourseReviewsResponse(
            double averageRating,
            long totalReviews,
            ReviewItem myReview,
            List<ReviewItem> reviews
    ) {}

    public record DiscussionRequest(UUID parentId, @NotBlank @Size(max = 3000) String content) {}

    public record DiscussionItem(
            UUID id,
            UUID lessonId,
            UUID parentId,
            UUID userId,
            String userFullName,
            String userAvatarUrl,
            Role userRole,
            String content,
            LocalDateTime createdAt
    ) {}

    public record CertificateItem(
            UUID id,
            String certificateCode,
            UUID courseId,
            String courseTitle,
            String studentName,
            String teacherName,
            BigDecimal overallBand,
            String cefrLevel,
            LocalDateTime issuedAt
    ) {}

    public record PlacementSubmitRequest(
            @Min(0) int grammarScore,
            @Min(0) int vocabScore,
            @Min(0) int readingScore,
            @Min(0) int listeningScore,
            @Min(0) int totalCorrect,
            @Min(1) int totalQuestions,
            @NotNull @DecimalMin("0.0") @DecimalMax("9.0") BigDecimal estimatedBand,
            @NotNull DifficultyLevel recommendedLevel
    ) {}

    public record PlacementAttemptItem(
            UUID id,
            int grammarScore,
            int vocabScore,
            int readingScore,
            int listeningScore,
            int totalCorrect,
            int totalQuestions,
            BigDecimal estimatedBand,
            DifficultyLevel recommendedLevel,
            LocalDateTime createdAt
    ) {}

    // ─── Notifications ──────────────────────────────────────────────────────────

    @GetMapping("/notifications")
    public ResponseEntity<BaseResponse<NotificationListResponse>> listNotifications(
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(notificationService.listForUser(principal.getUsername())));
    }

    @PatchMapping("/notifications/{id}/read")
    public ResponseEntity<BaseResponse<NotificationItem>> markRead(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(notificationService.markRead(id, principal.getUsername())));
    }

    @PostMapping("/notifications/read-all")
    public ResponseEntity<BaseResponse<Void>> markAllRead(@AuthenticationPrincipal UserDetails principal) {
        notificationService.markAllRead(principal.getUsername());
        return ResponseEntity.ok(BaseResponse.ok(null, "Đã đánh dấu tất cả thông báo là đã đọc"));
    }

    // ─── Course Reviews ─────────────────────────────────────────────────────────

    @GetMapping("/courses/{courseId}/reviews")
    @Transactional(readOnly = true)
    public ResponseEntity<BaseResponse<CourseReviewsResponse>> getReviews(
            @PathVariable UUID courseId,
            @AuthenticationPrincipal UserDetails principal) {
        User current = principal != null
                ? userRepository.findByEmailAndActiveTrue(principal.getUsername()).orElse(null)
                : null;
        List<CourseReview> list = courseReviewRepository.findByCourseIdOrderByCreatedAtDesc(courseId);
        long total = list.size();
        double avg = total == 0 ? 0.0
                : Math.round((list.stream().mapToInt(CourseReview::getRating).average().orElse(0.0)) * 10.0) / 10.0;
        List<ReviewItem> items = list.stream().map(this::toReviewItem).toList();
        ReviewItem mine = current == null ? null : items.stream()
                .filter(i -> i.userId().equals(current.getId()))
                .findFirst()
                .orElse(null);
        return ResponseEntity.ok(BaseResponse.ok(new CourseReviewsResponse(avg, total, mine, items)));
    }

    @PostMapping("/courses/{courseId}/reviews")
    @Transactional
    public ResponseEntity<BaseResponse<ReviewItem>> upsertReview(
            @PathVariable UUID courseId,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody ReviewRequest request) {
        User user = requireUser(principal.getUsername());
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));

        CourseReview review = courseReviewRepository.findByCourseIdAndUserId(courseId, user.getId())
                .orElseGet(() -> {
                    CourseReview r = new CourseReview();
                    r.setCourse(course);
                    r.setUser(user);
                    return r;
                });
        review.setRating(request.rating());
        review.setComment(request.comment() != null ? request.comment().trim() : null);
        CourseReview saved = courseReviewRepository.save(review);
        return ResponseEntity.ok(BaseResponse.ok(toReviewItem(saved), "Cảm ơn bạn đã gửi đánh giá khóa học!"));
    }

    // ─── Lesson Discussions (Q&A) ───────────────────────────────────────────────

    @GetMapping("/lessons/{lessonId}/discussions")
    @Transactional(readOnly = true)
    public ResponseEntity<BaseResponse<List<DiscussionItem>>> listDiscussions(@PathVariable UUID lessonId) {
        List<DiscussionItem> items = lessonDiscussionRepository.findByLessonIdOrderByCreatedAtAsc(lessonId)
                .stream()
                .map(this::toDiscussionItem)
                .toList();
        return ResponseEntity.ok(BaseResponse.ok(items));
    }

    @PostMapping("/lessons/{lessonId}/discussions")
    @Transactional
    public ResponseEntity<BaseResponse<DiscussionItem>> postDiscussion(
            @PathVariable UUID lessonId,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody DiscussionRequest request) {
        User author = requireUser(principal.getUsername());
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson not found: " + lessonId));

        LessonDiscussion disc = new LessonDiscussion();
        disc.setLesson(lesson);
        disc.setUser(author);
        disc.setParentId(request.parentId());
        disc.setContent(request.content().trim());
        LessonDiscussion saved = lessonDiscussionRepository.save(disc);

        if (request.parentId() != null) {
            lessonDiscussionRepository.findById(request.parentId()).ifPresent(parent -> {
                if (!parent.getUser().getId().equals(author.getId())) {
                    notificationService.notifyUser(
                            parent.getUser(),
                            author.getFullName() + " đã trả lời câu hỏi của bạn",
                            "Tại bài học \"" + lesson.getTitle() + "\": "
                                    + (saved.getContent().length() > 110
                                    ? saved.getContent().substring(0, 110) + "..."
                                    : saved.getContent()),
                            NotificationType.DISCUSSION,
                            "/learn/" + lesson.getSection().getCourse().getId()
                                    + "/" + lesson.getSection().getId() + "/lessons/" + lesson.getId()
                    );
                }
            });
        }
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(BaseResponse.ok(toDiscussionItem(saved), "Đã gửi thảo luận"));
    }

    // ─── Certificates ───────────────────────────────────────────────────────────

    @GetMapping("/certificates/me")
    @Transactional(readOnly = true)
    public ResponseEntity<BaseResponse<List<CertificateItem>>> myCertificates(
            @AuthenticationPrincipal UserDetails principal) {
        User user = requireUser(principal.getUsername());
        List<CertificateItem> items = certificateRepository.findByUserIdOrderByIssuedAtDesc(user.getId())
                .stream()
                .map(this::toCertItem)
                .toList();
        return ResponseEntity.ok(BaseResponse.ok(items));
    }

    @PostMapping("/courses/{courseId}/certificate/issue")
    @Transactional
    public ResponseEntity<BaseResponse<CertificateItem>> issueCertificate(
            @PathVariable UUID courseId,
            @AuthenticationPrincipal UserDetails principal) {
        User student = requireUser(principal.getUsername());
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));

        Certificate existing = certificateRepository.findByUserIdAndCourseId(student.getId(), courseId).orElse(null);
        if (existing != null) {
            return ResponseEntity.ok(BaseResponse.ok(toCertItem(existing), "Chứng chỉ đã được cấp trước đó"));
        }

        Enrollment enrollment = enrollmentRepository.findByUserIdAndCourseId(student.getId(), courseId)
                .orElseThrow(() -> new BadRequestException("NOT_ENROLLED", "Bạn cần ghi danh khóa học này trước"));

        boolean eligible = Boolean.TRUE.equals(enrollment.getPassed())
                || (enrollment.getProgressPercentage() != null
                && enrollment.getProgressPercentage().compareTo(BigDecimal.valueOf(80)) >= 0);
        if (!eligible) {
            throw new BadRequestException("NOT_ELIGIBLE",
                    "Hãy hoàn thành tối thiểu 80% tiến độ khóa học hoặc vượt qua Final Exam để nhận chứng chỉ.");
        }

        BigDecimal band = enrollment.getFinalExamScore() != null
                ? enrollment.getFinalExamScore()
                : (course.getPassThreshold() != null && course.getPassThreshold().compareTo(BigDecimal.valueOf(9)) <= 0
                ? course.getPassThreshold()
                : BigDecimal.valueOf(6.5));

        Certificate cert = new Certificate();
        cert.setCertificateCode(generateCertCode());
        cert.setUser(student);
        cert.setCourse(course);
        cert.setOverallBand(band);
        cert.setCefrLevel(toCefr(band));
        cert.setIssuedAt(LocalDateTime.now());
        Certificate saved = certificateRepository.save(cert);

        notificationService.notifyUser(
                student,
                "Chúc mừng! Bạn đã nhận chứng chỉ IELTS HUST",
                "Chứng chỉ khóa \"" + course.getTitle() + "\" (mã " + saved.getCertificateCode()
                        + ") đã sẵn sàng để tải PDF hoặc xác thực công khai.",
                NotificationType.CERTIFICATE,
                "/certificates"
        );
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(BaseResponse.ok(toCertItem(saved), "Cấp chứng chỉ thành công!"));
    }

    // ─── Placement Test Persistence ─────────────────────────────────────────────

    @GetMapping("/placement/attempts/me")
    @Transactional(readOnly = true)
    public ResponseEntity<BaseResponse<List<PlacementAttemptItem>>> myPlacementAttempts(
            @AuthenticationPrincipal UserDetails principal) {
        User user = requireUser(principal.getUsername());
        List<PlacementAttemptItem> list = placementAttemptRepository.findTop10ByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::toPlacementItem)
                .toList();
        return ResponseEntity.ok(BaseResponse.ok(list));
    }

    @PostMapping("/placement/attempts")
    @Transactional
    public ResponseEntity<BaseResponse<PlacementAttemptItem>> savePlacementAttempt(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody PlacementSubmitRequest req) {
        User user = requireUser(principal.getUsername());
        PlacementAttempt attempt = new PlacementAttempt();
        attempt.setUser(user);
        attempt.setGrammarScore(req.grammarScore());
        attempt.setVocabScore(req.vocabScore());
        attempt.setReadingScore(req.readingScore());
        attempt.setListeningScore(req.listeningScore());
        attempt.setTotalCorrect(req.totalCorrect());
        attempt.setTotalQuestions(req.totalQuestions());
        attempt.setEstimatedBand(req.estimatedBand());
        attempt.setRecommendedLevel(req.recommendedLevel());
        PlacementAttempt saved = placementAttemptRepository.save(attempt);

        user.setCurrentLevel(req.recommendedLevel());
        userRepository.save(user);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(BaseResponse.ok(toPlacementItem(saved), "Đã lưu kết quả đánh giá đầu vào"));
    }

    private ReviewItem toReviewItem(CourseReview r) {
        return new ReviewItem(
                r.getId(),
                r.getUser().getId(),
                r.getUser().getFullName(),
                r.getUser().getAvatarUrl(),
                r.getRating(),
                r.getComment(),
                r.getCreatedAt()
        );
    }

    private DiscussionItem toDiscussionItem(LessonDiscussion d) {
        return new DiscussionItem(
                d.getId(),
                d.getLesson().getId(),
                d.getParentId(),
                d.getUser().getId(),
                d.getUser().getFullName(),
                d.getUser().getAvatarUrl(),
                d.getUser().getRole(),
                d.getContent(),
                d.getCreatedAt()
        );
    }

    private CertificateItem toCertItem(Certificate c) {
        return new CertificateItem(
                c.getId(),
                c.getCertificateCode(),
                c.getCourse().getId(),
                c.getCourse().getTitle(),
                c.getUser().getFullName(),
                c.getCourse().getTeacher() != null ? c.getCourse().getTeacher().getFullName() : "Giảng viên HUST",
                c.getOverallBand(),
                c.getCefrLevel(),
                c.getIssuedAt()
        );
    }

    private PlacementAttemptItem toPlacementItem(PlacementAttempt p) {
        return new PlacementAttemptItem(
                p.getId(),
                p.getGrammarScore(),
                p.getVocabScore(),
                p.getReadingScore(),
                p.getListeningScore(),
                p.getTotalCorrect(),
                p.getTotalQuestions(),
                p.getEstimatedBand(),
                p.getRecommendedLevel(),
                p.getCreatedAt()
        );
    }

    private static String generateCertCode() {
        int rand = ThreadLocalRandom.current().nextInt(1000, 9999);
        return "HUST-IELTS-" + Year.now().getValue() + "-" + rand;
    }

    private static String toCefr(BigDecimal band) {
        if (band == null) return "B2 Upper-Intermediate";
        double b = band.doubleValue();
        if (b >= 8.5) return "C2 Mastery";
        if (b >= 7.0) return "C1 Advanced";
        if (b >= 5.5) return "B2 Upper-Intermediate";
        if (b >= 4.0) return "B1 Intermediate";
        return "A2 Pre-Intermediate";
    }

    private User requireUser(String email) {
        return userRepository.findByEmailAndActiveTrue(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }
}
