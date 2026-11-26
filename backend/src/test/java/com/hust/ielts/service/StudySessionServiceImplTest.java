package com.hust.ielts.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hust.ielts.dto.request.AiAnalyticsPayload;
import com.hust.ielts.dto.response.StudySessionResponse;
import com.hust.ielts.entity.StudySession;
import com.hust.ielts.entity.User;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.LessonRepository;
import com.hust.ielts.repository.StudySessionRepository;
import com.hust.ielts.repository.UserRepository;
import com.hust.ielts.repository.UserSubmissionRepository;
import com.hust.ielts.service.impl.StudySessionServiceImpl;
import java.math.BigDecimal;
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
}
