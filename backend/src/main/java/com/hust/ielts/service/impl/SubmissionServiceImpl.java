package com.hust.ielts.service.impl;

import com.hust.ielts.dto.response.SubmissionDetailResponse;
import com.hust.ielts.dto.response.SubmissionDetailResponse.AnswerDetail;
import com.hust.ielts.dto.response.SubmissionSummaryResponse;
import com.hust.ielts.entity.Exercise;
import com.hust.ielts.entity.Question;
import com.hust.ielts.entity.QuestionAnswer;
import com.hust.ielts.entity.QuestionOption;
import com.hust.ielts.entity.User;
import com.hust.ielts.entity.UserSubmission;
import com.hust.ielts.enums.Role;
import com.hust.ielts.exception.ForbiddenException;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.ExerciseRepository;
import com.hust.ielts.repository.QuestionAnswerRepository;
import com.hust.ielts.repository.QuestionOptionRepository;
import com.hust.ielts.repository.UserSubmissionRepository;
import com.hust.ielts.service.CourseAccessService;
import com.hust.ielts.service.SubmissionService;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SubmissionServiceImpl implements SubmissionService {

    private final UserSubmissionRepository userSubmissionRepository;
    private final ExerciseRepository exerciseRepository;
    private final QuestionAnswerRepository questionAnswerRepository;
    private final QuestionOptionRepository questionOptionRepository;
    private final CourseAccessService courseAccessService;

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

        if (user.getRole() == Role.STUDENT && !submission.getUser().getId().equals(user.getId())) {
            throw new ForbiddenException("You can only view your own submissions");
        }

        List<QuestionAnswer> answers = questionAnswerRepository.findBySubmissionId(submissionId);
        List<UUID> questionIds = answers.stream().map(a -> a.getQuestion().getId()).toList();
        Map<UUID, List<QuestionOption>> optionsByQuestion = questionIds.isEmpty()
                ? Collections.emptyMap()
                : questionOptionRepository.findByQuestionIdInOrderByOrderingAsc(questionIds).stream()
                        .collect(Collectors.groupingBy(o -> o.getQuestion().getId()));

        List<AnswerDetail> answerDetails = answers.stream()
                .map(a -> {
                    Question q = a.getQuestion();
                    List<String> correctTexts = optionsByQuestion
                            .getOrDefault(q.getId(), Collections.emptyList())
                            .stream()
                            .filter(o -> Boolean.TRUE.equals(o.getCorrect()))
                            .map(QuestionOption::getOptionText)
                            .toList();
                    return new AnswerDetail(
                            q.getId(),
                            q.getQuestionText(),
                            q.getQuestionType(),
                            a.getAnswerText(),
                            a.getSelectedOptions(),
                            a.getMediaUrl(),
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

        Exercise exercise = submission.getExercise();
        return new SubmissionDetailResponse(
                submission.getId(),
                submission.getUser().getId(),
                exercise.getId(),
                exercise.getTitle(),
                exercise.getSkillType(),
                submission.getAttemptNumber(),
                submission.getScore(),
                submission.getMaxScore(),
                submission.getAiScore(),
                submission.getAiFeedback(),
                submission.getGradingMethod(),
                submission.getStatus(),
                submission.getSubmittedAt(),
                submission.getGradedAt(),
                answerDetails
        );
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
