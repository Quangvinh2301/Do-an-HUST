package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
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
import com.hust.ielts.enums.DifficultyLevel;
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
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class FlashcardController {

    private final FlashcardService flashcardService;

    @GetMapping("/flashcard-decks/topics")
    public ResponseEntity<BaseResponse<List<TopicSummaryResponse>>> listTopics() {
        return ResponseEntity.ok(BaseResponse.ok(flashcardService.listTopics()));
    }

    @GetMapping("/flashcard-decks")
    public ResponseEntity<BaseResponse<List<FlashcardDeckSummaryResponse>>> listDecks(
            @AuthenticationPrincipal UserDetails principal,
            @RequestParam(required = false, defaultValue = "system") String tab,
            @RequestParam(required = false) String topic,
            @RequestParam(required = false) DifficultyLevel difficulty) {
        return ResponseEntity.ok(BaseResponse.ok(
                flashcardService.listDecks(principal.getUsername(), tab, topic, difficulty)));
    }

    @GetMapping("/courses/{courseId}/flashcard-decks")
    public ResponseEntity<BaseResponse<List<FlashcardDeckSummaryResponse>>> listCourseDecks(
            @PathVariable UUID courseId,
            @RequestParam(required = false) UUID sectionId,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(
                flashcardService.listCourseDecks(courseId, sectionId, principal.getUsername())));
    }

    @GetMapping("/flashcard-decks/{deckId}")
    public ResponseEntity<BaseResponse<FlashcardDeckDetailResponse>> getDeckDetail(
            @PathVariable UUID deckId,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(
                flashcardService.getDeckDetail(deckId, principal.getUsername())));
    }

    @PostMapping("/flashcard-decks/{deckId}/cards/{cardId}/review")
    public ResponseEntity<BaseResponse<FlashcardItemResponse>> rateCard(
            @PathVariable UUID deckId,
            @PathVariable UUID cardId,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody RateFlashcardRequest request) {
        return ResponseEntity.ok(BaseResponse.ok(
                flashcardService.rateCard(deckId, cardId, principal.getUsername(), request),
                "Flashcard review recorded"));
    }

    @GetMapping("/flashcard-decks/{deckId}/quiz")
    public ResponseEntity<BaseResponse<FlashcardQuizResponse>> generateQuiz(
            @PathVariable UUID deckId,
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(
                flashcardService.generateQuiz(deckId, principal.getUsername())));
    }

    @PostMapping("/flashcard-decks/{deckId}/quiz/submit")
    public ResponseEntity<BaseResponse<FlashcardQuizResultResponse>> submitQuiz(
            @PathVariable UUID deckId,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody SubmitFlashcardQuizRequest request) {
        return ResponseEntity.ok(BaseResponse.ok(
                flashcardService.submitQuiz(deckId, principal.getUsername(), request),
                "Flashcard completion quiz graded"));
    }

    // Student personal deck CRUD
    @PostMapping("/flashcard-decks/personal")
    public ResponseEntity<BaseResponse<FlashcardDeckSummaryResponse>> createPersonalDeck(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody SaveFlashcardDeckRequest request) {
        FlashcardDeckSummaryResponse created = flashcardService.createPersonalDeck(principal.getUsername(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(BaseResponse.ok(created, "Personal flashcard deck created"));
    }

    @PutMapping("/flashcard-decks/{deckId}")
    public ResponseEntity<BaseResponse<FlashcardDeckSummaryResponse>> updatePersonalDeck(
            @PathVariable UUID deckId,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody SaveFlashcardDeckRequest request) {
        return ResponseEntity.ok(BaseResponse.ok(
                flashcardService.updatePersonalDeck(deckId, principal.getUsername(), request),
                "Personal flashcard deck updated"));
    }

    @DeleteMapping("/flashcard-decks/{deckId}")
    public ResponseEntity<BaseResponse<Void>> deletePersonalDeck(
            @PathVariable UUID deckId,
            @AuthenticationPrincipal UserDetails principal) {
        flashcardService.deletePersonalDeck(deckId, principal.getUsername());
        return ResponseEntity.ok(BaseResponse.ok(null, "Personal flashcard deck deleted"));
    }

    @PostMapping("/flashcard-decks/{deckId}/cards")
    public ResponseEntity<BaseResponse<FlashcardItemResponse>> createPersonalCard(
            @PathVariable UUID deckId,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody SaveFlashcardRequest request) {
        FlashcardItemResponse created = flashcardService.createPersonalCard(deckId, principal.getUsername(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(BaseResponse.ok(created, "Flashcard created"));
    }

    @PutMapping("/flashcard-decks/{deckId}/cards/{cardId}")
    public ResponseEntity<BaseResponse<FlashcardItemResponse>> updatePersonalCard(
            @PathVariable UUID deckId,
            @PathVariable UUID cardId,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody SaveFlashcardRequest request) {
        return ResponseEntity.ok(BaseResponse.ok(
                flashcardService.updatePersonalCard(deckId, cardId, principal.getUsername(), request),
                "Flashcard updated"));
    }

    @DeleteMapping("/flashcard-decks/{deckId}/cards/{cardId}")
    public ResponseEntity<BaseResponse<Void>> deletePersonalCard(
            @PathVariable UUID deckId,
            @PathVariable UUID cardId,
            @AuthenticationPrincipal UserDetails principal) {
        flashcardService.deletePersonalCard(deckId, cardId, principal.getUsername());
        return ResponseEntity.ok(BaseResponse.ok(null, "Flashcard deleted"));
    }
}
