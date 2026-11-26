package com.hust.ielts.service.impl;

import com.hust.ielts.dto.request.CreateExerciseRequest;
import com.hust.ielts.dto.request.CreateExerciseRequest.QuestionGroupInput;
import com.hust.ielts.dto.request.CreateExerciseRequest.QuestionInput;
import com.hust.ielts.dto.request.CreateExerciseRequest.QuestionOptionInput;
import com.hust.ielts.dto.response.ExercisePracticeResponse;
import com.hust.ielts.dto.response.ExercisePracticeResponse.QuestionGroupPractice;
import com.hust.ielts.dto.response.ExercisePracticeResponse.QuestionOptionPractice;
import com.hust.ielts.dto.response.ExercisePracticeResponse.QuestionPractice;
import com.hust.ielts.dto.response.ExerciseResponse;
import com.hust.ielts.entity.Course;
import com.hust.ielts.entity.Exercise;
import com.hust.ielts.entity.Lesson;
import com.hust.ielts.entity.Question;
import com.hust.ielts.entity.QuestionGroup;
import com.hust.ielts.entity.QuestionOption;
import com.hust.ielts.entity.User;
import com.hust.ielts.enums.ExerciseType;
import com.hust.ielts.enums.QuestionType;
import com.hust.ielts.enums.SkillType;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.CourseRepository;
import com.hust.ielts.repository.ExerciseRepository;
import com.hust.ielts.repository.LessonRepository;
import com.hust.ielts.repository.QuestionGroupRepository;
import com.hust.ielts.repository.QuestionOptionRepository;
import com.hust.ielts.repository.QuestionRepository;
import com.hust.ielts.service.CourseAccessService;
import com.hust.ielts.service.ExerciseService;
import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class ExerciseServiceImpl implements ExerciseService {

    private final ExerciseRepository exerciseRepository;
    private final CourseRepository courseRepository;
    private final LessonRepository lessonRepository;
    private final QuestionGroupRepository questionGroupRepository;
    private final QuestionRepository questionRepository;
    private final QuestionOptionRepository questionOptionRepository;
    private final CourseAccessService courseAccessService;

    @Override
    @Transactional(readOnly = true)
    public Page<ExerciseResponse> list(
            UUID courseId, UUID lessonId, SkillType skillType, ExerciseType exerciseType, Pageable pageable) {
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
        return exerciseRepository.findAll(spec, pageable).map(ExerciseResponse::from);
    }

    @Override
    @Transactional(readOnly = true)
    public ExercisePracticeResponse getForPractice(UUID exerciseId, String email) {
        Exercise exercise = exerciseRepository.findById(exerciseId)
                .orElseThrow(() -> new ResourceNotFoundException("Exercise not found: " + exerciseId));
        User user = courseAccessService.requireUserByEmail(email);
        courseAccessService.requireEnrolled(exercise.getCourse().getId(), user);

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
    public ExerciseResponse create(CreateExerciseRequest request) {
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + request.getCourseId()));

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
