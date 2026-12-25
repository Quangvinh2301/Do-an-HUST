package com.hust.ielts.service.impl;

import com.hust.ielts.dto.request.CreateCourseRequest;
import com.hust.ielts.dto.request.UpdateCourseRequest;
import com.hust.ielts.dto.response.CourseDetailResponse;
import com.hust.ielts.dto.response.CourseDetailResponse.LessonProgressItem;
import com.hust.ielts.dto.response.CourseDetailResponse.SectionWithLessonsResponse;
import com.hust.ielts.dto.response.CourseResponse;
import com.hust.ielts.dto.response.EnrollmentResponse;
import com.hust.ielts.dto.response.MyCourseResponse;
import com.hust.ielts.entity.Course;
import com.hust.ielts.entity.Enrollment;
import com.hust.ielts.entity.Lesson;
import com.hust.ielts.entity.LessonProgress;
import com.hust.ielts.entity.Section;
import com.hust.ielts.entity.User;
import com.hust.ielts.enums.DifficultyLevel;
import com.hust.ielts.enums.LessonProgressStatus;
import com.hust.ielts.enums.OrderStatus;
import com.hust.ielts.enums.PlanTier;
import com.hust.ielts.enums.Role;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.exception.ForbiddenException;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.CourseRepository;
import com.hust.ielts.repository.EnrollmentRepository;
import com.hust.ielts.repository.LessonProgressRepository;
import com.hust.ielts.repository.LessonRepository;
import com.hust.ielts.repository.OrderRepository;
import com.hust.ielts.repository.SectionRepository;
import com.hust.ielts.repository.UserRepository;
import com.hust.ielts.service.CourseAccessService;
import com.hust.ielts.service.CourseService;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class CourseServiceImpl implements CourseService {

    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final SectionRepository sectionRepository;
    private final LessonRepository lessonRepository;
    private final LessonProgressRepository lessonProgressRepository;
    private final CourseAccessService courseAccessService;
    private final CourseProgressCalculator courseProgressCalculator;
    private final OrderRepository orderRepository;

    public CourseServiceImpl(
            CourseRepository courseRepository,
            UserRepository userRepository,
            EnrollmentRepository enrollmentRepository,
            SectionRepository sectionRepository,
            LessonRepository lessonRepository,
            LessonProgressRepository lessonProgressRepository,
            CourseAccessService courseAccessService) {
        this(courseRepository, userRepository, enrollmentRepository, sectionRepository,
                lessonRepository, lessonProgressRepository, courseAccessService, null, null);
    }

    @Autowired
    public CourseServiceImpl(
            CourseRepository courseRepository,
            UserRepository userRepository,
            EnrollmentRepository enrollmentRepository,
            SectionRepository sectionRepository,
            LessonRepository lessonRepository,
            LessonProgressRepository lessonProgressRepository,
            CourseAccessService courseAccessService,
            CourseProgressCalculator courseProgressCalculator,
            OrderRepository orderRepository) {
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.sectionRepository = sectionRepository;
        this.lessonRepository = lessonRepository;
        this.lessonProgressRepository = lessonProgressRepository;
        this.courseAccessService = courseAccessService;
        this.courseProgressCalculator = courseProgressCalculator;
        this.orderRepository = orderRepository;
    }

    @Override
    public CourseResponse create(CreateCourseRequest request) {
        User teacher = userRepository.findById(request.getTeacherId())
                .orElseThrow(() -> new ResourceNotFoundException("Teacher not found: " + request.getTeacherId()));
        if (teacher.getRole() != Role.TEACHER && teacher.getRole() != Role.ADMIN) {
            throw new BadRequestException("INVALID_TEACHER", "Assigned user must be a TEACHER or ADMIN");
        }
        return saveNewCourse(request, teacher);
    }

    @Override
    public CourseResponse create(CreateCourseRequest request, String actorEmail) {
        User actor = courseAccessService.requireTeacherOrAdmin(actorEmail);
        User teacher;
        if (actor.getRole() == Role.ADMIN) {
            teacher = userRepository.findById(request.getTeacherId())
                    .orElseThrow(() -> new ResourceNotFoundException("Teacher not found: " + request.getTeacherId()));
            if (teacher.getRole() != Role.TEACHER && teacher.getRole() != Role.ADMIN) {
                throw new BadRequestException("INVALID_TEACHER", "Assigned user must be a TEACHER or ADMIN");
            }
        } else {
            if (request.getTeacherId() != null && !request.getTeacherId().equals(actor.getId())) {
                throw new ForbiddenException("Teachers can only create courses assigned to themselves");
            }
            teacher = actor;
        }
        return saveNewCourse(request, teacher);
    }

    private CourseResponse saveNewCourse(CreateCourseRequest request, User teacher) {
        Course course = new Course();
        course.setTeacher(teacher);
        course.setTitle(request.getTitle());
        course.setDescription(request.getDescription());
        course.setDifficultyLevel(request.getDifficultyLevel());
        course.setEstimatedDuration(request.getEstimatedDuration());
        course.setPassThreshold(request.getPassThreshold());
        if (request.getPriceVnd() != null) {
            course.setPriceVnd(request.getPriceVnd());
        }
        if (request.getOriginalPriceVnd() != null) {
            course.setOriginalPriceVnd(request.getOriginalPriceVnd());
        }
        if (request.getFeatured() != null) {
            course.setFeatured(request.getFeatured());
        }

        return CourseResponse.from(courseRepository.save(course));
    }

    @Override
    @Transactional(readOnly = true)
    public List<CourseResponse> list() {
        return courseRepository.findAll().stream()
                .filter(c -> Boolean.TRUE.equals(c.getActive()))
                .map(CourseResponse::from)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<CourseResponse> list(DifficultyLevel difficultyLevel, String keyword, Pageable pageable) {
        Specification<Course> spec = (root, query, cb) -> cb.isTrue(root.get("active"));
        if (difficultyLevel != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("difficultyLevel"), difficultyLevel));
        }
        if (keyword != null && !keyword.isBlank()) {
            String escaped = escapeLike(keyword.trim().toLowerCase());
            String pattern = "%" + escaped + "%";
            spec = spec.and((root, query, cb) -> cb.like(cb.lower(root.get("title")), pattern, '\\'));
        }
        return courseRepository.findAll(spec, pageable).map(CourseResponse::from);
    }

    private static String escapeLike(String input) {
        return input.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }

    @Override
    @Transactional(readOnly = true)
    public CourseResponse get(UUID id) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + id));
        return CourseResponse.from(course);
    }

    @Override
    @Transactional(readOnly = true)
    public CourseDetailResponse getDetail(UUID courseId, String email) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));
        if (!Boolean.TRUE.equals(course.getActive())) {
            throw new BadRequestException("COURSE_INACTIVE", "Cannot enroll in an inactive course");
        }

        User user = (email != null && !email.isBlank()) ? courseAccessService.requireUserByEmail(email) : null;
        Optional<Enrollment> enrollmentOpt = user != null
                ? enrollmentRepository.findByUserIdAndCourseId(user.getId(), courseId)
                : Optional.empty();

        List<Section> sections = sectionRepository.findByCourseIdOrderByOrderingAsc(courseId);
        List<Lesson> allLessons = lessonRepository.findBySectionCourseIdOrderBySectionOrderingAscOrderingAsc(courseId);

        Map<UUID, LessonProgressStatus> progressMap = Collections.emptyMap();
        if (user != null && !allLessons.isEmpty()) {
            List<UUID> lessonIds = allLessons.stream().map(Lesson::getId).toList();
            progressMap = lessonProgressRepository.findByUserIdAndLessonIdIn(user.getId(), lessonIds).stream()
                    .collect(Collectors.toMap(lp -> lp.getLesson().getId(), LessonProgress::getStatus));
        }

        Map<UUID, List<Lesson>> lessonsBySection = allLessons.stream()
                .collect(Collectors.groupingBy(l -> l.getSection().getId()));
        Map<UUID, LessonProgressStatus> finalProgressMap = progressMap;

        boolean canAccessLessonAssets = enrollmentOpt.isPresent()
                || (user != null && user.getRole() != Role.STUDENT);

        List<SectionWithLessonsResponse> sectionResponses = sections.stream()
                .map(s -> {
                    List<LessonProgressItem> lessonItems = lessonsBySection
                            .getOrDefault(s.getId(), Collections.emptyList())
                            .stream()
                            .map(l -> new LessonProgressItem(
                                    l.getId(),
                                    l.getTitle(),
                                    l.getLessonType(),
                                    canAccessLessonAssets ? l.getVideoUrl() : null,
                                    l.getVideoDuration(),
                                    canAccessLessonAssets ? l.getDocumentUrl() : null,
                                    l.getOrdering(),
                                    finalProgressMap.getOrDefault(l.getId(), LessonProgressStatus.NOT_STARTED)
                            ))
                            .toList();
                    return new SectionWithLessonsResponse(
                            s.getId(),
                            s.getSkillType(),
                            s.getTitle(),
                            s.getDescription(),
                            s.getOrdering(),
                            lessonItems
                    );
                })
                .toList();

        CourseProgressCalculator.DeckStats deckStats = courseProgressCalculator != null
                ? courseProgressCalculator.getCourseDeckStats(user != null ? user.getId() : null, courseId)
                : new CourseProgressCalculator.DeckStats(0L, 0L, List.of());

        return new CourseDetailResponse(
                course.getId(),
                course.getTeacher().getId(),
                course.getTeacher().getFullName(),
                course.getTitle(),
                course.getDescription(),
                course.getDifficultyLevel(),
                course.getEstimatedDuration(),
                course.getPassThreshold(),
                course.getActive(),
                course.getPublishedAt(),
                enrollmentOpt.isPresent(),
                enrollmentOpt.map(e -> EnrollmentResponse.from(e, false)).orElse(null),
                deckStats.completedDecks(),
                deckStats.totalMandatoryDecks(),
                sectionResponses,
                course.getPriceVnd() != null ? course.getPriceVnd() : 0L,
                course.getOriginalPriceVnd() != null ? course.getOriginalPriceVnd() : 0L,
                Boolean.TRUE.equals(course.getFeatured()),
                course.getThumbnailUrl()
        );
    }

    @Override
    public EnrollmentResponse enroll(UUID courseId, String email) {
        User student = courseAccessService.requireStudent(email);
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));
        if (!Boolean.TRUE.equals(course.getActive())) {
            throw new BadRequestException("COURSE_INACTIVE", "Cannot enroll in an inactive course");
        }

        Optional<Enrollment> existing = enrollmentRepository.findByUserIdAndCourseId(student.getId(), courseId);
        if (existing.isPresent()) {
            return EnrollmentResponse.from(existing.get(), false);
        }

        long price = course.getPriceVnd() != null ? course.getPriceVnd() : 0L;
        if (price > 0) {
            boolean hasActivePlan = (student.getPlanTier() == PlanTier.PRO || student.getPlanTier() == PlanTier.VIP)
                    && (student.getPlanExpiresAt() == null || student.getPlanExpiresAt().isAfter(LocalDateTime.now()));
            boolean hasPaidOrder = orderRepository != null
                    && orderRepository.existsByUserIdAndCourseIdAndStatus(student.getId(), courseId, OrderStatus.PAID);
            if (!hasActivePlan && !hasPaidOrder) {
                throw new ForbiddenException(
                        "Khóa học này có thu phí (" + price + "đ). Vui lòng thanh toán qua VietQR hoặc nâng cấp gói Pro/VIP để mở khóa.");
            }
        }

        Enrollment enrollment = new Enrollment();
        enrollment.setUser(student);
        enrollment.setCourse(course);
        enrollment.setProgressPercentage(BigDecimal.ZERO);
        enrollment.setPassed(false);
        enrollment.setEnrollmentDate(LocalDateTime.now());

        try {
            return EnrollmentResponse.from(enrollmentRepository.saveAndFlush(enrollment), true);
        } catch (DataIntegrityViolationException ex) {
            return enrollmentRepository.findByUserIdAndCourseId(student.getId(), courseId)
                    .map(e -> EnrollmentResponse.from(e, false))
                    .orElseThrow(() -> ex);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<MyCourseResponse> getMyCourses(String email) {
        User user = courseAccessService.requireUserByEmail(email);
        return enrollmentRepository.findByUserIdOrderByEnrollmentDateDesc(user.getId()).stream()
                .map(enrollment -> {
                    Course course = enrollment.getCourse();
                    long totalLessons = lessonRepository.countBySectionCourseId(course.getId());
                    long completedLessons = lessonProgressRepository.countByUserIdAndLessonSectionCourseIdAndStatus(
                            user.getId(), course.getId(), LessonProgressStatus.COMPLETED);
                    return new MyCourseResponse(
                            course.getId(),
                            course.getTitle(),
                            course.getDifficultyLevel(),
                            course.getPassThreshold(),
                            enrollment.getProgressPercentage(),
                            completedLessons,
                            totalLessons,
                            enrollment.getFinalExamScore(),
                            enrollment.getPassed(),
                            enrollment.getEnrollmentDate(),
                            enrollment.getCompletionDate()
                    );
                })
                .toList();
    }

    @Override
    public CourseResponse update(UUID id, UpdateCourseRequest request, String actorEmail) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + id));
        courseAccessService.requireCourseManager(course, actorEmail);

        course.setTitle(request.getTitle().trim());
        course.setDescription(request.getDescription());
        if (request.getDifficultyLevel() != null) {
            course.setDifficultyLevel(request.getDifficultyLevel());
        }
        if (request.getEstimatedDuration() != null) {
            course.setEstimatedDuration(request.getEstimatedDuration());
        }
        if (request.getPassThreshold() != null) {
            course.setPassThreshold(request.getPassThreshold());
        }
        if (request.getActive() != null) {
            course.setActive(request.getActive());
        }
        if (request.getPriceVnd() != null) {
            course.setPriceVnd(request.getPriceVnd());
        }
        if (request.getOriginalPriceVnd() != null) {
            course.setOriginalPriceVnd(request.getOriginalPriceVnd());
        }
        if (request.getFeatured() != null) {
            course.setFeatured(request.getFeatured());
        }
        return CourseResponse.from(courseRepository.save(course));
    }

    @Override
    public void delete(UUID id) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + id));
        courseRepository.delete(course);
    }

    @Override
    public void delete(UUID id, String actorEmail) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + id));
        courseAccessService.requireCourseManager(course, actorEmail);
        courseRepository.delete(course);
    }
}
