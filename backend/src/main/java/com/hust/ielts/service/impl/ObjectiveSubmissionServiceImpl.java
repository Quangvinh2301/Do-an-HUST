package com.hust.ielts.service.impl;

import com.hust.ielts.dto.request.ObjectiveSubmissionRequest;
import com.hust.ielts.dto.response.ObjectiveSubmissionResultResponse;
import com.hust.ielts.dto.response.ObjectiveSubmissionResultResponse.IncorrectQuestionItem;
import com.hust.ielts.dto.response.ObjectiveSubmissionResultResponse.QuestionTypeStat;
import com.hust.ielts.entity.Exercise;
import com.hust.ielts.entity.FinalExamSession;
import com.hust.ielts.entity.Question;
import com.hust.ielts.entity.QuestionAnswer;
import com.hust.ielts.entity.QuestionOption;
import com.hust.ielts.entity.User;
import com.hust.ielts.entity.UserSubmission;
import com.hust.ielts.enums.ExerciseType;
import com.hust.ielts.enums.GradingMethod;
import com.hust.ielts.enums.QuestionType;
import com.hust.ielts.enums.SkillType;
import com.hust.ielts.enums.SubmissionStatus;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.exception.ConflictException;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.ExerciseRepository;
import com.hust.ielts.repository.QuestionAnswerRepository;
import com.hust.ielts.repository.QuestionOptionRepository;
import com.hust.ielts.repository.QuestionRepository;
import com.hust.ielts.repository.UserSubmissionRepository;
import com.hust.ielts.service.CourseAccessService;
import com.hust.ielts.service.FinalExamService;
import com.hust.ielts.service.ObjectiveSubmissionService;
import com.hust.ielts.service.grading.BandConverter;
import com.hust.ielts.service.grading.ObjectiveAnswerEvaluator;
import com.hust.ielts.service.grading.ObjectiveAnswerEvaluator.Evaluation;
import com.hust.ielts.service.notification.NotificationTriggerService;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ObjectiveSubmissionServiceImpl implements ObjectiveSubmissionService {

    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);
    private static final Set<SkillType> OBJECTIVE_SKILLS = Set.of(SkillType.READING, SkillType.LISTENING);

    private final ExerciseRepository exerciseRepository;
    private final QuestionRepository questionRepository;
    private final QuestionOptionRepository questionOptionRepository;
    private final UserSubmissionRepository userSubmissionRepository;
    private final QuestionAnswerRepository questionAnswerRepository;
    private final CourseAccessService courseAccessService;
    private final FinalExamService finalExamService;
    private final ObjectiveAnswerEvaluator evaluator;
    private final BandConverter bandConverter;
    private final NotificationTriggerService notificationTriggerService;

    public ObjectiveSubmissionServiceImpl(
            ExerciseRepository exerciseRepository,
            QuestionRepository questionRepository,
            QuestionOptionRepository questionOptionRepository,
            UserSubmissionRepository userSubmissionRepository,
            QuestionAnswerRepository questionAnswerRepository,
            CourseAccessService courseAccessService,
            FinalExamService finalExamService,
            ObjectiveAnswerEvaluator evaluator,
            BandConverter bandConverter) {
        this(exerciseRepository, questionRepository, questionOptionRepository, userSubmissionRepository,
                questionAnswerRepository, courseAccessService, finalExamService, evaluator, bandConverter, null);
    }

    @Autowired
    public ObjectiveSubmissionServiceImpl(
            ExerciseRepository exerciseRepository,
            QuestionRepository questionRepository,
            QuestionOptionRepository questionOptionRepository,
            UserSubmissionRepository userSubmissionRepository,
            QuestionAnswerRepository questionAnswerRepository,
            CourseAccessService courseAccessService,
            FinalExamService finalExamService,
            ObjectiveAnswerEvaluator evaluator,
            BandConverter bandConverter,
            NotificationTriggerService notificationTriggerService) {
        this.exerciseRepository = exerciseRepository;
        this.questionRepository = questionRepository;
        this.questionOptionRepository = questionOptionRepository;
        this.userSubmissionRepository = userSubmissionRepository;
        this.questionAnswerRepository = questionAnswerRepository;
        this.courseAccessService = courseAccessService;
        this.finalExamService = finalExamService;
        this.evaluator = evaluator;
        this.bandConverter = bandConverter;
        this.notificationTriggerService = notificationTriggerService;
    }

    @Override
    @Transactional
    public ObjectiveSubmissionResultResponse submit(UUID exerciseId, String email, ObjectiveSubmissionRequest request) {
        Exercise exercise = exerciseRepository.findById(exerciseId)
                .orElseThrow(() -> new ResourceNotFoundException("Exercise not found: " + exerciseId));
        if (!OBJECTIVE_SKILLS.contains(exercise.getSkillType())) {
            throw new BadRequestException("INVALID_EXERCISE", "This exercise is not graded automatically");
        }

        User student = courseAccessService.requireStudent(email);
        courseAccessService.requireEnrolled(exercise.getCourse().getId(), student);

        FinalExamSession finalExamSession = exercise.getExerciseType() == ExerciseType.FINAL_EXAM
                ? finalExamService.requireActiveSession(student.getId(), exercise)
                : null;

        List<Question> questions = questionRepository.findByExerciseIdOrderByOrderingAsc(exerciseId);
        if (questions.isEmpty()) {
            throw new BadRequestException("INVALID_EXERCISE", "This exercise has no questions yet");
        }
        if (questions.stream().anyMatch(q -> !evaluator.isGradable(q.getQuestionType()))) {
            throw new BadRequestException("INVALID_EXERCISE",
                    "This exercise contains questions that are not graded automatically");
        }

        List<UserSubmission> previous = userSubmissionRepository
                .findByUserIdAndExerciseIdOrderByAttemptNumberDesc(student.getId(), exerciseId);
        if (exercise.getMaxAttempts() != null && exercise.getMaxAttempts() > 0
                && previous.size() >= exercise.getMaxAttempts()) {
            throw new ConflictException("MAX_ATTEMPTS_REACHED",
                    "Maximum attempts (" + exercise.getMaxAttempts() + ") reached for this exercise");
        }

        Map<UUID, List<QuestionOption>> optionsByQuestion = questionOptionRepository
                .findByQuestionIdInOrderByOrderingAsc(questions.stream().map(Question::getId).toList())
                .stream()
                .collect(Collectors.groupingBy(o -> o.getQuestion().getId()));

        Map<String, Object> submittedAnswers = request.getAnswers() != null
                ? request.getAnswers()
                : Collections.emptyMap();

        for (Question q : questions) {
            Object raw = submittedAnswers.get(q.getId().toString());
            Optional<String> validationError = evaluator.validate(
                    q, optionsByQuestion.getOrDefault(q.getId(), Collections.emptyList()), raw);
            if (validationError.isPresent()) {
                throw new BadRequestException("INVALID_ANSWER",
                        "Question " + q.getId() + ": " + validationError.get());
            }
        }

        int attemptNumber = previous.isEmpty() ? 1 : previous.get(0).getAttemptNumber() + 1;
        LocalDateTime now = LocalDateTime.now();

        BigDecimal totalScore = BigDecimal.ZERO;
        BigDecimal maxScore = BigDecimal.ZERO;
        int correctCount = 0;

        Map<QuestionType, int[]> statCounters = new EnumMap<>(QuestionType.class);
        List<IncorrectQuestionItem> incorrectItems = new ArrayList<>();
        List<QuestionAnswer> answerEntities = new ArrayList<>();

        for (Question q : questions) {
            List<QuestionOption> opts = optionsByQuestion.getOrDefault(q.getId(), Collections.emptyList());
            Object raw = submittedAnswers.get(q.getId().toString());
            Evaluation eval = evaluator.evaluate(q, opts, raw);

            BigDecimal qPoints = q.getPoints() != null ? q.getPoints() : BigDecimal.ONE;
            BigDecimal earned = eval.correct() ? qPoints : BigDecimal.ZERO;
            maxScore = maxScore.add(qPoints);
            totalScore = totalScore.add(earned);
            if (eval.correct()) {
                correctCount++;
            } else {
                incorrectItems.add(new IncorrectQuestionItem(
                        q.getId(),
                        q.getQuestionText(),
                        eval.learnerDisplayAnswer(),
                        eval.correctDisplayAnswer(),
                        q.getExplanation()
                ));
            }

            int[] counts = statCounters.computeIfAbsent(q.getQuestionType(), k -> new int[2]);
            counts[1]++;
            if (eval.correct()) {
                counts[0]++;
            }

            QuestionAnswer qa = new QuestionAnswer();
            qa.setQuestion(q);
            qa.setAnswerText(eval.answerText());
            qa.setSelectedOptions(eval.selectedOptionIds());
            qa.setCorrect(eval.correct());
            qa.setPointsEarned(earned);
            answerEntities.add(qa);
        }

        BigDecimal percentage = maxScore.compareTo(BigDecimal.ZERO) > 0
                ? totalScore.multiply(HUNDRED).divide(maxScore, 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        Double rawBand = bandConverter.convert(exercise.getSkillType(), correctCount, questions.size());
        BigDecimal bandScore = rawBand != null ? BigDecimal.valueOf(rawBand).setScale(1, RoundingMode.HALF_UP) : null;

        UserSubmission submission = new UserSubmission();
        submission.setUser(student);
        submission.setExercise(exercise);
        submission.setAttemptNumber(attemptNumber);
        submission.setScore(totalScore);
        submission.setMaxScore(maxScore);
        submission.setGradingMethod(GradingMethod.AUTO);
        submission.setStatus(SubmissionStatus.GRADED);
        submission.setSubmittedAt(now);
        submission.setGradedAt(now);

        UserSubmission savedSubmission;
        try {
            savedSubmission = userSubmissionRepository.saveAndFlush(submission);
        } catch (DataIntegrityViolationException ex) {
            throw new ConflictException("DUPLICATE_SUBMISSION", "Concurrent submission detected, please retry");
        }

        for (QuestionAnswer qa : answerEntities) {
            qa.setSubmission(savedSubmission);
        }
        questionAnswerRepository.saveAll(answerEntities);

        Boolean passed = null;
        if (finalExamSession != null) {
            passed = finalExamService.completeSessionAndUpdateEnrollment(
                    finalExamSession, savedSubmission, percentage, bandScore);
        } else if (exercise.getPassingScore() != null) {
            passed = totalScore.compareTo(exercise.getPassingScore()) >= 0;
        }

        if (notificationTriggerService != null) {
            if (finalExamSession != null) {
                notificationTriggerService.notifyFinalExamResult(
                        student, savedSubmission, bandScore, Boolean.TRUE.equals(passed));
            } else {
                notificationTriggerService.notifySubmissionGraded(student, savedSubmission, bandScore, null);
            }
        }

        List<QuestionTypeStat> stats = statCounters.entrySet().stream()
                .map(e -> new QuestionTypeStat(e.getKey(), e.getValue()[0], e.getValue()[1]))
                .toList();

        return new ObjectiveSubmissionResultResponse(
                savedSubmission.getId(),
                exerciseId,
                attemptNumber,
                totalScore,
                maxScore,
                percentage,
                correctCount,
                questions.size(),
                bandScore,
                passed,
                GradingMethod.AUTO,
                SubmissionStatus.GRADED,
                now,
                stats,
                incorrectItems
        );
    }
}
