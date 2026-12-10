package com.hust.ielts.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hust.ielts.dto.request.AiAnalyticsPayload;
import com.hust.ielts.dto.request.SessionEngagementRequest;
import com.hust.ielts.dto.request.SessionFeedbackRequest;
import com.hust.ielts.dto.request.StartSessionRequest;
import com.hust.ielts.dto.response.SessionFeedbackResponse;
import com.hust.ielts.dto.response.StudySessionResponse;
import com.hust.ielts.entity.StudySession;
import com.hust.ielts.entity.User;
import com.hust.ielts.enums.Role;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.exception.ForbiddenException;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.AttentionEventRepository;
import com.hust.ielts.repository.LessonRepository;
import com.hust.ielts.repository.StudySessionRepository;
import com.hust.ielts.repository.UserRepository;
import com.hust.ielts.repository.UserSubmissionRepository;
import com.hust.ielts.service.engagement.EngagementAiClient;
import com.hust.ielts.service.engagement.EngagementSatisfactionResult;
import com.hust.ielts.service.impl.StudySessionServiceImpl;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class StudySessionServiceImplTest {

    @Mock
    private StudySessionRepository studySessionRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private LessonRepository lessonRepository;

    @Mock
    private UserSubmissionRepository userSubmissionRepository;

    @Mock
    private AttentionEventRepository attentionEventRepository;

    @Mock
    private EngagementAiClient engagementAiClient;

    @InjectMocks
    private StudySessionServiceImpl studySessionService;

    @Test
    void applyAiAnalyticsUpdatesFieldsAndSaves() {
        UUID sessionId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();

        User user = new User();
        user.setId(userId);

        StudySession session = new StudySession();
        session.setId(sessionId);
        session.setUser(user);

        AiAnalyticsPayload payload = new AiAnalyticsPayload();
        payload.setSessionId(sessionId);
        payload.setEFaceScore(new BigDecimal("0.8732"));
        payload.setSentimentLabel("POSITIVE");
        payload.setSatisfactionIndex(new BigDecimal("0.9125"));
        payload.setDetectedAspects(List.of(
                Map.of("aspect", "Nội dung", "sentiment", "POSITIVE", "score", 0.93)));

        when(studySessionRepository.findById(sessionId)).thenReturn(Optional.of(session));
        when(studySessionRepository.save(any(StudySession.class))).thenAnswer(inv -> inv.getArgument(0));

        StudySessionResponse response = studySessionService.applyAiAnalytics(payload);

        assertEquals(sessionId, response.getId());
        assertEquals(new BigDecimal("0.8732"), response.getEFaceScore());
        assertEquals("POSITIVE", response.getSentimentLabel());
        assertEquals(new BigDecimal("0.9125"), response.getSatisfactionIndex());
        assertEquals(1, response.getDetectedAspects().size());
        verify(studySessionRepository).save(session);
    }

    @Test
    void applyAiAnalyticsThrowsWhenSessionNotFound() {
        UUID missingId = UUID.randomUUID();
        AiAnalyticsPayload payload = new AiAnalyticsPayload();
        payload.setSessionId(missingId);

        when(studySessionRepository.findById(missingId)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> studySessionService.applyAiAnalytics(payload));
    }

    @Test
    void applyAiAnalyticsThrowsWhenUserIdMismatchesSessionOwner() {
        UUID sessionId = UUID.randomUUID();
        User owner = new User();
        owner.setId(UUID.randomUUID());

        StudySession session = new StudySession();
        session.setId(sessionId);
        session.setUser(owner);

        AiAnalyticsPayload payload = new AiAnalyticsPayload();
        payload.setSessionId(sessionId);
        payload.setUserId(UUID.randomUUID());

        when(studySessionRepository.findById(sessionId)).thenReturn(Optional.of(session));

        assertThrows(IllegalArgumentException.class, () -> studySessionService.applyAiAnalytics(payload));
    }

    @Test
    void applyAiAnalyticsThrowsWhenFocusedDurationExceedsTotalDuration() {
        UUID sessionId = UUID.randomUUID();
        User owner = new User();
        owner.setId(UUID.randomUUID());

        StudySession session = new StudySession();
        session.setId(sessionId);
        session.setUser(owner);
        session.setTotalDurationSec(100);

        AiAnalyticsPayload payload = new AiAnalyticsPayload();
        payload.setSessionId(sessionId);
        payload.setFocusedDurationSec(120);

        when(studySessionRepository.findById(sessionId)).thenReturn(Optional.of(session));

        assertThrows(IllegalArgumentException.class, () -> studySessionService.applyAiAnalytics(payload));
    }

    @Test
    void recordEngagementPersistsMetricsTimelineAndAttentionEvents() {
        UUID sessionId = UUID.randomUUID();
        User owner = new User();
        owner.setId(UUID.randomUUID());
        owner.setEmail("student@hust.edu.vn");

        StudySession session = new StudySession();
        session.setId(sessionId);
        session.setUser(owner);

        SessionEngagementRequest.AttentionEventInput ev = new SessionEngagementRequest.AttentionEventInput();
        ev.setEventType("DISTRACTED_30S");
        ev.setOccurredAt(LocalDateTime.now());
        ev.setDurationSeconds(30);
        ev.setConfidence(new BigDecimal("0.9200"));

        SessionEngagementRequest request = new SessionEngagementRequest();
        request.setTotalDurationSec(120);
        request.setFocusedDurationSec(90);
        request.setFocusScore(new BigDecimal("78.50"));
        request.setDistractionCount(1);
        request.setEFaceScore(new BigDecimal("0.6500"));
        request.setFocusTimeline(List.of(Map.of("index", 0, "ascore", 82.0, "level", "HIGH")));
        request.setEvents(List.of(ev));

        when(studySessionRepository.findById(sessionId)).thenReturn(Optional.of(session));
        when(studySessionRepository.save(any(StudySession.class))).thenAnswer(inv -> inv.getArgument(0));

        StudySessionResponse response = studySessionService.recordEngagement(
                sessionId, "student@hust.edu.vn", request);

        assertEquals(120, response.getTotalDurationSec());
        assertEquals(90, response.getFocusedDurationSec());
        assertEquals(new BigDecimal("78.50"), response.getFocusScore());
        assertEquals(1, response.getDistractionCount());
        assertNotNull(response.getEndedAt());
        verify(attentionEventRepository).saveAll(anyList());
    }

    @Test
    void submitFeedbackCallsAiAndScalesSindexToUnitFraction() {
        UUID sessionId = UUID.randomUUID();
        User owner = new User();
        owner.setId(UUID.randomUUID());
        owner.setEmail("student@hust.edu.vn");

        StudySession session = new StudySession();
        session.setId(sessionId);
        session.setUser(owner);

        SessionFeedbackRequest request = new SessionFeedbackRequest();
        request.setStars(5);
        request.setComment("Bài học rất hữu ích");
        request.setEFaceScore(new BigDecimal("0.7500"));

        EngagementSatisfactionResult aiResult = new EngagementSatisfactionResult(
                new BigDecimal("82.50"),
                "SATISFIED",
                new BigDecimal("0.7500"),
                new BigDecimal("0.9000"),
                5,
                "positive",
                "phobert-onnx",
                false
        );

        when(studySessionRepository.findById(sessionId)).thenReturn(Optional.of(session));
        when(engagementAiClient.computeSatisfaction(
                eq(sessionId), eq(5), eq("Bài học rất hữu ích"), eq(new BigDecimal("0.7500")), any()))
                .thenReturn(aiResult);
        when(studySessionRepository.save(any(StudySession.class))).thenAnswer(inv -> inv.getArgument(0));

        SessionFeedbackResponse response = studySessionService.submitFeedback(
                sessionId, "student@hust.edu.vn", request);

        assertFalse(response.fallbackUsed());
        assertEquals(new BigDecimal("82.50"), response.sindex());
        assertEquals("SATISFIED", response.level());
        assertEquals(new BigDecimal("0.8250"), response.session().getSatisfactionIndex());
        assertEquals("POSITIVE", response.session().getSentimentLabel());
        assertEquals(1, response.session().getDetectedAspects().size());
    }

    @Test
    void submitFeedbackRejectsEmptyPayloadWhenNoEfaceExists() {
        UUID sessionId = UUID.randomUUID();
        User owner = new User();
        owner.setId(UUID.randomUUID());
        owner.setEmail("student@hust.edu.vn");

        StudySession session = new StudySession();
        session.setId(sessionId);
        session.setUser(owner);

        when(studySessionRepository.findById(sessionId)).thenReturn(Optional.of(session));

        SessionFeedbackRequest emptyReq = new SessionFeedbackRequest();
        assertThrows(BadRequestException.class,
                () -> studySessionService.submitFeedback(sessionId, "student@hust.edu.vn", emptyReq));
    }

    @Test
    void submitFeedbackRejectsNonOwnerNonAdmin() {
        UUID sessionId = UUID.randomUUID();
        User owner = new User();
        owner.setId(UUID.randomUUID());
        owner.setEmail("owner@hust.edu.vn");

        User other = new User();
        other.setId(UUID.randomUUID());
        other.setEmail("other@hust.edu.vn");
        other.setRole(Role.STUDENT);

        StudySession session = new StudySession();
        session.setId(sessionId);
        session.setUser(owner);

        when(studySessionRepository.findById(sessionId)).thenReturn(Optional.of(session));
        when(userRepository.findByEmailAndActiveTrue("other@hust.edu.vn")).thenReturn(Optional.of(other));

        SessionFeedbackRequest req = new SessionFeedbackRequest();
        req.setStars(4);
        assertThrows(ForbiddenException.class,
                () -> studySessionService.submitFeedback(sessionId, "other@hust.edu.vn", req));
    }
}
