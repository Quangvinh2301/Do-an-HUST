package com.hust.ielts.service.impl;

import com.hust.ielts.dto.request.AppealSubmissionRequest;
import com.hust.ielts.dto.request.TeacherReviewSubmissionRequest;
import com.hust.ielts.dto.response.MyLearningAnalyticsResponse;
import com.hust.ielts.dto.response.MyLearningAnalyticsResponse.DayActivity;
import com.hust.ielts.dto.response.MyLearningAnalyticsResponse.QuestionTypeStat;
import com.hust.ielts.dto.response.SubmissionDetailResponse;
import com.hust.ielts.dto.response.SubmissionDetailResponse.AnswerDetail;
import com.hust.ielts.dto.response.SubmissionSummaryResponse;
import com.hust.ielts.entity.Exercise;
import com.hust.ielts.entity.LessonProgress;
import com.hust.ielts.entity.Question;
import com.hust.ielts.entity.QuestionAnswer;
import com.hust.ielts.entity.QuestionOption;
import com.hust.ielts.entity.StudySession;
import com.hust.ielts.entity.User;
import com.hust.ielts.entity.UserSubmission;
import com.hust.ielts.enums.AppealStatus;
import com.hust.ielts.enums.NotificationType;
import com.hust.ielts.service.NotificationService;
import com.hust.ielts.enums.QuestionType;
import com.hust.ielts.enums.Role;
import com.hust.ielts.enums.SubmissionStatus;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.exception.ForbiddenException;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.ExerciseRepository;
import com.hust.ielts.repository.LessonProgressRepository;
import com.hust.ielts.repository.QuestionAnswerRepository;
import com.hust.ielts.repository.QuestionOptionRepository;
import com.hust.ielts.repository.StudySessionRepository;
import com.hust.ielts.repository.UserSubmissionRepository;
import com.hust.ielts.service.CourseAccessService;
import com.hust.ielts.service.SubmissionService;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class SubmissionServiceImpl implements SubmissionService {

    private static final Set<QuestionType> OBJECTIVE_TYPES = Set.of(
            QuestionType.MULTIPLE_CHOICE,
            QuestionType.MULTIPLE_SELECT,
            QuestionType.TRUE_FALSE_NOT_GIVEN,
            QuestionType.FILL_IN_BLANK,
            QuestionType.MATCHING,
            QuestionType.SHORT_ANSWER);

    private final UserSubmissionRepository userSubmissionRepository;
    private final ExerciseRepository exerciseRepository;
    private final QuestionAnswerRepository questionAnswerRepository;
    private final QuestionOptionRepository questionOptionRepository;
    private final CourseAccessService courseAccessService;
    private final StudySessionRepository studySessionRepository;
    private final LessonProgressRepository lessonProgressRepository;

    @Autowired(required = false)
    private NotificationService notificationService;

    @Value("${app.speaking.audio-dir:./data/speaking}")
    private String audioDir = "./data/speaking";

    public SubmissionServiceImpl(
            UserSubmissionRepository userSubmissionRepository,
            ExerciseRepository exerciseRepository,
            QuestionAnswerRepository questionAnswerRepository,
            QuestionOptionRepository questionOptionRepository,
            CourseAccessService courseAccessService) {
        this(userSubmissionRepository, exerciseRepository, questionAnswerRepository,
                questionOptionRepository, courseAccessService, null, null);
    }

    @Autowired
    public SubmissionServiceImpl(
            UserSubmissionRepository userSubmissionRepository,
            ExerciseRepository exerciseRepository,
            QuestionAnswerRepository questionAnswerRepository,
            QuestionOptionRepository questionOptionRepository,
            CourseAccessService courseAccessService,
            StudySessionRepository studySessionRepository,
            LessonProgressRepository lessonProgressRepository) {
        this.userSubmissionRepository = userSubmissionRepository;
        this.exerciseRepository = exerciseRepository;
        this.questionAnswerRepository = questionAnswerRepository;
        this.questionOptionRepository = questionOptionRepository;
        this.courseAccessService = courseAccessService;
        this.studySessionRepository = studySessionRepository;
        this.lessonProgressRepository = lessonProgressRepository;
    }

    @Override
    public List<SubmissionSummaryResponse> getExerciseHistory(UUID exerciseId, String email) {
        User user = courseAccessService.requireUserByEmail(email);
        if (!exerciseRepository.existsById(exerciseId)) {
            throw new ResourceNotFoundException("Exercise not found: " + exerciseId);
        }
        return userSubmissionRepository
                .findByUserIdAndExerciseIdOrderByAttemptNumberDesc(user.getId(), exerciseId)
                .stream()
                .map(SubmissionServiceImpl::toSummary)
                .toList();
    }

    @Override
    public List<SubmissionSummaryResponse> getMySubmissions(String email) {
        User user = courseAccessService.requireUserByEmail(email);
        return userSubmissionRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(SubmissionServiceImpl::toSummary)
                .toList();
    }

    @Override
    public SubmissionDetailResponse getSubmissionDetail(UUID submissionId, String email) {
        User user = courseAccessService.requireUserByEmail(email);
        UserSubmission submission = userSubmissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Submission not found: " + submissionId));
        assertCanViewSubmission(submission, user);
        return buildDetailResponse(submission);
    }

    @Override
    public AudioAsset loadSpeakingAudio(UUID submissionId, String email) {
        User user = courseAccessService.requireUserByEmail(email);
        UserSubmission submission = userSubmissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Submission not found: " + submissionId));
        assertCanViewSubmission(submission, user);

        List<QuestionAnswer> answers = questionAnswerRepository.findBySubmissionId(submissionId);
        String filename = null;
        for (QuestionAnswer a : answers) {
            if (a.getAiEvaluationMeta() != null && a.getAiEvaluationMeta().get("audio_filename") != null) {
                filename = String.valueOf(a.getAiEvaluationMeta().get("audio_filename")).trim();
                break;
            }
        }

        Path dir = Paths.get(audioDir).toAbsolutePath().normalize();
        Path resolved = null;
        if (filename != null && !filename.isBlank() && !filename.contains("/") && !filename.contains("\\")) {
            Path candidate = dir.resolve(filename).normalize();
            if (candidate.startsWith(dir) && Files.isRegularFile(candidate)) {
                resolved = candidate;
            }
        }
        if (resolved == null) {
            for (String ext : List.of("webm", "mp3", "wav", "m4a", "ogg", "aac", "flac")) {
                Path candidate = dir.resolve(submissionId + "." + ext).normalize();
                if (candidate.startsWith(dir) && Files.isRegularFile(candidate)) {
                    resolved = candidate;
                    break;
                }
            }
        }
        if (resolved == null) {
            throw new ResourceNotFoundException("Speaking audio recording is not available for this submission");
        }
        String fname = resolved.getFileName().toString();
        return new AudioAsset(resolved, detectAudioMime(fname), fname);
    }

    @Override
    @Transactional
    public SubmissionDetailResponse appealSubmission(
            UUID submissionId, String email, AppealSubmissionRequest request) {
        User student = courseAccessService.requireUserByEmail(email);
        UserSubmission submission = userSubmissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Submission not found: " + submissionId));
        if (!submission.getUser().getId().equals(student.getId())) {
            throw new ForbiddenException("You can only appeal your own submissions");
        }
        if (submission.getStatus() != SubmissionStatus.GRADED) {
            throw new BadRequestException("APPEAL_NOT_ALLOWED", "Chỉ có thể phúc khảo bài đã chấm xong");
        }
        if (submission.getAppealStatus() == AppealStatus.PENDING) {
            throw new BadRequestException("APPEAL_ALREADY_PENDING", "Bài nộp này đang chờ giảng viên phúc khảo");
        }

        submission.setAppealStatus(AppealStatus.PENDING);
        submission.setAppealReason(request.getReason().trim());
        submission.setAppealedAt(LocalDateTime.now());
        UserSubmission saved = userSubmissionRepository.save(submission);
        return buildDetailResponse(saved);
    }

    @Override
    @Transactional
    public SubmissionDetailResponse reviewSubmission(
            UUID submissionId, String actorEmail, TeacherReviewSubmissionRequest request) {
        UserSubmission submission = userSubmissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Submission not found: " + submissionId));
        User reviewer = courseAccessService.requireCourseManager(submission.getExercise().getCourse(), actorEmail);

        if (request.getOverrideScore() != null) {
            submission.setTeacherOverrideScore(request.getOverrideScore());
            submission.setScore(request.getOverrideScore());
            if (submission.getAiScore() != null) {
                submission.setAiScore(request.getOverrideScore());
            }
        }
        submission.setTeacherReviewNote(request.getReviewNote().trim());
        submission.setReviewedBy(reviewer.getFullName());
        submission.setReviewedAt(LocalDateTime.now());
        submission.setAppealStatus(AppealStatus.RESOLVED);
        UserSubmission saved = userSubmissionRepository.save(submission);
        if (notificationService != null) {
            notificationService.notifyUser(
                    saved.getUser(),
                    "Giảng viên đã chấm phúc khảo bài làm của bạn",
                    "Bài \"" + saved.getExercise().getTitle() + "\" đã được " + reviewer.getFullName()
                            + " chấm lại: Band " + saved.getScore() + ".",
                    NotificationType.APPEAL,
                    "/submissions/" + saved.getId()
            );
        }
        return buildDetailResponse(saved);
    }

    @Override
    public MyLearningAnalyticsResponse getMyLearningAnalytics(String email) {
        User user = courseAccessService.requireUserByEmail(email);
        List<UserSubmission> subs = userSubmissionRepository.findByUserIdOrderByCreatedAtDesc(user.getId());

        TreeSet<LocalDate> activeDates = new TreeSet<>();
        for (UserSubmission s : subs) {
            LocalDateTime ts = s.getSubmittedAt() != null ? s.getSubmittedAt() : s.getCreatedAt();
            if (ts != null) {
                activeDates.add(ts.toLocalDate());
            }
        }
        if (lessonProgressRepository != null) {
            for (LessonProgress lp : lessonProgressRepository.findByUserId(user.getId())) {
                LocalDateTime ts = lp.getCompletedAt() != null ? lp.getCompletedAt() : lp.getUpdatedAt();
                if (ts != null) {
                    activeDates.add(ts.toLocalDate());
                }
            }
        }
        if (studySessionRepository != null) {
            for (StudySession ss : studySessionRepository.findByUserIdOrderByStartedAtDesc(user.getId())) {
                if (ss.getStartedAt() != null) {
                    activeDates.add(ss.getStartedAt().toLocalDate());
                }
            }
        }

        LocalDate today = LocalDate.now();
        int currentStreak = 0;
        LocalDate cursor = activeDates.contains(today) ? today : today.minusDays(1);
        while (activeDates.contains(cursor)) {
            currentStreak++;
            cursor = cursor.minusDays(1);
        }

        int longestStreak = 0;
        int run = 0;
        LocalDate prev = null;
        for (LocalDate d : activeDates) {
            if (prev != null && prev.plusDays(1).equals(d)) {
                run++;
            } else {
                run = 1;
            }
            if (run > longestStreak) {
                longestStreak = run;
            }
            prev = d;
        }

        List<DayActivity> last7Days = new ArrayList<>(7);
        for (int i = 6; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            last7Days.add(new DayActivity(d, activeDates.contains(d)));
        }

        List<UUID> gradedIds = subs.stream()
                .filter(s -> s.getStatus() == SubmissionStatus.GRADED)
                .map(UserSubmission::getId)
                .toList();
        List<QuestionTypeStat> qTypeStats = List.of();
        if (!gradedIds.isEmpty()) {
            List<QuestionAnswer> answers = questionAnswerRepository.findBySubmissionIdInWithQuestion(gradedIds);
            Map<QuestionType, long[]> counts = new EnumMap<>(QuestionType.class);
            for (QuestionAnswer a : answers) {
                if (a.getQuestion() == null || a.getCorrect() == null) {
                    continue;
                }
                QuestionType qt = a.getQuestion().getQuestionType();
                if (!OBJECTIVE_TYPES.contains(qt)) {
                    continue;
                }
                long[] pair = counts.computeIfAbsent(qt, k -> new long[2]);
                pair[0]++;
                if (Boolean.TRUE.equals(a.getCorrect())) {
                    pair[1]++;
                }
            }
            qTypeStats = counts.entrySet().stream()
                    .map(entry -> {
                        long total = entry.getValue()[0];
                        long correct = entry.getValue()[1];
                        BigDecimal acc = total > 0
                                ? BigDecimal.valueOf(correct)
                                        .multiply(BigDecimal.valueOf(100))
                                        .divide(BigDecimal.valueOf(total), 1, RoundingMode.HALF_UP)
                                : BigDecimal.ZERO;
                        return new QuestionTypeStat(entry.getKey(), total, correct, acc);
                    })
                    .sorted(Comparator.comparing(QuestionTypeStat::accuracyPct))
                    .toList();
        }

        return new MyLearningAnalyticsResponse(
                currentStreak,
                longestStreak,
                activeDates.size(),
                last7Days,
                qTypeStats
        );
    }

    private void assertCanViewSubmission(UserSubmission submission, User user) {
        Exercise exercise = submission.getExercise();
        if (user.getRole() == Role.STUDENT && !submission.getUser().getId().equals(user.getId())) {
            throw new ForbiddenException("You can only view your own submissions");
        }
        if (user.getRole() == Role.TEACHER
                && !submission.getUser().getId().equals(user.getId())
                && (exercise.getCourse() == null || exercise.getCourse().getTeacher() == null
                        || !exercise.getCourse().getTeacher().getId().equals(user.getId()))) {
            throw new ForbiddenException("You can only view submissions for your own courses");
        }
    }

    private SubmissionDetailResponse buildDetailResponse(UserSubmission submission) {
        Exercise exercise = submission.getExercise();
        UUID submissionId = submission.getId();

        List<QuestionAnswer> answers = questionAnswerRepository.findBySubmissionId(submissionId);
        List<UUID> questionIds = answers.stream().map(a -> a.getQuestion().getId()).toList();
        Map<UUID, List<QuestionOption>> optionsByQuestion = questionIds.isEmpty()
                ? Collections.emptyMap()
                : questionOptionRepository.findByQuestionIdInOrderByOrderingAsc(questionIds).stream()
                        .collect(Collectors.groupingBy(o -> o.getQuestion().getId()));

        List<AnswerDetail> answerDetails = answers.stream()
                .map(a -> {
                    Question q = a.getQuestion();
                    List<QuestionOption> qOptions = optionsByQuestion.getOrDefault(q.getId(), Collections.emptyList());
                    Map<UUID, String> optionTextById = qOptions.stream()
                            .collect(Collectors.toMap(QuestionOption::getId, QuestionOption::getOptionText, (x, y) -> x));
                    List<String> selectedTexts = a.getSelectedOptions() == null
                            ? Collections.emptyList()
                            : a.getSelectedOptions().stream()
                                    .map(optionTextById::get)
                                    .filter(Objects::nonNull)
                                    .toList();
                    List<String> correctTexts = qOptions.stream()
                            .filter(o -> Boolean.TRUE.equals(o.getCorrect()))
                            .map(QuestionOption::getOptionText)
                            .toList();
                    String safeMediaUrl = a.getMediaUrl() != null && a.getMediaUrl().startsWith("file:")
                            ? "/api/v1/submissions/" + submissionId + "/audio"
                            : a.getMediaUrl();
                    return new AnswerDetail(
                            q.getId(),
                            q.getQuestionText(),
                            q.getQuestionType(),
                            a.getAnswerText(),
                            a.getSelectedOptions(),
                            selectedTexts,
                            safeMediaUrl,
                            a.getCorrect(),
                            a.getPointsEarned(),
                            a.getAiPoints(),
                            a.getAiFeedback(),
                            a.getAiEvaluationMeta(),
                            q.getExplanation(),
                            correctTexts
                    );
                })
                .toList();

        Integer timeSpentSeconds = studySessionRepository != null
                ? studySessionRepository.findFirstBySubmissionIdOrderByCreatedAtDesc(submissionId)
                        .map(StudySession::getTotalDurationSec)
                        .orElse(null)
                : null;

        return new SubmissionDetailResponse(
                submission.getId(),
                submission.getUser().getId(),
                exercise.getId(),
                exercise.getTitle(),
                exercise.getExerciseType(),
                exercise.getSkillType(),
                submission.getAttemptNumber(),
                submission.getScore(),
                submission.getMaxScore(),
                submission.getAiScore(),
                submission.getAiFeedback(),
                submission.getGradingMethod(),
                submission.getStatus(),
                timeSpentSeconds,
                submission.getSubmittedAt(),
                submission.getGradedAt(),
                submission.getAppealStatus() != null ? submission.getAppealStatus() : AppealStatus.NONE,
                submission.getAppealReason(),
                submission.getAppealedAt(),
                submission.getTeacherOverrideScore(),
                submission.getTeacherReviewNote(),
                submission.getReviewedBy(),
                submission.getReviewedAt(),
                answerDetails
        );
    }

    private static String detectAudioMime(String filename) {
        String lower = filename.toLowerCase(Locale.ROOT);
        if (lower.endsWith(".mp3")) {
            return "audio/mpeg";
        }
        if (lower.endsWith(".wav")) {
            return "audio/wav";
        }
        if (lower.endsWith(".m4a")) {
            return "audio/mp4";
        }
        if (lower.endsWith(".ogg")) {
            return "audio/ogg";
        }
        if (lower.endsWith(".flac")) {
            return "audio/flac";
        }
        if (lower.endsWith(".aac")) {
            return "audio/aac";
        }
        return "audio/webm";
    }

    private static SubmissionSummaryResponse toSummary(UserSubmission sub) {
        Exercise ex = sub.getExercise();
        return new SubmissionSummaryResponse(
                sub.getId(),
                ex.getId(),
                ex.getTitle(),
                ex.getExerciseType(),
                ex.getSkillType(),
                sub.getAttemptNumber(),
                sub.getScore(),
                sub.getMaxScore(),
                sub.getAiScore(),
                sub.getGradingMethod(),
                sub.getStatus(),
                sub.getSubmittedAt(),
                sub.getGradedAt()
        );
    }
}
