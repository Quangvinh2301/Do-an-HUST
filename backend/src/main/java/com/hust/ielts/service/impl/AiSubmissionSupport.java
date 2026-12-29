package com.hust.ielts.service.impl;

import com.hust.ielts.entity.Exercise;
import com.hust.ielts.entity.FinalExamSession;
import com.hust.ielts.entity.Question;
import com.hust.ielts.entity.QuestionAnswer;
import com.hust.ielts.entity.User;
import com.hust.ielts.entity.UserSubmission;
import com.hust.ielts.enums.ExerciseType;
import com.hust.ielts.enums.GradingMethod;
import com.hust.ielts.enums.SkillType;
import com.hust.ielts.enums.SubmissionStatus;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.exception.ConflictException;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.ExerciseRepository;
import com.hust.ielts.repository.FinalExamSessionRepository;
import com.hust.ielts.repository.QuestionAnswerRepository;
import com.hust.ielts.repository.QuestionRepository;
import com.hust.ielts.repository.UserSubmissionRepository;
import com.hust.ielts.service.AiQuotaService;
import com.hust.ielts.service.CourseAccessService;
import com.hust.ielts.service.FinalExamService;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

@Component
public class AiSubmissionSupport {

    private static final BigDecimal MAX_IELTS_BAND = BigDecimal.valueOf(9.0);

    private final ExerciseRepository exerciseRepository;
    private final QuestionRepository questionRepository;
    private final UserSubmissionRepository userSubmissionRepository;
    private final QuestionAnswerRepository questionAnswerRepository;
    private final CourseAccessService courseAccessService;
    private final FinalExamService finalExamService;
    private final FinalExamSessionRepository finalExamSessionRepository;
    private final TransactionTemplate transactionTemplate;
    private final AiQuotaService aiQuotaService;

    public AiSubmissionSupport(
            ExerciseRepository exerciseRepository,
            QuestionRepository questionRepository,
            UserSubmissionRepository userSubmissionRepository,
            QuestionAnswerRepository questionAnswerRepository,
            CourseAccessService courseAccessService,
            FinalExamService finalExamService,
            FinalExamSessionRepository finalExamSessionRepository,
            TransactionTemplate transactionTemplate) {
        this(exerciseRepository, questionRepository, userSubmissionRepository, questionAnswerRepository,
                courseAccessService, finalExamService, finalExamSessionRepository, transactionTemplate, null);
    }

    @Autowired
    public AiSubmissionSupport(
            ExerciseRepository exerciseRepository,
            QuestionRepository questionRepository,
            UserSubmissionRepository userSubmissionRepository,
            QuestionAnswerRepository questionAnswerRepository,
            CourseAccessService courseAccessService,
            FinalExamService finalExamService,
            FinalExamSessionRepository finalExamSessionRepository,
            TransactionTemplate transactionTemplate,
            AiQuotaService aiQuotaService) {
        this.exerciseRepository = exerciseRepository;
        this.questionRepository = questionRepository;
        this.userSubmissionRepository = userSubmissionRepository;
        this.questionAnswerRepository = questionAnswerRepository;
        this.courseAccessService = courseAccessService;
        this.finalExamService = finalExamService;
        this.finalExamSessionRepository = finalExamSessionRepository;
        this.transactionTemplate = transactionTemplate;
        this.aiQuotaService = aiQuotaService;
    }

    public PendingAiAttempt startAttempt(UUID exerciseId, String email, SkillType expectedSkill) {
        return transactionTemplate.execute(status -> {
            Exercise exercise = exerciseRepository.findById(exerciseId)
                    .orElseThrow(() -> new ResourceNotFoundException("Exercise not found: " + exerciseId));
            if (exercise.getSkillType() != expectedSkill) {
                throw new BadRequestException("INVALID_EXERCISE",
                        "Exercise skill must be " + expectedSkill + " for this endpoint");
            }

            User student = courseAccessService.requireStudent(email);
            courseAccessService.requireEnrolled(exercise.getCourse().getId(), student);
            if (aiQuotaService != null) {
                aiQuotaService.consumeAiGradingQuota(student);
            }

            FinalExamSession finalExamSession = exercise.getExerciseType() == ExerciseType.FINAL_EXAM
                    ? finalExamService.requireActiveSession(student.getId(), exercise)
                    : null;

            List<Question> questions = questionRepository.findByExerciseIdOrderByOrderingAsc(exerciseId);
            if (questions.isEmpty()) {
                throw new BadRequestException("INVALID_EXERCISE", "This exercise has no prompt question yet");
            }

            List<UserSubmission> previous = userSubmissionRepository
                    .findByUserIdAndExerciseIdOrderByAttemptNumberDesc(student.getId(), exerciseId);
            long countedAttempts = previous.stream()
                    .filter(s -> s.getStatus() == SubmissionStatus.GRADED
                            || s.getStatus() == SubmissionStatus.SUBMITTED
                            || s.getStatus() == SubmissionStatus.GRADING)
                    .count();
            if (exercise.getMaxAttempts() != null && exercise.getMaxAttempts() > 0
                    && countedAttempts >= exercise.getMaxAttempts()) {
                throw new ConflictException("MAX_ATTEMPTS_REACHED",
                        "Maximum attempts (" + exercise.getMaxAttempts() + ") reached for this exercise");
            }

            int attemptNumber = previous.isEmpty() ? 1 : previous.get(0).getAttemptNumber() + 1;
            UserSubmission submission = new UserSubmission();
            submission.setUser(student);
            submission.setExercise(exercise);
            submission.setAttemptNumber(attemptNumber);
            submission.setMaxScore(MAX_IELTS_BAND);
            submission.setGradingMethod(GradingMethod.AI);
            submission.setStatus(SubmissionStatus.GRADING);
            submission.setSubmittedAt(LocalDateTime.now());

            UserSubmission saved;
            try {
                saved = userSubmissionRepository.saveAndFlush(submission);
            } catch (DataIntegrityViolationException ex) {
                throw new ConflictException("DUPLICATE_SUBMISSION", "Concurrent submission detected, please retry");
            }

            Question promptQuestion = questions.get(0);
            return new PendingAiAttempt(
                    saved.getId(),
                    attemptNumber,
                    promptQuestion.getId(),
                    buildPromptText(exercise, promptQuestion),
                    finalExamSession != null ? finalExamSession.getId() : null
            );
        });
    }

    public FinalizedAiAttempt completeAttempt(
            PendingAiAttempt pending,
            BigDecimal overallBand,
            String summary,
            String answerText,
            String mediaUrl,
            Map<String, Object> evaluationMeta) {
        return transactionTemplate.execute(status -> {
            LocalDateTime now = LocalDateTime.now();
            UserSubmission submission = userSubmissionRepository.findById(pending.submissionId())
                    .orElseThrow(() -> new ResourceNotFoundException("Submission not found: " + pending.submissionId()));
            Question question = questionRepository.findById(pending.questionId())
                    .orElseThrow(() -> new ResourceNotFoundException("Question not found: " + pending.questionId()));

            submission.setScore(overallBand);
            submission.setMaxScore(MAX_IELTS_BAND);
            submission.setAiScore(overallBand);
            submission.setAiFeedback(summary);
            submission.setStatus(SubmissionStatus.GRADED);
            submission.setGradedAt(now);
            UserSubmission savedSubmission = userSubmissionRepository.save(submission);

            QuestionAnswer answer = new QuestionAnswer();
            answer.setSubmission(savedSubmission);
            answer.setQuestion(question);
            answer.setAnswerText(answerText);
            answer.setMediaUrl(mediaUrl);
            answer.setPointsEarned(overallBand);
            answer.setAiPoints(overallBand);
            answer.setAiFeedback(summary);
            answer.setAiEvaluationMeta(evaluationMeta);
            questionAnswerRepository.save(answer);

            Boolean passed = null;
            if (pending.finalExamSessionId() != null) {
                // Session was already verified as active at startAttempt() before AI grading began;
                // look up by id so submissions started on time do not fail if AI latency crosses expiresAt.
                FinalExamSession session = finalExamSessionRepository.findById(pending.finalExamSessionId())
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "FinalExamSession not found: " + pending.finalExamSessionId()));
                passed = finalExamService.completeSessionAndUpdateEnrollment(
                        session, savedSubmission, overallBand, overallBand);
            } else if (submission.getExercise().getPassingScore() != null) {
                passed = overallBand.compareTo(submission.getExercise().getPassingScore()) >= 0;
            }

            return new FinalizedAiAttempt(savedSubmission.getId(), passed, now);
        });
    }

    public void markFailed(UUID submissionId, String reason) {
        transactionTemplate.executeWithoutResult(status ->
                userSubmissionRepository.findById(submissionId).ifPresent(sub -> {
                    boolean shouldRefund = sub.getStatus() == SubmissionStatus.GRADING;
                    sub.setStatus(SubmissionStatus.FAILED);
                    sub.setAiFeedback(reason);
                    userSubmissionRepository.save(sub);
                    if (shouldRefund && aiQuotaService != null) {
                        aiQuotaService.refundAiGradingQuota(sub.getUser());
                    }
                }));
    }

    private static String buildPromptText(Exercise exercise, Question question) {
        if (exercise.getInstruction() == null || exercise.getInstruction().isBlank()) {
            return question.getQuestionText();
        }
        return exercise.getInstruction() + "\n" + question.getQuestionText();
    }

    public record PendingAiAttempt(
            UUID submissionId,
            int attemptNumber,
            UUID questionId,
            String promptText,
            UUID finalExamSessionId
    ) {
    }

    public record FinalizedAiAttempt(
            UUID submissionId,
            Boolean passed,
            LocalDateTime gradedAt
    ) {
    }
}
