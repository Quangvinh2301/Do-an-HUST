package com.hust.ielts.service;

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
import com.hust.ielts.enums.DeckScope;
import com.hust.ielts.enums.DifficultyLevel;
import java.util.List;
import java.util.UUID;

public interface FlashcardService {

    List<TopicSummaryResponse> listTopics();

    List<FlashcardDeckSummaryResponse> listDecks(
            String email, String tab, String topic, DifficultyLevel difficulty);

    List<FlashcardDeckSummaryResponse> listCourseDecks(UUID courseId, UUID sectionId, String email);

    FlashcardDeckDetailResponse getDeckDetail(UUID deckId, String email);

    FlashcardItemResponse rateCard(UUID deckId, UUID cardId, String email, RateFlashcardRequest request);

    FlashcardQuizResponse generateQuiz(UUID deckId, String email);

    FlashcardQuizResultResponse submitQuiz(UUID deckId, String email, SubmitFlashcardQuizRequest request);

    // Student personal deck & card CRUD
    FlashcardDeckSummaryResponse createPersonalDeck(String email, SaveFlashcardDeckRequest request);

    FlashcardDeckSummaryResponse updatePersonalDeck(UUID deckId, String email, SaveFlashcardDeckRequest request);

    void deletePersonalDeck(UUID deckId, String email);

    FlashcardItemResponse createPersonalCard(UUID deckId, String email, SaveFlashcardRequest request);

    FlashcardItemResponse updatePersonalCard(
            UUID deckId, UUID cardId, String email, SaveFlashcardRequest request);

    void deletePersonalCard(UUID deckId, UUID cardId, String email);

    // Teacher & Admin management CRUD
    List<FlashcardDeckSummaryResponse> listManageDecks(
            String email, DeckScope scope, UUID courseId);

    FlashcardDeckSummaryResponse createManageDeck(String email, SaveFlashcardDeckRequest request);

    FlashcardDeckSummaryResponse updateManageDeck(UUID deckId, String email, SaveFlashcardDeckRequest request);

    void deleteManageDeck(UUID deckId, String email);

    FlashcardItemResponse createManageCard(UUID deckId, String email, SaveFlashcardRequest request);

    List<FlashcardItemResponse> bulkCreateManageCards(
            UUID deckId, String email, BulkCreateFlashcardsRequest request);

    FlashcardItemResponse updateManageCard(
            UUID deckId, UUID cardId, String email, SaveFlashcardRequest request);

    void deleteManageCard(UUID deckId, UUID cardId, String email);
}
