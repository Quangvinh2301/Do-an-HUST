package com.hust.ielts.service.impl;

import com.hust.ielts.dto.request.CheckQuizAnswerRequest;
import com.hust.ielts.dto.request.CreateExerciseRequest;
import com.hust.ielts.dto.request.CreateExerciseRequest.QuestionGroupInput;
import com.hust.ielts.dto.request.CreateExerciseRequest.QuestionInput;
import com.hust.ielts.dto.request.CreateExerciseRequest.QuestionOptionInput;
import com.hust.ielts.dto.response.CheckQuizAnswerResponse;
import com.hust.ielts.dto.response.ExerciseManageResponse;
import com.hust.ielts.dto.response.ExerciseManageResponse.GroupDetail;
import com.hust.ielts.dto.response.ExerciseManageResponse.OptionDetail;
import com.hust.ielts.dto.response.ExerciseManageResponse.QuestionDetail;
import com.hust.ielts.dto.response.ExercisePracticeResponse;
import com.hust.ielts.dto.response.ExercisePracticeResponse.QuestionGroupPractice;
import com.hust.ielts.dto.response.ExercisePracticeResponse.QuestionOptionPractice;
import com.hust.ielts.dto.response.ExercisePracticeResponse.QuestionPractice;
import com.hust.ielts.dto.response.ExerciseResponse;
import com.hust.ielts.entity.Course;
import com.hust.ielts.entity.Exercise;
import com.hust.ielts.entity.FinalExamSession;
import com.hust.ielts.entity.Lesson;
import com.hust.ielts.entity.Question;
import com.hust.ielts.entity.QuestionGroup;
import com.hust.ielts.entity.QuestionOption;
import com.hust.ielts.entity.User;
import com.hust.ielts.entity.UserSubmission;
import com.hust.ielts.enums.ExerciseType;
import com.hust.ielts.enums.QuestionType;
import com.hust.ielts.enums.Role;
import com.hust.ielts.enums.SkillType;
import com.hust.ielts.enums.SubmissionStatus;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.exception.ForbiddenException;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.CourseRepository;
import com.hust.ielts.repository.ExerciseRepository;
import com.hust.ielts.repository.FinalExamSessionRepository;
import com.hust.ielts.repository.LessonRepository;
import com.hust.ielts.repository.QuestionGroupRepository;
import com.hust.ielts.repository.QuestionOptionRepository;
import com.hust.ielts.repository.QuestionRepository;
import com.hust.ielts.repository.UserSubmissionRepository;
import com.hust.ielts.service.CourseAccessService;
import com.hust.ielts.service.ExerciseService;
import com.hust.ielts.service.grading.ObjectiveAnswerEvaluator;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ExerciseServiceImpl implements ExerciseService {

    private final ExerciseRepository exerciseRepository;
    private final CourseRepository courseRepository;
    private final LessonRepository lessonRepository;
    private final QuestionGroupRepository questionGroupRepository;
    private final QuestionRepository questionRepository;
    private final QuestionOptionRepository questionOptionRepository;
    private final CourseAccessService courseAccessService;
    private final FinalExamSessionRepository finalExamSessionRepository;
    private final UserSubmissionRepository userSubmissionRepository;
    private final ObjectiveAnswerEvaluator objectiveAnswerEvaluator;

    public ExerciseServiceImpl(
            ExerciseRepository exerciseRepository,
            CourseRepository courseRepository,
            LessonRepository lessonRepository,
            QuestionGroupRepository questionGroupRepository,
            QuestionRepository questionRepository,
            QuestionOptionRepository questionOptionRepository,
            CourseAccessService courseAccessService) {
        this(exerciseRepository, courseRepository, lessonRepository, questionGroupRepository,
                questionRepository, questionOptionRepository, courseAccessService,
                null, null, new ObjectiveAnswerEvaluator());
    }

    @Autowired
    public ExerciseServiceImpl(
            ExerciseRepository exerciseRepository,
            CourseRepository courseRepository,
            LessonRepository lessonRepository,
            QuestionGroupRepository questionGroupRepository,
            QuestionRepository questionRepository,
            QuestionOptionRepository questionOptionRepository,
            CourseAccessService courseAccessService,
            FinalExamSessionRepository finalExamSessionRepository,
            UserSubmissionRepository userSubmissionRepository,
            ObjectiveAnswerEvaluator objectiveAnswerEvaluator) {
        this.exerciseRepository = exerciseRepository;
        this.courseRepository = courseRepository;
        this.lessonRepository = lessonRepository;
        this.questionGroupRepository = questionGroupRepository;
        this.questionRepository = questionRepository;
        this.questionOptionRepository = questionOptionRepository;
        this.courseAccessService = courseAccessService;
        this.finalExamSessionRepository = finalExamSessionRepository;
        this.userSubmissionRepository = userSubmissionRepository;
        this.objectiveAnswerEvaluator = objectiveAnswerEvaluator != null
                ? objectiveAnswerEvaluator
                : new ObjectiveAnswerEvaluator();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ExerciseResponse> list(
            UUID courseId, UUID lessonId, SkillType skillType, ExerciseType exerciseType, Pageable pageable) {
        return list(courseId, lessonId, skillType, exerciseType, pageable, null);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ExerciseResponse> list(
            UUID courseId, UUID lessonId, SkillType skillType, ExerciseType exerciseType, Pageable pageable, String email) {
        Specification<Exercise> spec = (root, query, cb) -> cb.conjunction();
        if (courseId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("course").get("id"), courseId));
        }
        if (lessonId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("lesson").get("id"), lessonId));
        }
        if (skillType != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("skillType"), skillType));
        }
        if (exerciseType != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("exerciseType"), exerciseType));
        }
        Page<Exercise> page = exerciseRepository.findAll(spec, pageable);
        List<UUID> exerciseIds = page.getContent().stream().map(Exercise::getId).toList();
        if (exerciseIds.isEmpty()) {
            return page.map(ExerciseResponse::from);
        }

        Map<UUID, Long> questionCounts = new HashMap<>();
        for (Object[] row : questionRepository.countGroupedByExerciseIdIn(exerciseIds)) {
            questionCounts.put((UUID) row[0], ((Number) row[1]).longValue());
        }

        Map<UUID, List<UserSubmission>> subsByExercise = Collections.emptyMap();
        if (email != null && !email.isBlank() && userSubmissionRepository != null) {
            User user = courseAccessService.requireUserByEmail(email);
            subsByExercise = userSubmissionRepository.findByUserIdAndExerciseIdIn(user.getId(), exerciseIds)
                    .stream()
                    .filter(s -> s.getStatus() != SubmissionStatus.FAILED)
                    .collect(Collectors.groupingBy(s -> s.getExercise().getId()));
        }

        Map<UUID, List<UserSubmission>> finalSubsMap = subsByExercise;
        return page.map(ex -> {
            long qCount = questionCounts.getOrDefault(ex.getId(), 0L);
            List<UserSubmission> subs = finalSubsMap.getOrDefault(ex.getId(), Collections.emptyList());
            long attempts = subs.size();
            BigDecimal best = subs.stream()
                    .map(UserSubmission::getScore)
                    .filter(Objects::nonNull)
                    .max(BigDecimal::compareTo)
                    .orElse(null);
            return ExerciseResponse.from(ex, qCount, attempts, best);
        });
    }

    @Override
    @Transactional(readOnly = true)
    public ExercisePracticeResponse getForPractice(UUID exerciseId, String email) {
        Exercise exercise = exerciseRepository.findById(exerciseId)
                .orElseThrow(() -> new ResourceNotFoundException("Exercise not found: " + exerciseId));
        User user = courseAccessService.requireUserByEmail(email);
        courseAccessService.requireEnrolled(exercise.getCourse().getId(), user);

        if (exercise.getExerciseType() == ExerciseType.FINAL_EXAM
                && user.getRole() == Role.STUDENT
                && finalExamSessionRepository != null) {
            FinalExamSession activeSession = finalExamSessionRepository
                    .findFirstByUserIdAndExerciseIdAndSubmittedAtIsNullOrderByStartedAtDesc(user.getId(), exerciseId)
                    .orElseThrow(() -> new ForbiddenException("Start the final exam session before accessing questions"));
            if (!activeSession.getExpiresAt().isAfter(LocalDateTime.now())) {
                throw new ForbiddenException("Final exam session has expired");
            }
        }

        List<QuestionGroup> groups = questionGroupRepository.findByExerciseIdOrderByOrderingAsc(exerciseId);
        List<Question> questions = questionRepository.findByExerciseIdOrderByOrderingAsc(exerciseId);

        Map<UUID, List<QuestionOption>> optionsByQuestion = questions.isEmpty()
                ? Collections.emptyMap()
                : questionOptionRepository.findByQuestionIdInOrderByOrderingAsc(
                        questions.stream().map(Question::getId).toList()).stream()
                .collect(Collectors.groupingBy(o -> o.getQuestion().getId()));

        List<QuestionGroupPractice> groupDtos = groups.stream()
                .map(group -> {
                    List<QuestionPractice> groupQuestions = questions.stream()
                            .filter(q -> q.getQuestionGroup() != null
                                    && q.getQuestionGroup().getId().equals(group.getId()))
                            .map(q -> toQuestionPractice(q, optionsByQuestion))
                            .toList();
                    return new QuestionGroupPractice(
                            group.getId(),
                            group.getGroupTitle(),
                            group.getGroupInstruction(),
                            group.getPassageReference(),
                            group.getImageUrl(),
                            group.getQuestionType(),
                            group.getOrdering(),
                            groupQuestions
                    );
                })
                .toList();

        List<QuestionPractice> ungrouped = questions.stream()
                .filter(q -> q.getQuestionGroup() == null)
                .map(q -> toQuestionPractice(q, optionsByQuestion))
                .toList();

        return new ExercisePracticeResponse(
                exercise.getId(),
                exercise.getCourse().getId(),
                exercise.getLesson() != null ? exercise.getLesson().getId() : null,
                exercise.getTitle(),
                exercise.getInstruction(),
                exercise.getExerciseType(),
                exercise.getSkillType(),
                exercise.getAudioUrl(),
                exercise.getTimeLimit(),
                exercise.getMaxAttempts(),
                exercise.getPassingScore(),
                groupDtos,
                ungrouped
        );
    }

    @Override
    @Transactional(readOnly = true)
    public CheckQuizAnswerResponse checkQuizAnswer(
            UUID exerciseId, UUID questionId, CheckQuizAnswerRequest request, String email) {
        Exercise exercise = exerciseRepository.findById(exerciseId)
                .orElseThrow(() -> new ResourceNotFoundException("Exercise not found: " + exerciseId));
        if (exercise.getExerciseType() != ExerciseType.QUIZ) {
            throw new BadRequestException("CHECK_NOT_ALLOWED", "Instant check is only available for QUIZ exercises");
        }
        User user = courseAccessService.requireUserByEmail(email);
        courseAccessService.requireEnrolled(exercise.getCourse().getId(), user);

        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found: " + questionId));
        if (!question.getExercise().getId().equals(exerciseId)) {
            throw new BadRequestException("INVALID_QUESTION", "Question does not belong to this exercise");
        }

        List<QuestionOption> options = questionOptionRepository.findByQuestionIdInOrderByOrderingAsc(List.of(questionId));
        ObjectiveAnswerEvaluator.Evaluation eval = objectiveAnswerEvaluator.evaluate(
                question, options, request != null ? request.getAnswer() : null);
        List<String> correctTexts = options.stream()
                .filter(o -> Boolean.TRUE.equals(o.getCorrect()))
                .map(QuestionOption::getOptionText)
                .toList();
        return new CheckQuizAnswerResponse(questionId, eval.correct(), question.getExplanation(), correctTexts);
    }

    @Override
    @Transactional(readOnly = true)
    public ExerciseManageResponse getForManage(UUID exerciseId, String actorEmail) {
        Exercise exercise = exerciseRepository.findById(exerciseId)
                .orElseThrow(() -> new ResourceNotFoundException("Exercise not found: " + exerciseId));
        courseAccessService.requireCourseManager(exercise.getCourse(), actorEmail);

        List<QuestionGroup> groups = questionGroupRepository.findByExerciseIdOrderByOrderingAsc(exerciseId);
        List<Question> questions = questionRepository.findByExerciseIdOrderByOrderingAsc(exerciseId);
        Map<UUID, List<QuestionOption>> optionsByQuestion = questions.isEmpty()
                ? Collections.emptyMap()
                : questionOptionRepository.findByQuestionIdInOrderByOrderingAsc(
                                questions.stream().map(Question::getId).toList()).stream()
                        .collect(Collectors.groupingBy(o -> o.getQuestion().getId()));

        List<GroupDetail> groupDetails = groups.stream()
                .map(group -> {
                    List<QuestionDetail> groupQuestions = questions.stream()
                            .filter(q -> q.getQuestionGroup() != null
                                    && q.getQuestionGroup().getId().equals(group.getId()))
                            .map(q -> toManageQuestionDetail(q, optionsByQuestion))
                            .toList();
                    return new GroupDetail(
                            group.getId(),
                            group.getGroupTitle(),
                            group.getGroupInstruction(),
                            group.getPassageReference(),
                            group.getImageUrl(),
                            group.getQuestionType(),
                            group.getOrdering(),
                            groupQuestions
                    );
                })
                .toList();

        List<QuestionDetail> ungrouped = questions.stream()
                .filter(q -> q.getQuestionGroup() == null)
                .map(q -> toManageQuestionDetail(q, optionsByQuestion))
                .toList();

        return new ExerciseManageResponse(
                exercise.getId(),
                exercise.getCourse().getId(),
                exercise.getLesson() != null ? exercise.getLesson().getId() : null,
                exercise.getTitle(),
                exercise.getInstruction(),
                exercise.getExerciseType(),
                exercise.getSkillType(),
                exercise.getAudioUrl(),
                exercise.getTimeLimit(),
                exercise.getMaxAttempts(),
                exercise.getPassingScore(),
                exercise.getMandatory(),
                exercise.getOrdering(),
                groupDetails,
                ungrouped
        );
    }

    @Override
    public ExerciseResponse update(UUID exerciseId, CreateExerciseRequest request, String actorEmail) {
        Exercise exercise = exerciseRepository.findById(exerciseId)
                .orElseThrow(() -> new ResourceNotFoundException("Exercise not found: " + exerciseId));
        courseAccessService.requireCourseManager(exercise.getCourse(), actorEmail);

        if (request.getLessonId() != null) {
            Lesson lesson = lessonRepository.findById(request.getLessonId())
                    .orElseThrow(() -> new ResourceNotFoundException("Lesson not found: " + request.getLessonId()));
            if (!lesson.getSection().getCourse().getId().equals(exercise.getCourse().getId())) {
                throw new BadRequestException("INVALID_LESSON", "Lesson does not belong to the specified course");
            }
            exercise.setLesson(lesson);
        } else {
            exercise.setLesson(null);
        }

        exercise.setTitle(request.getTitle());
        exercise.setInstruction(request.getInstruction());
        exercise.setExerciseType(request.getExerciseType());
        exercise.setSkillType(request.getSkillType());
        exercise.setAudioUrl(request.getAudioUrl());
        exercise.setTimeLimit(request.getTimeLimit());
        exercise.setMaxAttempts(request.getMaxAttempts());
        exercise.setPassingScore(request.getPassingScore());
        exercise.setDueDate(request.getDueDate());
        exercise.setMandatory(Boolean.TRUE.equals(request.getMandatory()));
        exercise.setOrdering(request.getOrdering() != null ? request.getOrdering() : exercise.getOrdering());
        Exercise saved = exerciseRepository.save(exercise);

        boolean replaceStructure = (request.getQuestionGroups() != null && !request.getQuestionGroups().isEmpty())
                || (request.getQuestions() != null && !request.getQuestions().isEmpty());
        if (replaceStructure) {
            List<Question> existingQuestions = questionRepository.findByExerciseIdOrderByOrderingAsc(exerciseId);
            if (!existingQuestions.isEmpty()) {
                List<UUID> qIds = existingQuestions.stream().map(Question::getId).toList();
                List<QuestionOption> existingOpts = questionOptionRepository.findByQuestionIdInOrderByOrderingAsc(qIds);
                if (!existingOpts.isEmpty()) {
                    questionOptionRepository.deleteAll(existingOpts);
                }
                questionRepository.deleteAll(existingQuestions);
            }
            List<QuestionGroup> existingGroups = questionGroupRepository.findByExerciseIdOrderByOrderingAsc(exerciseId);
            if (!existingGroups.isEmpty()) {
                questionGroupRepository.deleteAll(existingGroups);
            }
            questionGroupRepository.flush();

            if (request.getQuestionGroups() != null) {
                for (QuestionGroupInput groupInput : request.getQuestionGroups()) {
                    QuestionGroup group = new QuestionGroup();
                    group.setExercise(saved);
                    group.setGroupTitle(groupInput.getGroupTitle());
                    group.setGroupInstruction(groupInput.getGroupInstruction());
                    group.setPassageReference(groupInput.getPassageReference());
                    group.setImageUrl(groupInput.getImageUrl());
                    group.setQuestionType(groupInput.getQuestionType());
                    group.setOrdering(groupInput.getOrdering() != null ? groupInput.getOrdering() : 0);
                    QuestionGroup savedGroup = questionGroupRepository.save(group);
                    if (groupInput.getQuestions() != null) {
                        saveQuestions(saved, savedGroup, groupInput.getQuestions());
                    }
                }
            }
            if (request.getQuestions() != null) {
                saveQuestions(saved, null, request.getQuestions());
            }
        }

        long qCount = questionRepository.countByExerciseId(saved.getId());
        return ExerciseResponse.from(saved, qCount, 0L, null);
    }

    @Override
    public void delete(UUID exerciseId, String actorEmail) {
        Exercise exercise = exerciseRepository.findById(exerciseId)
                .orElseThrow(() -> new ResourceNotFoundException("Exercise not found: " + exerciseId));
        courseAccessService.requireCourseManager(exercise.getCourse(), actorEmail);
        exerciseRepository.delete(exercise);
    }

    private QuestionDetail toManageQuestionDetail(Question q, Map<UUID, List<QuestionOption>> optionsByQuestion) {
        List<OptionDetail> opts = optionsByQuestion.getOrDefault(q.getId(), Collections.emptyList()).stream()
                .map(o -> new OptionDetail(
                        o.getId(),
                        o.getOptionText(),
                        o.getCorrect(),
                        o.getPoint(),
                        o.getExplanation(),
                        o.getOrdering()))
                .toList();
        return new QuestionDetail(
                q.getId(),
                q.getQuestionText(),
                q.getQuestionType(),
                q.getImageUrl(),
                q.getAudioUrl(),
                q.getExplanation(),
                q.getPoints(),
                q.getOrdering(),
                opts
        );
    }

    @Override
    public ExerciseResponse create(CreateExerciseRequest request) {
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + request.getCourseId()));
        return saveExercise(course, request);
    }

    @Override
    public ExerciseResponse create(CreateExerciseRequest request, String actorEmail) {
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + request.getCourseId()));
        courseAccessService.requireCourseManager(course, actorEmail);
        return saveExercise(course, request);
    }

    private ExerciseResponse saveExercise(Course course, CreateExerciseRequest request) {

        Lesson lesson = null;
        if (request.getLessonId() != null) {
            lesson = lessonRepository.findById(request.getLessonId())
                    .orElseThrow(() -> new ResourceNotFoundException("Lesson not found: " + request.getLessonId()));
            if (!lesson.getSection().getCourse().getId().equals(course.getId())) {
                throw new BadRequestException("INVALID_LESSON", "Lesson does not belong to the specified course");
            }
        }

        Exercise exercise = new Exercise();
        exercise.setCourse(course);
        exercise.setLesson(lesson);
        exercise.setTitle(request.getTitle());
        exercise.setInstruction(request.getInstruction());
        exercise.setExerciseType(request.getExerciseType());
        exercise.setSkillType(request.getSkillType());
        exercise.setAudioUrl(request.getAudioUrl());
        exercise.setTimeLimit(request.getTimeLimit());
        exercise.setMaxAttempts(request.getMaxAttempts());
        exercise.setPassingScore(request.getPassingScore());
        exercise.setDueDate(request.getDueDate());
        exercise.setMandatory(Boolean.TRUE.equals(request.getMandatory()));
        exercise.setOrdering(request.getOrdering() != null ? request.getOrdering() : 0);

        Exercise saved = exerciseRepository.save(exercise);

        if (request.getQuestionGroups() != null) {
            for (QuestionGroupInput groupInput : request.getQuestionGroups()) {
                QuestionGroup group = new QuestionGroup();
                group.setExercise(saved);
                group.setGroupTitle(groupInput.getGroupTitle());
                group.setGroupInstruction(groupInput.getGroupInstruction());
                group.setPassageReference(groupInput.getPassageReference());
                group.setImageUrl(groupInput.getImageUrl());
                group.setQuestionType(groupInput.getQuestionType());
                group.setOrdering(groupInput.getOrdering() != null ? groupInput.getOrdering() : 0);
                QuestionGroup savedGroup = questionGroupRepository.save(group);

                if (groupInput.getQuestions() != null) {
                    saveQuestions(saved, savedGroup, groupInput.getQuestions());
                }
            }
        }

        if (request.getQuestions() != null) {
            saveQuestions(saved, null, request.getQuestions());
        }

        return ExerciseResponse.from(saved);
    }

    private void saveQuestions(Exercise exercise, QuestionGroup group, List<QuestionInput> inputs) {
        for (QuestionInput qInput : inputs) {
            Question question = new Question();
            question.setExercise(exercise);
            question.setQuestionGroup(group);
            question.setQuestionText(qInput.getQuestionText());
            question.setQuestionType(qInput.getQuestionType());
            question.setImageUrl(qInput.getImageUrl());
            question.setAudioUrl(qInput.getAudioUrl());
            question.setExplanation(qInput.getExplanation());
            question.setPoints(qInput.getPoints() != null ? qInput.getPoints() : BigDecimal.ONE);
            question.setOrdering(qInput.getOrdering() != null ? qInput.getOrdering() : 0);
            Question savedQuestion = questionRepository.save(question);

            if (qInput.getOptions() != null) {
                for (QuestionOptionInput optInput : qInput.getOptions()) {
                    QuestionOption option = new QuestionOption();
                    option.setQuestion(savedQuestion);
                    option.setOptionText(optInput.getOptionText());
                    option.setCorrect(Boolean.TRUE.equals(optInput.getCorrect()));
                    option.setPoint(optInput.getPoint() != null ? optInput.getPoint() : BigDecimal.ZERO);
                    option.setExplanation(optInput.getExplanation());
                    option.setOrdering(optInput.getOrdering() != null ? optInput.getOrdering() : 0);
                    questionOptionRepository.save(option);
                }
            }
        }
    }

    private QuestionPractice toQuestionPractice(Question q, Map<UUID, List<QuestionOption>> optionsByQuestion) {
        // Fill-in-blank / short-answer options represent the answer key and must stay hidden during practice
        boolean hideOptions = q.getQuestionType() == QuestionType.FILL_IN_BLANK
                || q.getQuestionType() == QuestionType.SHORT_ANSWER;
        List<QuestionOptionPractice> optionDtos = hideOptions
                ? Collections.emptyList()
                : optionsByQuestion.getOrDefault(q.getId(), Collections.emptyList()).stream()
                        .map(o -> new QuestionOptionPractice(o.getId(), o.getOptionText(), o.getOrdering()))
                        .toList();
        return new QuestionPractice(
                q.getId(),
                q.getQuestionText(),
                q.getQuestionType(),
                q.getImageUrl(),
                q.getAudioUrl(),
                q.getPoints(),
                q.getOrdering(),
                optionDtos
        );
    }
}
