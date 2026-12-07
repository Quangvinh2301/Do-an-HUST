package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.dto.request.BulkCreateFlashcardsRequest;
import com.hust.ielts.dto.request.SaveFlashcardDeckRequest;
import com.hust.ielts.dto.request.SaveFlashcardRequest;
import com.hust.ielts.dto.response.FlashcardDeckSummaryResponse;
import com.hust.ielts.dto.response.FlashcardItemResponse;
import com.hust.ielts.enums.DeckScope;
import com.hust.ielts.service.FlashcardService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping("/api/v1/manage/flashcard-decks")
@RequiredArgsConstructor
public class FlashcardManageController {

    private final FlashcardService flashcardService;

    @GetMapping
    public ResponseEntity<BaseResponse<List<FlashcardDeckSummaryResponse>>> list(
            @AuthenticationPrincipal UserDetails principal,
            @RequestParam(required = false) DeckScope scope,
            @RequestParam(required = false) UUID courseId) {
        return ResponseEntity.ok(BaseResponse.ok(
                flashcardService.listManageDecks(principal.getUsername(), scope, courseId)));
    }

    @PostMapping
    public ResponseEntity<BaseResponse<FlashcardDeckSummaryResponse>> createDeck(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody SaveFlashcardDeckRequest request) {
        FlashcardDeckSummaryResponse created = flashcardService.createManageDeck(principal.getUsername(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(BaseResponse.ok(created, "Flashcard deck created"));
    }

    @PutMapping("/{deckId}")
    public ResponseEntity<BaseResponse<FlashcardDeckSummaryResponse>> updateDeck(
            @PathVariable UUID deckId,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody SaveFlashcardDeckRequest request) {
        return ResponseEntity.ok(BaseResponse.ok(
                flashcardService.updateManageDeck(deckId, principal.getUsername(), request),
                "Flashcard deck updated"));
    }

    @DeleteMapping("/{deckId}")
    public ResponseEntity<BaseResponse<Void>> deleteDeck(
            @PathVariable UUID deckId,
            @AuthenticationPrincipal UserDetails principal) {
        flashcardService.deleteManageDeck(deckId, principal.getUsername());
        return ResponseEntity.ok(BaseResponse.ok(null, "Flashcard deck deleted"));
    }

    @PostMapping("/{deckId}/cards")
    public ResponseEntity<BaseResponse<FlashcardItemResponse>> createCard(
            @PathVariable UUID deckId,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody SaveFlashcardRequest request) {
        FlashcardItemResponse created = flashcardService.createManageCard(deckId, principal.getUsername(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(BaseResponse.ok(created, "Flashcard created"));
    }

    @PostMapping("/{deckId}/cards/bulk")
    public ResponseEntity<BaseResponse<List<FlashcardItemResponse>>> bulkCreateCards(
            @PathVariable UUID deckId,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody BulkCreateFlashcardsRequest request) {
        List<FlashcardItemResponse> created = flashcardService.bulkCreateManageCards(
                deckId, principal.getUsername(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(BaseResponse.ok(created, "Flashcards created"));
    }

    @PutMapping("/{deckId}/cards/{cardId}")
    public ResponseEntity<BaseResponse<FlashcardItemResponse>> updateCard(
            @PathVariable UUID deckId,
            @PathVariable UUID cardId,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody SaveFlashcardRequest request) {
        return ResponseEntity.ok(BaseResponse.ok(
                flashcardService.updateManageCard(deckId, cardId, principal.getUsername(), request),
                "Flashcard updated"));
    }

    @DeleteMapping("/{deckId}/cards/{cardId}")
    public ResponseEntity<BaseResponse<Void>> deleteCard(
            @PathVariable UUID deckId,
            @PathVariable UUID cardId,
            @AuthenticationPrincipal UserDetails principal) {
        flashcardService.deleteManageCard(deckId, cardId, principal.getUsername());
        return ResponseEntity.ok(BaseResponse.ok(null, "Flashcard deleted"));
    }
}
