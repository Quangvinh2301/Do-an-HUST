package com.hust.ielts.service;

import com.hust.ielts.dto.request.VocabLookupRequest;
import com.hust.ielts.dto.response.VocabLookupResponse;
import com.hust.ielts.dto.response.VocabSummaryResponse;
import java.time.LocalDate;
import java.util.UUID;

public interface VocabService {
    VocabLookupResponse lookup(String userEmail, VocabLookupRequest request);

    VocabSummaryResponse getSummary(String userEmail, UUID studySessionId, LocalDate date);

    void deleteLookup(String userEmail, UUID lookupId);
}
