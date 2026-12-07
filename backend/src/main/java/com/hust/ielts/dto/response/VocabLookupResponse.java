package com.hust.ielts.dto.response;

import com.hust.ielts.entity.VocabLookup;
import java.time.LocalDateTime;
import java.util.UUID;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class VocabLookupResponse {
    private UUID id;
    private String queryTerm;
    private String normalizedTerm;
    private String entryType;
    private String phonetic;
    private String partOfSpeech;
    private String meaningVi;
    private String usageNote;
    private String exampleEn;
    private String contextSentence;
    private Integer lookupCount;
    private LocalDateTime lastLookedUpAt;
    private boolean cached;

    public static VocabLookupResponse from(VocabLookup entity, boolean cached) {
        return VocabLookupResponse.builder()
                .id(entity.getId())
                .queryTerm(entity.getQueryTerm())
                .normalizedTerm(entity.getNormalizedTerm())
                .entryType(entity.getEntryType())
                .phonetic(entity.getPhonetic())
                .partOfSpeech(entity.getPartOfSpeech())
                .meaningVi(entity.getMeaningVi())
                .usageNote(entity.getUsageNote())
                .exampleEn(entity.getExampleEn())
                .contextSentence(entity.getContextSentence())
                .lookupCount(entity.getLookupCount())
                .lastLookedUpAt(entity.getLastLookedUpAt())
                .cached(cached)
                .build();
    }
}
