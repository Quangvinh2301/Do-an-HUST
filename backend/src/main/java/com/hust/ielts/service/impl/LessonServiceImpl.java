package com.hust.ielts.service.impl;

import com.hust.ielts.dto.request.CreateLessonRequest;
import com.hust.ielts.dto.request.UpdateLessonProgressRequest;
import com.hust.ielts.dto.response.ExerciseSummaryResponse;
import com.hust.ielts.dto.response.LessonDetailResponse;
import com.hust.ielts.dto.response.LessonProgressResponse;
import com.hust.ielts.dto.response.LessonResponse;
import com.hust.ielts.entity.Enrollment;
import com.hust.ielts.entity.Lesson;
import com.hust.ielts.entity.LessonProgress;
import com.hust.ielts.entity.Section;
import com.hust.ielts.entity.User;
import com.hust.ielts.enums.LessonProgressStatus;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.EnrollmentRepository;
import com.hust.ielts.repository.ExerciseRepository;
import com.hust.ielts.repository.LessonProgressRepository;
import com.hust.ielts.repository.LessonRepository;
import com.hust.ielts.repository.SectionRepository;
import com.hust.ielts.service.CourseAccessService;
import com.hust.ielts.service.LessonService;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class LessonServiceImpl implements LessonService {

    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);

    private final LessonRepository lessonRepository;
    private final SectionRepository sectionRepository;
    private final LessonProgressRepository lessonProgressRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final ExerciseRepository exerciseRepository;
    private final CourseAccessService courseAccessService;
    private final ExerciseSummarySupport exerciseSummarySupport;
    private final CourseProgressCalculator courseProgressCalculator;

    public LessonServiceImpl(
            LessonRepository lessonRepository,
            SectionRepository sectionRepository,
            LessonProgressRepository lessonProgressRepository,
            EnrollmentRepository enrollmentRepository,
            ExerciseRepository exerciseRepository,
            CourseAccessService courseAccessService,
            ExerciseSummarySupport exerciseSummarySupport) {
        this(lessonRepository, sectionRepository, lessonProgressRepository, enrollmentRepository,
                exerciseRepository, courseAccessService, exerciseSummarySupport, null);
    }

    @Autowired
    public LessonServiceImpl(
            LessonRepository lessonRepository,
            SectionRepository sectionRepository,
            LessonProgressRepository lessonProgressRepository,
            EnrollmentRepository enrollmentRepository,
            ExerciseRepository exerciseRepository,
            CourseAccessService courseAccessService,
            ExerciseSummarySupport exerciseSummarySupport,
            CourseProgressCalculator courseProgressCalculator) {
        this.lessonRepository = lessonRepository;
        this.sectionRepository = sectionRepository;
        this.lessonProgressRepository = lessonProgressRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.exerciseRepository = exerciseRepository;
        this.courseAccessService = courseAccessService;
        this.exerciseSummarySupport = exerciseSummarySupport;
        this.courseProgressCalculator = courseProgressCalculator;
    }

    @Override
    public LessonResponse create(UUID sectionId, CreateLessonRequest request) {
        Section section = sectionRepository.findById(sectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Section not found: " + sectionId));
        return saveLesson(section, request);
    }

    @Override
    public LessonResponse create(UUID sectionId, CreateLessonRequest request, String actorEmail) {
        Section section = sectionRepository.findById(sectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Section not found: " + sectionId));
        courseAccessService.requireCourseManager(section.getCourse(), actorEmail);
        return saveLesson(section, request);
    }

    private LessonResponse saveLesson(Section section, CreateLessonRequest request) {
        Lesson lesson = new Lesson();
        lesson.setSection(section);
        lesson.setTitle(request.getTitle());
        lesson.setLessonType(request.getLessonType());
        lesson.setVideoUrl(request.getVideoUrl());
        lesson.setVideoDuration(request.getVideoDuration());
        lesson.setDocumentUrl(request.getDocumentUrl());
        lesson.setOrdering(request.getOrdering() != null ? request.getOrdering() : 0);

        return LessonResponse.from(lessonRepository.save(lesson));
    }

    @Override
    @Transactional(readOnly = true)
    public List<LessonResponse> listBySection(UUID sectionId) {
        sectionRepository.findById(sectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Section not found: " + sectionId));
        return lessonRepository.findBySectionIdOrderByOrderingAsc(sectionId).stream()
                .map(LessonResponse::from)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<LessonResponse> listBySection(UUID sectionId, String email) {
        Section section = sectionRepository.findById(sectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Section not found: " + sectionId));
        User user = courseAccessService.requireUserByEmail(email);
        courseAccessService.requireEnrolled(section.getCourse().getId(), user);
        return lessonRepository.findBySectionIdOrderByOrderingAsc(sectionId).stream()
                .map(LessonResponse::from)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public LessonDetailResponse getDetail(UUID lessonId, String email) {
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson not found: " + lessonId));
        UUID courseId = lesson.getSection().getCourse().getId();
        User user = courseAccessService.requireUserByEmail(email);
        Enrollment enrollment = courseAccessService.requireEnrolled(courseId, user);

        BigDecimal courseProgress = enrollment != null ? enrollment.getProgressPercentage() : BigDecimal.ZERO;
        LessonProgressResponse progressResponse = lessonProgressRepository.findByUserIdAndLessonId(user.getId(), lessonId)
                .map(lp -> LessonProgressResponse.from(lp, courseProgress))
                .orElse(null);

        List<ExerciseSummaryResponse> exercises = exerciseRepository.findByLessonIdOrderByOrderingAsc(lessonId).stream()
                .map(ex -> exerciseSummarySupport.toSummary(ex, user.getId()))
                .toList();

        return new LessonDetailResponse(
                lesson.getId(),
                lesson.getSection().getId(),
                courseId,
                lesson.getTitle(),
                lesson.getLessonType(),
                lesson.getVideoUrl(),
                lesson.getVideoDuration(),
                lesson.getDocumentUrl(),
                lesson.getOrdering(),
                progressResponse,
                exercises
        );
    }

    @Override
    public LessonProgressResponse updateProgress(UUID lessonId, String email, UpdateLessonProgressRequest request) {
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson not found: " + lessonId));
        UUID courseId = lesson.getSection().getCourse().getId();
        User student = courseAccessService.requireStudent(email);
        Enrollment enrollment = courseAccessService.requireEnrolled(courseId, student);

        LessonProgress progress = lessonProgressRepository.findByUserIdAndLessonId(student.getId(), lessonId)
                .orElseGet(() -> {
                    LessonProgress lp = new LessonProgress();
                    lp.setUser(student);
                    lp.setLesson(lesson);
                    return lp;
                });

        progress.setStatus(request.getStatus());
        progress.setWatchedSeconds(request.getWatchedSeconds());
        progress.setLastPositionSeconds(request.getLastPositionSeconds());
        if (request.getStatus() == LessonProgressStatus.COMPLETED && progress.getCompletedAt() == null) {
            progress.setCompletedAt(LocalDateTime.now());
        } else if (request.getStatus() != LessonProgressStatus.COMPLETED) {
            progress.setCompletedAt(null);
        }

        LessonProgress saved = lessonProgressRepository.saveAndFlush(progress);

        BigDecimal courseProgress;
        if (courseProgressCalculator != null) {
            courseProgress = courseProgressCalculator.recalculateAndSave(student.getId(), enrollment);
        } else {
            long totalLessons = lessonRepository.countBySectionCourseId(courseId);
            courseProgress = BigDecimal.ZERO;
            if (totalLessons > 0) {
                long completedLessons = lessonProgressRepository.countByUserIdAndLessonSectionCourseIdAndStatus(
                        student.getId(), courseId, LessonProgressStatus.COMPLETED);
                courseProgress = BigDecimal.valueOf(completedLessons)
                        .multiply(HUNDRED)
                        .divide(BigDecimal.valueOf(totalLessons), 2, RoundingMode.HALF_UP);
            }
            enrollment.setProgressPercentage(courseProgress);
            enrollmentRepository.save(enrollment);
        }

        return LessonProgressResponse.from(saved, courseProgress);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ExerciseSummaryResponse> getSectionExercises(UUID sectionId, String email) {
        Section section = sectionRepository.findById(sectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Section not found: " + sectionId));
        User user = courseAccessService.requireUserByEmail(email);
        courseAccessService.requireEnrolled(section.getCourse().getId(), user);

        return exerciseRepository.findByLessonSectionIdOrderByOrderingAsc(sectionId).stream()
                .map(ex -> exerciseSummarySupport.toSummary(ex, user.getId()))
                .toList();
    }

    @Override
    public LessonResponse update(UUID id, CreateLessonRequest request, String actorEmail) {
        Lesson lesson = lessonRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson not found: " + id));
        courseAccessService.requireCourseManager(lesson.getSection().getCourse(), actorEmail);

        lesson.setTitle(request.getTitle().trim());
        lesson.setLessonType(request.getLessonType());
        lesson.setVideoUrl(request.getVideoUrl());
        lesson.setVideoDuration(request.getVideoDuration());
        lesson.setDocumentUrl(request.getDocumentUrl());
        if (request.getOrdering() != null) {
            lesson.setOrdering(request.getOrdering());
        }
        return LessonResponse.from(lessonRepository.save(lesson));
    }

    @Override
    public void delete(UUID id) {
        Lesson lesson = lessonRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson not found: " + id));
        lessonRepository.delete(lesson);
    }

    @Override
    public void delete(UUID id, String actorEmail) {
        Lesson lesson = lessonRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson not found: " + id));
        courseAccessService.requireCourseManager(lesson.getSection().getCourse(), actorEmail);
        lessonRepository.delete(lesson);
    }
}
