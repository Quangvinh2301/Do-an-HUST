package com.hust.ielts.service.impl;

import com.hust.ielts.dto.response.TeacherAnalyticsResponse;
import com.hust.ielts.dto.response.TeacherAnalyticsResponse.CourseStat;
import com.hust.ielts.dto.response.TeacherAnalyticsResponse.LessonStat;
import com.hust.ielts.dto.response.TeacherAnalyticsResponse.RecentSessionItem;
import com.hust.ielts.dto.response.TeacherAnalyticsResponse.RecentSubmissionItem;
import com.hust.ielts.dto.response.TeacherAnalyticsResponse.SentimentCounts;
import com.hust.ielts.dto.response.TeacherAnalyticsResponse.SummaryStats;
import com.hust.ielts.entity.Course;
import com.hust.ielts.entity.Enrollment;
import com.hust.ielts.entity.Lesson;
import com.hust.ielts.entity.StudySession;
import com.hust.ielts.entity.User;
import com.hust.ielts.entity.UserSubmission;
import com.hust.ielts.enums.AppealStatus;
import com.hust.ielts.enums.Role;
import com.hust.ielts.enums.SubmissionStatus;
import com.hust.ielts.exception.ForbiddenException;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.CourseRepository;
import com.hust.ielts.repository.EnrollmentRepository;
import com.hust.ielts.repository.StudySessionRepository;
import com.hust.ielts.repository.UserSubmissionRepository;
import com.hust.ielts.service.CourseAccessService;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TeacherAnalyticsServiceImpl {

    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);

    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final StudySessionRepository studySessionRepository;
    private final UserSubmissionRepository userSubmissionRepository;
    private final CourseAccessService courseAccessService;

    public TeacherAnalyticsResponse getAnalytics(String actorEmail, UUID filterCourseId) {
        User actor = courseAccessService.requireTeacherOrAdmin(actorEmail);

        List<Course> managedCourses = actor.getRole() == Role.ADMIN
                ? courseRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                : courseRepository.findByTeacherIdOrderByCreatedAtDesc(actor.getId());

        if (filterCourseId != null) {
            Course target = courseRepository.findById(filterCourseId)
                    .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + filterCourseId));
            if (actor.getRole() != Role.ADMIN
                    && (target.getTeacher() == null || !target.getTeacher().getId().equals(actor.getId()))) {
                throw new ForbiddenException("You do not have permission to view analytics for this course");
            }
            managedCourses = List.of(target);
        }

        if (managedCourses.isEmpty()) {
            return new TeacherAnalyticsResponse(
                    new SummaryStats(0, 0, 0, null, null, 0L, 0, null, 0L),
                    new SentimentCounts(0L, 0L, 0L),
                    List.of(),
                    List.of(),
                    List.of(),
                    List.of()
            );
        }

        Map<UUID, Course> courseById = managedCourses.stream()
                .collect(Collectors.toMap(Course::getId, c -> c));
        Set<UUID> courseIds = courseById.keySet();

        List<Enrollment> enrollments = enrollmentRepository.findByCourseIdIn(courseIds);
        Map<UUID, List<Enrollment>> enrollmentsByCourse = enrollments.stream()
                .collect(Collectors.groupingBy(e -> e.getCourse().getId()));
        Set<UUID> enrolledStudentIds = enrollments.stream()
                .map(e -> e.getUser().getId())
                .collect(Collectors.toSet());

        List<UserSubmission> allSubmissions = userSubmissionRepository
                .findByCourseIdInWithDetailsOrderByCreatedAtDesc(courseIds);
        Map<UUID, List<UserSubmission>> submissionsByCourse = allSubmissions.stream()
                .collect(Collectors.groupingBy(s -> s.getExercise().getCourse().getId()));

        List<StudySession> allSessions = studySessionRepository.findAllWithDetailsOrderByStartedAtDesc();
        List<StudySession> scopedSessions = new ArrayList<>();
        Map<UUID, List<StudySession>> sessionsByCourse = new HashMap<>();
        Map<UUID, List<StudySession>> sessionsByLesson = new HashMap<>();

        for (StudySession s : allSessions) {
            UUID sessionCourseId = resolveCourseId(s);
            boolean belongs = (sessionCourseId != null && courseIds.contains(sessionCourseId))
                    || (sessionCourseId == null && filterCourseId == null && actor.getRole() == Role.ADMIN)
                    || (sessionCourseId == null && filterCourseId == null
                            && enrolledStudentIds.contains(s.getUser().getId()));
            if (!belongs) {
                continue;
            }
            scopedSessions.add(s);
            if (sessionCourseId != null) {
                sessionsByCourse.computeIfAbsent(sessionCourseId, k -> new ArrayList<>()).add(s);
            }
            if (s.getLesson() != null) {
                sessionsByLesson.computeIfAbsent(s.getLesson().getId(), k -> new ArrayList<>()).add(s);
            }
        }

        long pos = 0L;
        long neu = 0L;
        long neg = 0L;
        long totalDistractions = 0L;
        for (StudySession s : scopedSessions) {
            if (s.getDistractionCount() != null) {
                totalDistractions += s.getDistractionCount();
            }
            String sent = normalizeSentimentBucket(s.getSentimentLabel());
            if ("POSITIVE".equals(sent)) {
                pos++;
            } else if ("NEGATIVE".equals(sent)) {
                neg++;
            } else if ("NEUTRAL".equals(sent)) {
                neu++;
            }
        }

        BigDecimal avgFocus = average(scopedSessions.stream()
                .map(StudySession::getFocusScore)
                .filter(Objects::nonNull)
                .toList());
        BigDecimal avgSindex = average(scopedSessions.stream()
                .map(StudySession::getSatisfactionIndex)
                .filter(Objects::nonNull)
                .map(TeacherAnalyticsServiceImpl::toPercentScale)
                .toList());
        BigDecimal avgAiBand = average(allSubmissions.stream()
                .filter(s -> s.getStatus() == SubmissionStatus.GRADED)
                .map(UserSubmission::getAiScore)
                .filter(Objects::nonNull)
                .toList());

        List<CourseStat> courseStats = managedCourses.stream().map(c -> {
            List<Enrollment> cEnrolls = enrollmentsByCourse.getOrDefault(c.getId(), Collections.emptyList());
            List<StudySession> cSessions = sessionsByCourse.getOrDefault(c.getId(), Collections.emptyList());
            List<UserSubmission> cSubs = submissionsByCourse.getOrDefault(c.getId(), Collections.emptyList());
            BigDecimal avgProg = average(cEnrolls.stream()
                    .map(Enrollment::getProgressPercentage)
                    .filter(Objects::nonNull)
                    .toList());
            BigDecimal cFocus = average(cSessions.stream()
                    .map(StudySession::getFocusScore)
                    .filter(Objects::nonNull)
                    .toList());
            BigDecimal cSindex = average(cSessions.stream()
                    .map(StudySession::getSatisfactionIndex)
                    .filter(Objects::nonNull)
                    .map(TeacherAnalyticsServiceImpl::toPercentScale)
                    .toList());
            return new CourseStat(
                    c.getId(),
                    c.getTitle(),
                    c.getDifficultyLevel(),
                    cEnrolls.size(),
                    avgProg != null ? avgProg : BigDecimal.ZERO,
                    cSessions.size(),
                    cFocus,
                    cSindex,
                    cSubs.size()
            );
        }).toList();

        List<LessonStat> lessonStats = sessionsByLesson.entrySet().stream()
                .map(entry -> {
                    List<StudySession> ls = entry.getValue();
                    Lesson lesson = ls.get(0).getLesson();
                    String courseTitle = lesson.getSection() != null && lesson.getSection().getCourse() != null
                            ? lesson.getSection().getCourse().getTitle()
                            : "Khóa học IELTS";
                    long dist = ls.stream()
                            .map(StudySession::getDistractionCount)
                            .filter(Objects::nonNull)
                            .mapToLong(Integer::longValue)
                            .sum();
                    return new LessonStat(
                            lesson.getId(),
                            lesson.getTitle(),
                            courseTitle,
                            ls.size(),
                            average(ls.stream().map(StudySession::getFocusScore).filter(Objects::nonNull).toList()),
                            average(ls.stream()
                                    .map(StudySession::getSatisfactionIndex)
                                    .filter(Objects::nonNull)
                                    .map(TeacherAnalyticsServiceImpl::toPercentScale)
                                    .toList()),
                            dist
                    );
                })
                .sorted(Comparator.comparingInt(LessonStat::sessionsCount).reversed())
                .limit(15)
                .toList();

        List<RecentSessionItem> recentSessions = scopedSessions.stream()
                .limit(30)
                .map(s -> {
                    UUID cid = resolveCourseId(s);
                    String cTitle = cid != null && courseById.containsKey(cid)
                            ? courseById.get(cid).getTitle()
                            : "Phiên luyện tập AI";
                    String lTitle = s.getLesson() != null
                            ? s.getLesson().getTitle()
                            : (s.getSubmission() != null && s.getSubmission().getExercise() != null
                                    ? s.getSubmission().getExercise().getTitle()
                                    : "Luyện tập tự do");
                    return new RecentSessionItem(
                            s.getId(),
                            s.getUser().getFullName(),
                            s.getUser().getEmail(),
                            cTitle,
                            lTitle,
                            s.getFocusScore(),
                            s.getEFaceScore(),
                            toPercentScale(s.getSatisfactionIndex()),
                            s.getSentimentLabel(),
                            extractComment(s.getDetectedAspects()),
                            s.getDistractionCount(),
                            s.getTotalDurationSec(),
                            s.getStartedAt()
                    );
                })
                .toList();

        List<UserSubmission> selectedSubmissions = new ArrayList<>();
        Set<UUID> seenSubIds = new java.util.HashSet<>();
        for (UserSubmission sub : allSubmissions) {
            if (sub.getAppealStatus() != null && sub.getAppealStatus() != AppealStatus.NONE) {
                if (seenSubIds.add(sub.getId())) {
                    selectedSubmissions.add(sub);
                }
            }
        }
        int recentAdded = 0;
        for (UserSubmission sub : allSubmissions) {
            if (recentAdded >= 30) {
                break;
            }
            if (seenSubIds.add(sub.getId())) {
                selectedSubmissions.add(sub);
            }
            recentAdded++;
        }

        List<RecentSubmissionItem> recentSubmissions = selectedSubmissions.stream()
                .map(sub -> new RecentSubmissionItem(
                        sub.getId(),
                        sub.getUser().getFullName(),
                        sub.getUser().getEmail(),
                        sub.getExercise().getCourse().getId(),
                        sub.getExercise().getCourse().getTitle(),
                        sub.getExercise().getId(),
                        sub.getExercise().getTitle(),
                        sub.getExercise().getSkillType(),
                        sub.getExercise().getExerciseType(),
                        sub.getScore(),
                        sub.getMaxScore(),
                        sub.getAiScore(),
                        sub.getStatus(),
                        sub.getAttemptNumber(),
                        sub.getSubmittedAt() != null ? sub.getSubmittedAt() : sub.getCreatedAt(),
                        sub.getAppealStatus() != null ? sub.getAppealStatus() : AppealStatus.NONE,
                        sub.getAppealReason(),
                        sub.getTeacherOverrideScore(),
                        sub.getTeacherReviewNote()
                ))
                .toList();

        long pendingAppealsCount = allSubmissions.stream()
                .filter(s -> s.getAppealStatus() == AppealStatus.PENDING)
                .count();

        SummaryStats summary = new SummaryStats(
                managedCourses.size(),
                new HashSet<>(enrolledStudentIds).size(),
                scopedSessions.size(),
                avgFocus,
                avgSindex,
                totalDistractions,
                allSubmissions.size(),
                avgAiBand,
                pendingAppealsCount
        );

        return new TeacherAnalyticsResponse(
                summary,
                new SentimentCounts(pos, neu, neg),
                courseStats,
                lessonStats,
                recentSessions,
                recentSubmissions
        );
    }

    private static UUID resolveCourseId(StudySession s) {
        if (s.getLesson() != null && s.getLesson().getSection() != null
                && s.getLesson().getSection().getCourse() != null) {
            return s.getLesson().getSection().getCourse().getId();
        }
        if (s.getSubmission() != null && s.getSubmission().getExercise() != null
                && s.getSubmission().getExercise().getCourse() != null) {
            return s.getSubmission().getExercise().getCourse().getId();
        }
        return null;
    }

    private static BigDecimal toPercentScale(BigDecimal unitOrPercent) {
        if (unitOrPercent == null) {
            return null;
        }
        if (unitOrPercent.compareTo(BigDecimal.ONE) <= 0) {
            return unitOrPercent.multiply(HUNDRED).setScale(1, RoundingMode.HALF_UP);
        }
        return unitOrPercent.setScale(1, RoundingMode.HALF_UP);
    }

    private static BigDecimal average(List<BigDecimal> values) {
        if (values == null || values.isEmpty()) {
            return null;
        }
        BigDecimal sum = BigDecimal.ZERO;
        for (BigDecimal v : values) {
            sum = sum.add(v);
        }
        return sum.divide(BigDecimal.valueOf(values.size()), 1, RoundingMode.HALF_UP);
    }

    private static String normalizeSentimentBucket(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        String u = raw.trim().toUpperCase(Locale.ROOT);
        if (u.contains("POS") || u.equals("SATISFIED")) {
            return "POSITIVE";
        }
        if (u.contains("NEG") || u.equals("UNSATISFIED")) {
            return "NEGATIVE";
        }
        if (u.contains("NEU")) {
            return "NEUTRAL";
        }
        return null;
    }

    private static String extractComment(List<Map<String, Object>> aspects) {
        if (aspects == null || aspects.isEmpty()) {
            return null;
        }
        for (Map<String, Object> item : aspects) {
            if (item != null && item.get("comment") != null) {
                String c = String.valueOf(item.get("comment")).trim();
                if (!c.isEmpty()) {
                    return c;
                }
            }
        }
        return null;
    }
}
