package com.hust.ielts.dto.response;

import com.hust.ielts.enums.AppealStatus;
import com.hust.ielts.enums.DifficultyLevel;
import com.hust.ielts.enums.ExerciseType;
import com.hust.ielts.enums.SkillType;
import com.hust.ielts.enums.SubmissionStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record TeacherAnalyticsResponse(
        SummaryStats summary,
        SentimentCounts sentimentCounts,
        List<CourseStat> courseStats,
        List<LessonStat> lessonStats,
        List<RecentSessionItem> recentSessions,
        List<RecentSubmissionItem> recentSubmissions
) {
    public record SummaryStats(
            int totalCourses,
            int totalEnrolledStudents,
            int totalStudySessions,
            BigDecimal avgFocusScore,
            BigDecimal avgSatisfactionIndex,
            long totalDistractions,
            int totalSubmissions,
            BigDecimal avgAiBand,
            long pendingAppealsCount
    ) {
    }

    public record SentimentCounts(
            long positive,
            long neutral,
            long negative
    ) {
    }

    public record CourseStat(
            UUID courseId,
            String title,
            DifficultyLevel difficultyLevel,
            int enrolledCount,
            BigDecimal avgProgressPct,
            int sessionsCount,
            BigDecimal avgFocusScore,
            BigDecimal avgSatisfactionIndex,
            int submissionsCount
    ) {
    }

    public record LessonStat(
            UUID lessonId,
            String lessonTitle,
            String courseTitle,
            int sessionsCount,
            BigDecimal avgFocusScore,
            BigDecimal avgSatisfactionIndex,
            long totalDistractions
    ) {
    }

    public record RecentSessionItem(
            UUID sessionId,
            String studentName,
            String studentEmail,
            String courseTitle,
            String lessonTitle,
            BigDecimal focusScore,
            BigDecimal eFaceScore,
            BigDecimal satisfactionIndex,
            String sentimentLabel,
            String feedbackComment,
            Integer distractionCount,
            Integer totalDurationSec,
            LocalDateTime startedAt
    ) {
    }

    public record RecentSubmissionItem(
            UUID submissionId,
            String studentName,
            String studentEmail,
            UUID courseId,
            String courseTitle,
            UUID exerciseId,
            String exerciseTitle,
            SkillType skillType,
            ExerciseType exerciseType,
            BigDecimal score,
            BigDecimal maxScore,
            BigDecimal aiScore,
            SubmissionStatus status,
            int attemptNumber,
            LocalDateTime submittedAt,
            AppealStatus appealStatus,
            String appealReason,
            BigDecimal teacherOverrideScore,
            String teacherReviewNote
    ) {
    }
}
