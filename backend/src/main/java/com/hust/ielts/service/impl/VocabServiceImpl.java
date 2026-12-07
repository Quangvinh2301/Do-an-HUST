package com.hust.ielts.service.impl;

import com.hust.ielts.dto.request.VocabLookupRequest;
import com.hust.ielts.dto.response.VocabLookupResponse;
import com.hust.ielts.dto.response.VocabSummaryResponse;
import com.hust.ielts.entity.User;
import com.hust.ielts.entity.VocabLookup;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.exception.ResourceNotFoundException;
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
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@Slf4j
@Service
@RequiredArgsConstructor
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

    @Override
    @Transactional
    public VocabLookupResponse lookup(String userEmail, VocabLookupRequest request) {
        User user = getActiveUser(userEmail);
        String rawTerm = request.getTerm().trim().replaceAll("\\s+", " ");
        if (rawTerm.isBlank()) {
            throw new BadRequestException("Term must not be blank");
        }

        String normalizedInput = rawTerm.toLowerCase(Locale.ROOT);
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = startOfDay.plusDays(1);

        Optional<VocabLookup> existingToday = vocabLookupRepository
                .findFirstByUser_IdAndNormalizedTermAndLastLookedUpAtBetweenOrderByLastLookedUpAtDesc(
                        user.getId(), normalizedInput, startOfDay, endOfDay);

        if (existingToday.isPresent()) {
            VocabLookup hit = existingToday.get();
            hit.setLookupCount(hit.getLookupCount() + 1);
            hit.setLastLookedUpAt(LocalDateTime.now());
            if (hit.getStudySessionId() == null && request.getStudySessionId() != null) {
                hit.setStudySessionId(request.getStudySessionId());
            }
            if (hit.getLessonId() == null && request.getLessonId() != null) {
                hit.setLessonId(request.getLessonId());
            }
            if (hit.getExerciseId() == null && request.getExerciseId() != null) {
                hit.setExerciseId(request.getExerciseId());
            }
            return VocabLookupResponse.from(vocabLookupRepository.save(hit), true);
        }

        String userPrompt = "Learner query: \"" + rawTerm + "\"\n"
                + (request.getContextSentence() != null && !request.getContextSentence().isBlank()
                        ? "Reading/listening context: \"" + request.getContextSentence().trim() + "\"\n"
                        : "")
                + "Respond in JSON only.";

        String llmOutput = llmClient.chat(SYSTEM_INSTRUCTION, userPrompt);
        JsonNode json = parseJsonLenient(llmOutput);

        String normalizedTerm = firstNonBlank(json.path("normalizedTerm").asString(""), normalizedInput)
                .toLowerCase(Locale.ROOT);
        if (normalizedTerm.length() > 250) {
            normalizedTerm = normalizedTerm.substring(0, 250);
        }

        // Check again using canonical normalizedTerm returned by Gemini (e.g. when user asked a sentence)
        Optional<VocabLookup> canonicalExisting = vocabLookupRepository
                .findFirstByUser_IdAndNormalizedTermAndLastLookedUpAtBetweenOrderByLastLookedUpAtDesc(
                        user.getId(), normalizedTerm, startOfDay, endOfDay);
        if (canonicalExisting.isPresent()) {
            VocabLookup hit = canonicalExisting.get();
            hit.setLookupCount(hit.getLookupCount() + 1);
            hit.setLastLookedUpAt(LocalDateTime.now());
            return VocabLookupResponse.from(vocabLookupRepository.save(hit), true);
        }

        String entryType = json.path("entryType").asString("WORD").trim().toUpperCase(Locale.ROOT);
        if (!VALID_TYPES.contains(entryType)) {
            entryType = normalizedTerm.contains(" ") ? "PHRASE" : "WORD";
        }

        VocabLookup entity = new VocabLookup();
        entity.setUser(user);
        entity.setStudySessionId(request.getStudySessionId());
        entity.setLessonId(request.getLessonId());
        entity.setExerciseId(request.getExerciseId());
        entity.setQueryTerm(rawTerm.length() > 255 ? rawTerm.substring(0, 255) : rawTerm);
        entity.setNormalizedTerm(normalizedTerm);
        entity.setEntryType(entryType);
        entity.setPhonetic(truncate(json.path("phonetic").asString("").trim(), 150));
        entity.setPartOfSpeech(truncate(json.path("partOfSpeech").asString("").trim(), 60));
        entity.setMeaningVi(firstNonBlank(json.path("meaningVi").asString("").trim(), "Chua co nghia chi tiet."));
        entity.setUsageNote(emptyToNull(json.path("usageNote").asString("").trim()));
        entity.setExampleEn(emptyToNull(json.path("exampleEn").asString("").trim()));
        entity.setContextSentence(emptyToNull(request.getContextSentence()));
        entity.setLookupCount(1);
        entity.setLastLookedUpAt(LocalDateTime.now());

        return VocabLookupResponse.from(vocabLookupRepository.save(entity), false);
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
