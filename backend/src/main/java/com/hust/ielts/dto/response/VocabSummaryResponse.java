package com.hust.ielts.dto.response;

import java.time.LocalDate;
import java.util.List;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class VocabSummaryResponse {
    private LocalDate date;
    private int totalEntries;
    private int idiomCount;
    private int wordCount;
    private List<VocabLookupResponse> items;
}
