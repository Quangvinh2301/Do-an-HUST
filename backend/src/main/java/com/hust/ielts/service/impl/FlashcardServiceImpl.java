package com.hust.ielts.service.impl;

import com.hust.ielts.dto.request.BulkCreateFlashcardsRequest;
import com.hust.ielts.dto.request.RateFlashcardRequest;
import com.hust.ielts.dto.request.SaveFlashcardDeckRequest;
import com.hust.ielts.dto.request.SaveFlashcardRequest;
import com.hust.ielts.dto.request.SubmitFlashcardQuizRequest;
import com.hust.ielts.dto.response.FlashcardDeckDetailResponse;
import com.hust.ielts.dto.response.FlashcardDeckSummaryResponse;
import com.hust.ielts.dto.response.FlashcardItemResponse;
import com.hust.ielts.dto.response.FlashcardQuizResponse;
import com.hust.ielts.dto.response.FlashcardQuizResultResponse;
import com.hust.ielts.dto.response.TopicSummaryResponse;
import com.hust.ielts.entity.Course;
import com.hust.ielts.entity.Enrollment;
import com.hust.ielts.entity.Flashcard;
import com.hust.ielts.entity.FlashcardDeck;
import com.hust.ielts.entity.Section;
import com.hust.ielts.entity.User;
import com.hust.ielts.entity.UserDeckProgress;
import com.hust.ielts.entity.UserFlashcardProgress;
import com.hust.ielts.enums.DeckScope;
import com.hust.ielts.enums.DifficultyLevel;
import com.hust.ielts.enums.FlashcardMastery;
import com.hust.ielts.enums.FlashcardRating;
import com.hust.ielts.enums.Role;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.exception.ForbiddenException;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.CourseRepository;
import com.hust.ielts.repository.EnrollmentRepository;
import com.hust.ielts.repository.FlashcardDeckRepository;
import com.hust.ielts.repository.FlashcardRepository;
import com.hust.ielts.repository.SectionRepository;
import com.hust.ielts.repository.UserDeckProgressRepository;
import com.hust.ielts.repository.UserFlashcardProgressRepository;
import com.hust.ielts.service.CourseAccessService;
import com.hust.ielts.service.FlashcardService;
import com.hust.ielts.service.flashcard.FlashcardQuizGenerator;
import com.hust.ielts.service.flashcard.FlashcardQuizGenerator.GradeSummary;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class FlashcardServiceImpl implements FlashcardService {

    private static final String DEFAULT_PERSONAL_TOPIC = "Personal";
    private static final String DEFAULT_SYSTEM_TOPIC = "General";

    private final FlashcardDeckRepository deckRepository;
    private final FlashcardRepository cardRepository;
    private final UserFlashcardProgressRepository cardProgressRepository;
    private final UserDeckProgressRepository deckProgressRepository;
    private final CourseRepository courseRepository;
    private final SectionRepository sectionRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final CourseAccessService courseAccessService;
    private final CourseProgressCalculator courseProgressCalculator;
    private final FlashcardQuizGenerator quizGenerator;

    @Override
    @Transactional(readOnly = true)
    public List<TopicSummaryResponse> listTopics() {
        List<FlashcardDeck> decks = deckRepository.findByScopeAndPublishedTrueOrderByOrderingAscCreatedAtDesc(
                DeckScope.SYSTEM);
        Map<String, TopicAccumulator> byTopic = new LinkedHashMap<>();
        for (FlashcardDeck deck : decks) {
            String topic = normalizeTopic(deck.getTopic(), DEFAULT_SYSTEM_TOPIC);
            long count = cardRepository.countByDeckId(deck.getId());
            TopicAccumulator acc = byTopic.computeIfAbsent(topic, k -> new TopicAccumulator());
            acc.deckCount++;
            acc.cardCount += count;
        }
        return byTopic.entrySet().stream()
                .map(e -> new TopicSummaryResponse(e.getKey(), e.getValue().deckCount, e.getValue().cardCount))
                .sorted(Comparator.comparing(TopicSummaryResponse::topic))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<FlashcardDeckSummaryResponse> listDecks(
            String email, String tab, String topic, DifficultyLevel difficulty) {
        User user = courseAccessService.requireUserByEmail(email);
        List<FlashcardDeck> decks;
        if ("my".equalsIgnoreCase(tab)) {
            decks = deckRepository.findByOwnerIdAndScopeOrderByCreatedAtDesc(user.getId(), DeckScope.PERSONAL);
        } else {
            decks = deckRepository.findByScopeAndPublishedTrueOrderByOrderingAscCreatedAtDesc(DeckScope.SYSTEM);
        }

        List<FlashcardDeck> filtered = decks.stream()
                .filter(d -> topic == null || topic.isBlank()
                        || d.getTopic().equalsIgnoreCase(topic.trim()))
                .filter(d -> difficulty == null || d.getDifficultyLevel() == difficulty)
                .toList();

        return toSummaries(filtered, user.getId());
    }

    @Override
    @Transactional(readOnly = true)
    public List<FlashcardDeckSummaryResponse> listCourseDecks(UUID courseId, UUID sectionId, String email) {
        User user = courseAccessService.requireUserByEmail(email);
        courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));
        courseAccessService.requireEnrolled(courseId, user);

        List<FlashcardDeck> decks = deckRepository.findByCourseIdAndPublishedTrueOrderByOrderingAsc(courseId)
                .stream()
                .filter(d -> sectionId == null
                        || (d.getSection() != null && sectionId.equals(d.getSection().getId())))
                .toList();

        return toSummaries(decks, user.getId());
    }

    @Override
    @Transactional(readOnly = true)
    public FlashcardDeckDetailResponse getDeckDetail(UUID deckId, String email) {
        User user = courseAccessService.requireUserByEmail(email);
        FlashcardDeck deck = findDeckOrThrow(deckId);
        assertCanViewDeck(deck, user);

        List<Flashcard> cards = cardRepository.findByDeckIdOrderByOrderingAscCreatedAtAsc(deckId);
        Map<UUID, UserFlashcardProgress> progressMap = cardProgressRepository
                .findByUserIdAndFlashcardDeckId(user.getId(), deckId)
                .stream()
                .collect(Collectors.toMap(p -> p.getFlashcard().getId(), Function.identity(), (a, b) -> a));

        List<FlashcardItemResponse> cardItems = cards.stream()
                .map(c -> toCardItem(c, progressMap.get(c.getId())))
                .toList();

        FlashcardDeckSummaryResponse summary = toSummaries(List.of(deck), user.getId()).get(0);
        return new FlashcardDeckDetailResponse(summary, cardItems);
    }

    @Override
    public FlashcardItemResponse rateCard(UUID deckId, UUID cardId, String email, RateFlashcardRequest request) {
        User user = courseAccessService.requireUserByEmail(email);
        FlashcardDeck deck = findDeckOrThrow(deckId);
        assertCanViewDeck(deck, user);

        Flashcard card = findCardInDeckOrThrow(deckId, cardId);
        UserFlashcardProgress progress = cardProgressRepository.findByUserIdAndFlashcardId(user.getId(), cardId)
                .orElseGet(() -> {
                    UserFlashcardProgress p = new UserFlashcardProgress();
                    p.setUser(user);
                    p.setFlashcard(card);
                    return p;
                });

        LocalDateTime now = LocalDateTime.now();
        int currentBox = progress.getBoxLevel() != null ? progress.getBoxLevel() : 0;
        int nextBox;
        int intervalDays;
        FlashcardMastery nextMastery;

        FlashcardRating rating = request.getRating();
        switch (rating) {
            case AGAIN -> {
                nextBox = 0;
                intervalDays = 0;
                nextMastery = FlashcardMastery.LEARNING;
            }
            case HARD -> {
                nextBox = Math.max(1, currentBox);
                intervalDays = 1;
                nextMastery = FlashcardMastery.LEARNING;
            }
            case GOOD -> {
                nextBox = Math.min(5, currentBox + 1);
                intervalDays = switch (nextBox) {
                    case 1 -> 1;
                    case 2 -> 3;
                    case 3 -> 7;
                    case 4 -> 14;
                    default -> 30;
                };
                nextMastery = nextBox >= 4 ? FlashcardMastery.MASTERED : FlashcardMastery.REVIEW;
            }
            case EASY -> {
                nextBox = Math.min(5, currentBox + 2);
                intervalDays = nextBox >= 4 ? 21 : 7;
                nextMastery = nextBox >= 3 ? FlashcardMastery.MASTERED : FlashcardMastery.REVIEW;
            }
            default -> throw new BadRequestException("INVALID_RATING", "Unsupported flashcard rating");
        }

        progress.setBoxLevel(nextBox);
        progress.setMasteryStatus(nextMastery);
        progress.setReviewCount((progress.getReviewCount() != null ? progress.getReviewCount() : 0) + 1);
        progress.setLastReviewedAt(now);
        progress.setNextReviewAt(now.plusDays(intervalDays));
        UserFlashcardProgress saved = cardProgressRepository.save(progress);

        return toCardItem(card, saved);
    }

    @Override
    @Transactional(readOnly = true)
    public FlashcardQuizResponse generateQuiz(UUID deckId, String email) {
        User user = courseAccessService.requireUserByEmail(email);
        FlashcardDeck deck = findDeckOrThrow(deckId);
        assertCanViewDeck(deck, user);

        List<Flashcard> cards = cardRepository.findByDeckIdOrderByOrderingAscCreatedAtAsc(deckId);
        return quizGenerator.generate(deck, cards);
    }

    @Override
    public FlashcardQuizResultResponse submitQuiz(UUID deckId, String email, SubmitFlashcardQuizRequest request) {
        User user = courseAccessService.requireUserByEmail(email);
        FlashcardDeck deck = findDeckOrThrow(deckId);
        assertCanViewDeck(deck, user);

        List<Flashcard> cards = cardRepository.findByDeckIdOrderByOrderingAscCreatedAtAsc(deckId);
        GradeSummary graded = quizGenerator.grade(deck, cards, request.getItems(), request.getQuizToken());

        LocalDateTime now = LocalDateTime.now();
        UserDeckProgress deckProgress = deckProgressRepository.findByUserIdAndDeckId(user.getId(), deckId)
                .orElseGet(() -> {
                    UserDeckProgress dp = new UserDeckProgress();
                    dp.setUser(user);
                    dp.setDeck(deck);
                    return dp;
                });

        deckProgress.setAttemptsCount(
                (deckProgress.getAttemptsCount() != null ? deckProgress.getAttemptsCount() : 0) + 1);
        deckProgress.setLastScorePct(graded.scorePct());
        if (deckProgress.getBestScorePct() == null
                || graded.scorePct().compareTo(deckProgress.getBestScorePct()) > 0) {
            deckProgress.setBestScorePct(graded.scorePct());
        }
        if (graded.passed() && !Boolean.TRUE.equals(deckProgress.getCompleted())) {
            deckProgress.setCompleted(true);
            deckProgress.setCompletedAt(now);
        }
        deckProgressRepository.saveAndFlush(deckProgress);

        // Update per-card mastery status based on quiz results
        Map<UUID, Flashcard> cardById = cards.stream()
                .collect(Collectors.toMap(Flashcard::getId, Function.identity()));
        Map<UUID, UserFlashcardProgress> existingProgress = cardProgressRepository
                .findByUserIdAndFlashcardDeckId(user.getId(), deckId)
                .stream()
                .collect(Collectors.toMap(p -> p.getFlashcard().getId(), Function.identity(), (a, b) -> a));

        List<UserFlashcardProgress> toSave = new ArrayList<>();
        for (FlashcardQuizResultResponse.QuestionOutcome outcome : graded.outcomes()) {
            Flashcard card = cardById.get(outcome.cardId());
            if (card == null) {
                continue;
            }
            UserFlashcardProgress p = existingProgress.getOrDefault(card.getId(), new UserFlashcardProgress());
            if (p.getId() == null) {
                p.setUser(user);
                p.setFlashcard(card);
            }
            int currentBox = p.getBoxLevel() != null ? p.getBoxLevel() : 0;
            int nextBox = outcome.correct() ? Math.min(5, currentBox + 1) : Math.max(0, currentBox - 1);
            p.setBoxLevel(nextBox);
            p.setMasteryStatus(outcome.correct()
                    ? (nextBox >= 3 ? FlashcardMastery.MASTERED : FlashcardMastery.REVIEW)
                    : FlashcardMastery.LEARNING);
            p.setReviewCount((p.getReviewCount() != null ? p.getReviewCount() : 0) + 1);
            p.setLastReviewedAt(now);
            p.setNextReviewAt(now.plusDays(outcome.correct() ? 3L : 0L));
            toSave.add(p);
        }
        if (!toSave.isEmpty()) {
            cardProgressRepository.saveAll(toSave);
        }

        BigDecimal updatedCourseProgress = null;
        if (deck.getScope() == DeckScope.COURSE && deck.getCourse() != null && user.getRole() == Role.STUDENT) {
            Optional<Enrollment> enrollmentOpt = enrollmentRepository.findByUserIdAndCourseId(
                    user.getId(), deck.getCourse().getId());
            if (enrollmentOpt.isPresent()) {
                updatedCourseProgress = courseProgressCalculator.recalculateAndSave(
                        user.getId(), enrollmentOpt.get());
            }
        }

        return new FlashcardQuizResultResponse(
                deckId,
                graded.correctCount(),
                graded.totalQuestions(),
                graded.scorePct(),
                graded.passThreshold(),
                graded.passed(),
                Boolean.TRUE.equals(deckProgress.getCompleted()),
                updatedCourseProgress,
                graded.outcomes()
        );
    }

    @Override
    public FlashcardDeckSummaryResponse createPersonalDeck(String email, SaveFlashcardDeckRequest request) {
        User student = courseAccessService.requireStudent(email);
        FlashcardDeck deck = new FlashcardDeck();
        deck.setTitle(request.getTitle().trim());
        deck.setDescription(trimOrNull(request.getDescription()));
        deck.setTopic(normalizeTopic(request.getTopic(), DEFAULT_PERSONAL_TOPIC));
        deck.setDifficultyLevel(request.getDifficultyLevel() != null
                ? request.getDifficultyLevel() : DifficultyLevel.INTERMEDIATE);
        deck.setScope(DeckScope.PERSONAL);
        deck.setOwner(student);
        deck.setPassThreshold(request.getPassThreshold() != null ? request.getPassThreshold() : 80);
        deck.setMandatory(false);
        deck.setPublished(true);
        deck.setOrdering(request.getOrdering() != null ? request.getOrdering() : 0);

        FlashcardDeck saved = deckRepository.save(deck);
        return toSummaries(List.of(saved), student.getId()).get(0);
    }

    @Override
    public FlashcardDeckSummaryResponse updatePersonalDeck(
            UUID deckId, String email, SaveFlashcardDeckRequest request) {
        User student = courseAccessService.requireStudent(email);
        FlashcardDeck deck = findDeckOrThrow(deckId);
        assertPersonalOwner(deck, student);

        deck.setTitle(request.getTitle().trim());
        deck.setDescription(trimOrNull(request.getDescription()));
        deck.setTopic(normalizeTopic(request.getTopic(), DEFAULT_PERSONAL_TOPIC));
        if (request.getDifficultyLevel() != null) {
            deck.setDifficultyLevel(request.getDifficultyLevel());
        }
        if (request.getPassThreshold() != null) {
            deck.setPassThreshold(request.getPassThreshold());
        }
        FlashcardDeck saved = deckRepository.save(deck);
        return toSummaries(List.of(saved), student.getId()).get(0);
    }

    @Override
    public void deletePersonalDeck(UUID deckId, String email) {
        User student = courseAccessService.requireStudent(email);
        FlashcardDeck deck = findDeckOrThrow(deckId);
        assertPersonalOwner(deck, student);
        deckRepository.delete(deck);
    }

    @Override
    public FlashcardItemResponse createPersonalCard(UUID deckId, String email, SaveFlashcardRequest request) {
        User student = courseAccessService.requireStudent(email);
        FlashcardDeck deck = findDeckOrThrow(deckId);
        assertPersonalOwner(deck, student);
        Flashcard saved = saveNewCard(deck, request);
        return toCardItem(saved, null);
    }

    @Override
    public FlashcardItemResponse updatePersonalCard(
            UUID deckId, UUID cardId, String email, SaveFlashcardRequest request) {
        User student = courseAccessService.requireStudent(email);
        FlashcardDeck deck = findDeckOrThrow(deckId);
        assertPersonalOwner(deck, student);
        Flashcard card = findCardInDeckOrThrow(deckId, cardId);
        applyCardFields(card, request);
        return toCardItem(cardRepository.save(card), null);
    }

    @Override
    public void deletePersonalCard(UUID deckId, UUID cardId, String email) {
        User student = courseAccessService.requireStudent(email);
        FlashcardDeck deck = findDeckOrThrow(deckId);
        assertPersonalOwner(deck, student);
        Flashcard card = findCardInDeckOrThrow(deckId, cardId);
        cardRepository.delete(card);
    }

    @Override
    @Transactional(readOnly = true)
    public List<FlashcardDeckSummaryResponse> listManageDecks(String email, DeckScope scope, UUID courseId) {
        User actor = requireTeacherOrAdmin(email);
        List<FlashcardDeck> decks;
        if (courseId != null) {
            decks = deckRepository.findByCourseIdOrderByOrderingAsc(courseId);
        } else if (actor.getRole() == Role.ADMIN) {
            decks = deckRepository.findByScopeInOrderByCreatedAtDesc(List.of(DeckScope.SYSTEM, DeckScope.COURSE));
        } else {
            decks = deckRepository.findByOwnerIdAndScopeInOrderByCreatedAtDesc(
                    actor.getId(), List.of(DeckScope.SYSTEM, DeckScope.COURSE));
        }

        List<FlashcardDeck> filtered = decks.stream()
                .filter(d -> d.getScope() != DeckScope.PERSONAL)
                .filter(d -> scope == null || d.getScope() == scope)
                .filter(d -> actor.getRole() == Role.ADMIN || canManageDeck(d, actor))
                .toList();

        return toSummaries(filtered, actor.getId());
    }

    @Override
    public FlashcardDeckSummaryResponse createManageDeck(String email, SaveFlashcardDeckRequest request) {
        User actor = requireTeacherOrAdmin(email);
        DeckScope targetScope = resolveManageScope(request);

        FlashcardDeck deck = new FlashcardDeck();
        deck.setOwner(actor);
        applyManageDeckFields(deck, targetScope, request, actor);

        FlashcardDeck saved = deckRepository.save(deck);
        recalculateCourseEnrollments(saved);
        return toSummaries(List.of(saved), actor.getId()).get(0);
    }

    @Override
    public FlashcardDeckSummaryResponse updateManageDeck(
            UUID deckId, String email, SaveFlashcardDeckRequest request) {
        User actor = requireTeacherOrAdmin(email);
        FlashcardDeck deck = findDeckOrThrow(deckId);
        assertCanManageDeck(deck, actor);
        UUID previousCourseId = deck.getCourse() != null ? deck.getCourse().getId() : null;

        DeckScope targetScope = request.getScope() != null ? resolveManageScope(request) : deck.getScope();
        applyManageDeckFields(deck, targetScope, request, actor);

        FlashcardDeck saved = deckRepository.save(deck);
        recalculateCourseEnrollmentsById(previousCourseId);
        recalculateCourseEnrollments(saved);
        return toSummaries(List.of(saved), actor.getId()).get(0);
    }

    @Override
    public void deleteManageDeck(UUID deckId, String email) {
        User actor = requireTeacherOrAdmin(email);
        FlashcardDeck deck = findDeckOrThrow(deckId);
        assertCanManageDeck(deck, actor);
        UUID courseId = deck.getCourse() != null ? deck.getCourse().getId() : null;
        deckRepository.delete(deck);
        deckRepository.flush();
        recalculateCourseEnrollmentsById(courseId);
    }

    @Override
    public FlashcardItemResponse createManageCard(UUID deckId, String email, SaveFlashcardRequest request) {
        User actor = requireTeacherOrAdmin(email);
        FlashcardDeck deck = findDeckOrThrow(deckId);
        assertCanManageDeck(deck, actor);
        Flashcard saved = saveNewCard(deck, request);
        recalculateCourseEnrollments(deck);
        return toCardItem(saved, null);
    }

    @Override
    public List<FlashcardItemResponse> bulkCreateManageCards(
            UUID deckId, String email, BulkCreateFlashcardsRequest request) {
        User actor = requireTeacherOrAdmin(email);
        FlashcardDeck deck = findDeckOrThrow(deckId);
        assertCanManageDeck(deck, actor);

        int baseOrder = (int) cardRepository.countByDeckId(deckId) + 1;
        List<Flashcard> toSave = new ArrayList<>();
        for (int i = 0; i < request.getCards().size(); i++) {
            SaveFlashcardRequest item = request.getCards().get(i);
            Flashcard card = new Flashcard();
            card.setDeck(deck);
            applyCardFields(card, item);
            if (item.getOrdering() == null) {
                card.setOrdering(baseOrder + i);
            }
            toSave.add(card);
        }
        List<FlashcardItemResponse> saved = cardRepository.saveAll(toSave).stream()
                .map(c -> toCardItem(c, null))
                .toList();
        recalculateCourseEnrollments(deck);
        return saved;
    }

    @Override
    public FlashcardItemResponse updateManageCard(
            UUID deckId, UUID cardId, String email, SaveFlashcardRequest request) {
        User actor = requireTeacherOrAdmin(email);
        FlashcardDeck deck = findDeckOrThrow(deckId);
        assertCanManageDeck(deck, actor);
        Flashcard card = findCardInDeckOrThrow(deckId, cardId);
        applyCardFields(card, request);
        return toCardItem(cardRepository.save(card), null);
    }

    @Override
    public void deleteManageCard(UUID deckId, UUID cardId, String email) {
        User actor = requireTeacherOrAdmin(email);
        FlashcardDeck deck = findDeckOrThrow(deckId);
        assertCanManageDeck(deck, actor);
        Flashcard card = findCardInDeckOrThrow(deckId, cardId);
        cardRepository.delete(card);
        cardRepository.flush();
        recalculateCourseEnrollments(deck);
    }

    private void recalculateCourseEnrollments(FlashcardDeck deck) {
        if (deck != null && deck.getScope() == DeckScope.COURSE && deck.getCourse() != null) {
            recalculateCourseEnrollmentsById(deck.getCourse().getId());
        }
    }

    private void recalculateCourseEnrollmentsById(UUID courseId) {
        if (courseId == null || courseProgressCalculator == null) {
            return;
        }
        List<Enrollment> enrollments = enrollmentRepository.findByCourseId(courseId);
        for (Enrollment enrollment : enrollments) {
            courseProgressCalculator.recalculateAndSave(enrollment.getUser().getId(), enrollment);
        }
    }

    private Flashcard saveNewCard(FlashcardDeck deck, SaveFlashcardRequest request) {
        Flashcard card = new Flashcard();
        card.setDeck(deck);
        applyCardFields(card, request);
        if (request.getOrdering() == null) {
            card.setOrdering((int) cardRepository.countByDeckId(deck.getId()) + 1);
        }
        return cardRepository.save(card);
    }

    private static void applyCardFields(Flashcard card, SaveFlashcardRequest request) {
        card.setFrontText(request.getFrontText().trim());
        card.setPhonetic(trimOrNull(request.getPhonetic()));
        card.setPartOfSpeech(trimOrNull(request.getPartOfSpeech()));
        card.setBackMeaning(request.getBackMeaning().trim());
        card.setExampleSentence(trimOrNull(request.getExampleSentence()));
        if (request.getOrdering() != null) {
            card.setOrdering(request.getOrdering());
        }
    }

    private void applyManageDeckFields(
            FlashcardDeck deck, DeckScope targetScope, SaveFlashcardDeckRequest request, User actor) {
        deck.setTitle(request.getTitle().trim());
        deck.setDescription(trimOrNull(request.getDescription()));
        deck.setTopic(normalizeTopic(request.getTopic(), DEFAULT_SYSTEM_TOPIC));
        deck.setDifficultyLevel(request.getDifficultyLevel() != null
                ? request.getDifficultyLevel() : DifficultyLevel.INTERMEDIATE);
        deck.setScope(targetScope);
        deck.setPassThreshold(request.getPassThreshold() != null ? request.getPassThreshold() : 80);
        deck.setPublished(request.getPublished() != null ? request.getPublished() : true);
        deck.setOrdering(request.getOrdering() != null ? request.getOrdering() : 0);

        if (targetScope == DeckScope.COURSE) {
            UUID courseId = request.getCourseId() != null
                    ? request.getCourseId()
                    : (deck.getCourse() != null ? deck.getCourse().getId() : null);
            if (courseId == null) {
                throw new BadRequestException("COURSE_REQUIRED", "Bộ thẻ khóa học bắt buộc phải chọn courseId");
            }
            Course course = courseRepository.findById(courseId)
                    .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));
            if (actor.getRole() != Role.ADMIN && !course.getTeacher().getId().equals(actor.getId())) {
                throw new ForbiddenException("Bạn chỉ có thể quản lý flashcard cho khóa học của mình");
            }
            deck.setCourse(course);

            if (request.getSectionId() != null) {
                Section section = sectionRepository.findById(request.getSectionId())
                        .orElseThrow(() -> new ResourceNotFoundException("Section not found: " + request.getSectionId()));
                if (!section.getCourse().getId().equals(course.getId())) {
                    throw new BadRequestException("INVALID_SECTION", "Giai đoạn không thuộc khóa học đã chọn");
                }
                deck.setSection(section);
            } else if (request.getCourseId() != null) {
                deck.setSection(null);
            }
            deck.setMandatory(request.getMandatory() != null ? request.getMandatory() : true);
        } else {
            deck.setCourse(null);
            deck.setSection(null);
            deck.setMandatory(false);
        }
    }

    private DeckScope resolveManageScope(SaveFlashcardDeckRequest request) {
        DeckScope scope = request.getScope();
        if (scope == null) {
            return request.getCourseId() != null ? DeckScope.COURSE : DeckScope.SYSTEM;
        }
        if (scope == DeckScope.PERSONAL) {
            throw new BadRequestException("INVALID_SCOPE", "Cổng quản lý chỉ hỗ trợ bộ thẻ SYSTEM hoặc COURSE");
        }
        return scope;
    }

    private List<FlashcardDeckSummaryResponse> toSummaries(List<FlashcardDeck> decks, UUID userId) {
        if (decks.isEmpty()) {
            return List.of();
        }
        List<UUID> deckIds = decks.stream().map(FlashcardDeck::getId).toList();
        Map<UUID, UserDeckProgress> progressByDeck = deckProgressRepository
                .findByUserIdAndDeckIdIn(userId, deckIds)
                .stream()
                .collect(Collectors.toMap(p -> p.getDeck().getId(), Function.identity(), (a, b) -> a));

        return decks.stream().map(deck -> {
            long cardCount = cardRepository.countByDeckId(deck.getId());
            List<UserFlashcardProgress> cardProgress = cardProgressRepository
                    .findByUserIdAndFlashcardDeckId(userId, deck.getId());
            long studiedCards = cardProgress.stream()
                    .filter(p -> p.getReviewCount() != null && p.getReviewCount() > 0)
                    .count();
            long masteredCards = cardProgress.stream()
                    .filter(p -> p.getMasteryStatus() == FlashcardMastery.MASTERED)
                    .count();
            UserDeckProgress dp = progressByDeck.get(deck.getId());
            boolean completed = dp != null && Boolean.TRUE.equals(dp.getCompleted());
            BigDecimal bestScorePct = dp != null ? dp.getBestScorePct() : null;

            return new FlashcardDeckSummaryResponse(
                    deck.getId(),
                    deck.getTitle(),
                    deck.getDescription(),
                    deck.getTopic(),
                    deck.getDifficultyLevel(),
                    deck.getScope(),
                    deck.getOwner().getId(),
                    deck.getOwner().getFullName(),
                    deck.getCourse() != null ? deck.getCourse().getId() : null,
                    deck.getSection() != null ? deck.getSection().getId() : null,
                    deck.getPassThreshold(),
                    Boolean.TRUE.equals(deck.getMandatory()),
                    Boolean.TRUE.equals(deck.getPublished()),
                    deck.getOrdering() != null ? deck.getOrdering() : 0,
                    cardCount,
                    studiedCards,
                    masteredCards,
                    completed,
                    bestScorePct
            );
        }).toList();
    }

    private static FlashcardItemResponse toCardItem(Flashcard card, UserFlashcardProgress progress) {
        return new FlashcardItemResponse(
                card.getId(),
                card.getDeck().getId(),
                card.getFrontText(),
                card.getPhonetic(),
                card.getPartOfSpeech(),
                card.getBackMeaning(),
                card.getExampleSentence(),
                card.getOrdering() != null ? card.getOrdering() : 0,
                progress != null ? progress.getMasteryStatus() : FlashcardMastery.NEW,
                progress != null && progress.getBoxLevel() != null ? progress.getBoxLevel() : 0,
                progress != null && progress.getReviewCount() != null ? progress.getReviewCount() : 0
        );
    }

    private FlashcardDeck findDeckOrThrow(UUID deckId) {
        return deckRepository.findById(deckId)
                .orElseThrow(() -> new ResourceNotFoundException("Flashcard deck not found: " + deckId));
    }

    private Flashcard findCardInDeckOrThrow(UUID deckId, UUID cardId) {
        Flashcard card = cardRepository.findById(cardId)
                .orElseThrow(() -> new ResourceNotFoundException("Flashcard not found: " + cardId));
        if (!card.getDeck().getId().equals(deckId)) {
            throw new BadRequestException("INVALID_CARD", "Thẻ không thuộc bộ thẻ này");
        }
        return card;
    }

    private User requireTeacherOrAdmin(String email) {
        User user = courseAccessService.requireUserByEmail(email);
        if (user.getRole() != Role.TEACHER && user.getRole() != Role.ADMIN) {
            throw new ForbiddenException("Chỉ Giảng viên hoặc Quản trị viên mới có quyền quản lý Flashcard");
        }
        return user;
    }

    private void assertCanViewDeck(FlashcardDeck deck, User user) {
        if (deck.getScope() == DeckScope.PERSONAL) {
            if (!deck.getOwner().getId().equals(user.getId())) {
                throw new ForbiddenException("Bạn không có quyền xem bộ Flashcard cá nhân của người khác");
            }
            return;
        }
        if (deck.getScope() == DeckScope.COURSE && deck.getCourse() != null) {
            courseAccessService.requireEnrolled(deck.getCourse().getId(), user);
        }
        if (!Boolean.TRUE.equals(deck.getPublished()) && user.getRole() != Role.ADMIN
                && !canManageDeck(deck, user)) {
            throw new ForbiddenException("Bộ Flashcard này hiện đang ẩn");
        }
    }

    private static void assertPersonalOwner(FlashcardDeck deck, User student) {
        if (deck.getScope() != DeckScope.PERSONAL || !deck.getOwner().getId().equals(student.getId())) {
            throw new ForbiddenException("Bạn chỉ có thể chỉnh sửa bộ Flashcard cá nhân do mình tạo");
        }
    }

    private static void assertCanManageDeck(FlashcardDeck deck, User actor) {
        if (deck.getScope() == DeckScope.PERSONAL) {
            throw new ForbiddenException("Không thể sửa bộ thẻ cá nhân của học viên từ cổng quản lý");
        }
        if (actor.getRole() != Role.ADMIN && !canManageDeck(deck, actor)) {
            throw new ForbiddenException("Bạn không có quyền chỉnh sửa bộ Flashcard này");
        }
    }

    private static boolean canManageDeck(FlashcardDeck deck, User actor) {
        if (actor.getRole() == Role.ADMIN) {
            return true;
        }
        if (deck.getOwner().getId().equals(actor.getId())) {
            return true;
        }
        return deck.getScope() == DeckScope.COURSE
                && deck.getCourse() != null
                && deck.getCourse().getTeacher().getId().equals(actor.getId());
    }

    private static String normalizeTopic(String raw, String fallback) {
        return (raw == null || raw.isBlank()) ? fallback : raw.trim();
    }

    private static String trimOrNull(String raw) {
        return (raw == null || raw.isBlank()) ? null : raw.trim();
    }

    private static final class TopicAccumulator {
        long deckCount = 0;
        long cardCount = 0;
    }
}
