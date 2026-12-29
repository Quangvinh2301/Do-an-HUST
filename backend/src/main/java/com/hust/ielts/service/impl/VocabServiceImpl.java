package com.hust.ielts.service.impl;

import com.hust.ielts.dto.request.VocabLookupRequest;
import com.hust.ielts.dto.response.VocabLookupResponse;
import com.hust.ielts.dto.response.VocabSummaryResponse;
import com.hust.ielts.entity.StudySession;
import com.hust.ielts.entity.User;
import com.hust.ielts.entity.VocabLookup;
import com.hust.ielts.enums.Role;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.exception.ForbiddenException;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.ExerciseRepository;
import com.hust.ielts.repository.LessonRepository;
import com.hust.ielts.repository.StudySessionRepository;
import com.hust.ielts.repository.UserRepository;
import com.hust.ielts.repository.VocabLookupRepository;
import com.hust.ielts.service.VocabService;
import com.hust.ielts.service.llm.LlmClient;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.function.Supplier;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@Slf4j
@Service
public class VocabServiceImpl implements VocabService {

    private static final Pattern CODE_BLOCK = Pattern.compile("```(?:json)?\\s*([\\s\\S]*?)\\s*```");
    private static final Set<String> VALID_TYPES = Set.of("WORD", "IDIOM", "PHRASAL_VERB", "COLLOCATION", "PHRASE");

    private static final String SYSTEM_INSTRUCTION =
            "You are an IELTS English-Vietnamese dictionary and vocabulary tutor. "
            + "When given a word, idiom, phrasal verb, collocation, or short question from a learner, "
            + "identify the core English vocabulary item or idiom they want to look up and return ONLY valid JSON with keys: "
            + "normalizedTerm (lowercase base form of the word or idiom in English), "
            + "entryType (strictly one of: WORD, IDIOM, PHRASAL_VERB, COLLOCATION, PHRASE), "
            + "phonetic (IPA pronunciation if applicable, empty string otherwise), "
            + "partOfSpeech (e.g. noun, verb, adj, adv, idiom, phrasal verb), "
            + "meaningVi (clear Vietnamese explanation tailored to IELTS academic/daily context), "
            + "usageNote (short Vietnamese tip on register/grammar/common IELTS mistake), "
            + "exampleEn (one natural IELTS-level English example sentence using the term).";

    private final VocabLookupRepository vocabLookupRepository;
    private final UserRepository userRepository;
    private final LlmClient llmClient;
    private final JsonMapper jsonMapper;
    private final StudySessionRepository studySessionRepository;
    private final LessonRepository lessonRepository;
    private final ExerciseRepository exerciseRepository;
    private final TransactionTemplate transactionTemplate;

    public VocabServiceImpl(
            VocabLookupRepository vocabLookupRepository,
            UserRepository userRepository,
            LlmClient llmClient,
            JsonMapper jsonMapper) {
        this(vocabLookupRepository, userRepository, llmClient, jsonMapper, null, null, null, null);
    }

    @Autowired
    public VocabServiceImpl(
            VocabLookupRepository vocabLookupRepository,
            UserRepository userRepository,
            LlmClient llmClient,
            JsonMapper jsonMapper,
            StudySessionRepository studySessionRepository,
            LessonRepository lessonRepository,
            ExerciseRepository exerciseRepository,
            TransactionTemplate transactionTemplate) {
        this.vocabLookupRepository = vocabLookupRepository;
        this.userRepository = userRepository;
        this.llmClient = llmClient;
        this.jsonMapper = jsonMapper;
        this.studySessionRepository = studySessionRepository;
        this.lessonRepository = lessonRepository;
        this.exerciseRepository = exerciseRepository;
        this.transactionTemplate = transactionTemplate;
    }

    @Override
    public VocabLookupResponse lookup(String userEmail, VocabLookupRequest request) {
        String rawTerm = request.getTerm().trim().replaceAll("\\s+", " ");
        if (rawTerm.isBlank()) {
            throw new BadRequestException("Term must not be blank");
        }
        String normalizedInput = rawTerm.toLowerCase(Locale.ROOT);
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = startOfDay.plusDays(1);

        // Phase 1 (short DB transaction): validate user/refs and check today's cache
        LookupPrep prep = inTransaction(() -> {
            User user = getActiveUser(userEmail);
            ValidatedContext ctx = validateContextRefs(user, request);

            Optional<VocabLookup> existingToday = vocabLookupRepository
                    .findFirstByUser_IdAndNormalizedTermAndLastLookedUpAtBetweenOrderByLastLookedUpAtDesc(
                            user.getId(), normalizedInput, startOfDay, endOfDay);

            if (existingToday.isPresent()) {
                VocabLookup hit = existingToday.get();
                hit.setLookupCount(hit.getLookupCount() + 1);
                hit.setLastLookedUpAt(LocalDateTime.now());
                backfillContext(hit, ctx);
                return new LookupPrep(user.getId(), ctx, VocabLookupResponse.from(vocabLookupRepository.save(hit), true));
            }
            return new LookupPrep(user.getId(), ctx, null);
        });

        if (prep.cachedResponse() != null) {
            return prep.cachedResponse();
        }

        // Phase 2 (NO open DB transaction): call external LLM
        String userPrompt = "Learner query: \"" + rawTerm + "\"\n"
                + (request.getContextSentence() != null && !request.getContextSentence().isBlank()
                        ? "Reading/listening context: \"" + request.getContextSentence().trim() + "\"\n"
                        : "")
                + "Respond in JSON only.";

        String llmOutput = llmClient.chat(SYSTEM_INSTRUCTION, userPrompt);
        JsonNode json = parseJsonLenient(llmOutput);

        String parsedNormalized = firstNonBlank(json.path("normalizedTerm").asString(""), normalizedInput)
                .toLowerCase(Locale.ROOT);
        String normalizedTerm = parsedNormalized.length() > 250
                ? parsedNormalized.substring(0, 250)
                : parsedNormalized;

        // Phase 3 (short DB transaction): deduplicate canonical term & persist
        return inTransaction(() -> {
            User user = getActiveUser(userEmail);
            Optional<VocabLookup> canonicalExisting = vocabLookupRepository
                    .findFirstByUser_IdAndNormalizedTermAndLastLookedUpAtBetweenOrderByLastLookedUpAtDesc(
                            user.getId(), normalizedTerm, startOfDay, endOfDay);
            if (canonicalExisting.isPresent()) {
                VocabLookup hit = canonicalExisting.get();
                hit.setLookupCount(hit.getLookupCount() + 1);
                hit.setLastLookedUpAt(LocalDateTime.now());
                backfillContext(hit, prep.context());
                return VocabLookupResponse.from(vocabLookupRepository.save(hit), true);
            }

            String entryType = json.path("entryType").asString("WORD").trim().toUpperCase(Locale.ROOT);
            if (!VALID_TYPES.contains(entryType)) {
                entryType = normalizedTerm.contains(" ") ? "PHRASE" : "WORD";
            }

            VocabLookup entity = new VocabLookup();
            entity.setUser(user);
            entity.setStudySessionId(prep.context().studySessionId());
            entity.setLessonId(prep.context().lessonId());
            entity.setExerciseId(prep.context().exerciseId());
            entity.setQueryTerm(rawTerm.length() > 255 ? rawTerm.substring(0, 255) : rawTerm);
            entity.setNormalizedTerm(normalizedTerm);
            entity.setEntryType(entryType);
            entity.setPhonetic(truncate(json.path("phonetic").asString("").trim(), 150));
            entity.setPartOfSpeech(truncate(json.path("partOfSpeech").asString("").trim(), 60));
            entity.setMeaningVi(firstNonBlank(json.path("meaningVi").asString("").trim(), "Chưa có nghĩa chi tiết."));
            entity.setUsageNote(emptyToNull(json.path("usageNote").asString("").trim()));
            entity.setExampleEn(emptyToNull(json.path("exampleEn").asString("").trim()));
            entity.setContextSentence(emptyToNull(request.getContextSentence()));
            entity.setLookupCount(1);
            entity.setLastLookedUpAt(LocalDateTime.now());

            return VocabLookupResponse.from(vocabLookupRepository.save(entity), false);
        });
    }

    private ValidatedContext validateContextRefs(User user, VocabLookupRequest request) {
        UUID sessionId = request.getStudySessionId();
        if (sessionId != null && studySessionRepository != null) {
            StudySession session = studySessionRepository.findById(sessionId)
                    .orElseThrow(() -> new BadRequestException("INVALID_SESSION", "StudySession not found: " + sessionId));
            if (user.getRole() != Role.ADMIN && !session.getUser().getId().equals(user.getId())) {
                throw new ForbiddenException("Cannot attach vocabulary lookup to another user's study session");
            }
        }
        UUID lessonId = request.getLessonId();
        if (lessonId != null && lessonRepository != null && !lessonRepository.existsById(lessonId)) {
            throw new BadRequestException("INVALID_LESSON", "Lesson not found: " + lessonId);
        }
        UUID exerciseId = request.getExerciseId();
        if (exerciseId != null && exerciseRepository != null && !exerciseRepository.existsById(exerciseId)) {
            throw new BadRequestException("INVALID_EXERCISE", "Exercise not found: " + exerciseId);
        }
        return new ValidatedContext(sessionId, lessonId, exerciseId);
    }

    private static void backfillContext(VocabLookup hit, ValidatedContext ctx) {
        if (hit.getStudySessionId() == null && ctx.studySessionId() != null) {
            hit.setStudySessionId(ctx.studySessionId());
        }
        if (hit.getLessonId() == null && ctx.lessonId() != null) {
            hit.setLessonId(ctx.lessonId());
        }
        if (hit.getExerciseId() == null && ctx.exerciseId() != null) {
            hit.setExerciseId(ctx.exerciseId());
        }
    }

    private <T> T inTransaction(Supplier<T> action) {
        if (transactionTemplate != null) {
            return transactionTemplate.execute(status -> action.get());
        }
        return action.get();
    }

    private record ValidatedContext(UUID studySessionId, UUID lessonId, UUID exerciseId) {
    }

    private record LookupPrep(UUID userId, ValidatedContext context, VocabLookupResponse cachedResponse) {
    }

    @Override
    @Transactional(readOnly = true)
    public VocabSummaryResponse getSummary(String userEmail, UUID studySessionId, LocalDate date) {
        User user = getActiveUser(userEmail);
        LocalDate targetDate = date != null ? date : LocalDate.now();
        LocalDateTime start = targetDate.atStartOfDay();
        LocalDateTime end = start.plusDays(1);

        List<VocabLookup> dayList = vocabLookupRepository
                .findByUser_IdAndLastLookedUpAtBetweenOrderByLastLookedUpAtDesc(user.getId(), start, end);

        Map<UUID, VocabLookup> merged = new LinkedHashMap<>();
        if (studySessionId != null) {
            for (VocabLookup item : vocabLookupRepository
                    .findByUser_IdAndStudySessionIdOrderByLastLookedUpAtDesc(user.getId(), studySessionId)) {
                merged.put(item.getId(), item);
            }
        }
        for (VocabLookup item : dayList) {
            merged.putIfAbsent(item.getId(), item);
        }

        List<VocabLookupResponse> items = merged.values().stream()
                .map(e -> VocabLookupResponse.from(e, false))
                .toList();

        int idiomCount = (int) items.stream()
                .filter(i -> !"WORD".equalsIgnoreCase(i.getEntryType()))
                .count();

        return VocabSummaryResponse.builder()
                .date(targetDate)
                .totalEntries(items.size())
                .idiomCount(idiomCount)
                .wordCount(items.size() - idiomCount)
                .items(items)
                .build();
    }

    @Override
    @Transactional
    public void deleteLookup(String userEmail, UUID lookupId) {
        User user = getActiveUser(userEmail);
        VocabLookup item = vocabLookupRepository.findByIdAndUser_Id(lookupId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Vocab lookup not found: " + lookupId));
        vocabLookupRepository.delete(item);
    }

    private User getActiveUser(String email) {
        return userRepository.findByEmailAndActiveTrue(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }

    private JsonNode parseJsonLenient(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new BadRequestException("Dictionary AI returned an empty response");
        }
        String candidate = raw.trim();
        Matcher matcher = CODE_BLOCK.matcher(candidate);
        if (matcher.find()) {
            candidate = matcher.group(1).trim();
        }
        try {
            return jsonMapper.readTree(candidate);
        } catch (JacksonException ex) {
            int start = candidate.indexOf('{');
            int end = candidate.lastIndexOf('}');
            if (start >= 0 && end > start) {
                try {
                    return jsonMapper.readTree(candidate.substring(start, end + 1));
                } catch (JacksonException ignored) {
                    // fall through to log and throw
                }
            }
            log.warn("Invalid dictionary JSON from LLM: {}", raw);
            throw new BadRequestException("Dictionary AI output is not valid JSON");
        }
    }

    private static String firstNonBlank(String primary, String fallback) {
        return primary != null && !primary.isBlank() ? primary : fallback;
    }

    private static String emptyToNull(String val) {
        if (val == null || val.isBlank()) {
            return null;
        }
        return val.trim();
    }

    private static String truncate(String val, int max) {
        if (val == null || val.isBlank()) {
            return null;
        }
        return val.length() <= max ? val : val.substring(0, max);
    }
}
