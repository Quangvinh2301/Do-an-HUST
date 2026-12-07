package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.dto.request.VocabLookupRequest;
import com.hust.ielts.dto.response.VocabLookupResponse;
import com.hust.ielts.dto.response.VocabSummaryResponse;
import com.hust.ielts.service.VocabService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping("/api/v1/vocab")
@RequiredArgsConstructor
public class VocabController {

    private final VocabService vocabService;

    @PostMapping("/lookup")
    public ResponseEntity<BaseResponse<VocabLookupResponse>> lookup(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody VocabLookupRequest request) {
        VocabLookupResponse result = vocabService.lookup(principal.getUsername(), request);
        return ResponseEntity.ok(BaseResponse.ok(result, "Vocab lookup completed"));
    }

    @GetMapping("/summary")
    public ResponseEntity<BaseResponse<VocabSummaryResponse>> summary(
            @AuthenticationPrincipal UserDetails principal,
            @RequestParam(required = false) UUID studySessionId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        VocabSummaryResponse result = vocabService.getSummary(principal.getUsername(), studySessionId, date);
        return ResponseEntity.ok(BaseResponse.ok(result));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<BaseResponse<Void>> delete(
            @AuthenticationPrincipal UserDetails principal,
            @PathVariable UUID id) {
        vocabService.deleteLookup(principal.getUsername(), id);
        return ResponseEntity.ok(BaseResponse.ok(null, "Vocab lookup deleted"));
    }
}
