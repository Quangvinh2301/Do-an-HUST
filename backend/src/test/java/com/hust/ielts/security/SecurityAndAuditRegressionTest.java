package com.hust.ielts.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hust.ielts.config.EngagementAiConfig;
import com.hust.ielts.controller.StudySessionController;
import com.hust.ielts.dto.request.AiAnalyticsPayload;
import com.hust.ielts.dto.request.SessionEngagementRequest;
import com.hust.ielts.dto.request.SessionFeedbackRequest;
import com.hust.ielts.dto.request.StartSessionRequest;
import com.hust.ielts.dto.request.VocabLookupRequest;
import com.hust.ielts.dto.response.StudySessionResponse;
import com.hust.ielts.dto.response.VocabLookupResponse;
import com.hust.ielts.entity.Course;
import com.hust.ielts.entity.StudySession;
import com.hust.ielts.entity.User;
import com.hust.ielts.entity.VocabLookup;
import com.hust.ielts.enums.Role;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.exception.ForbiddenException;
import com.hust.ielts.exception.UnauthorizedException;
import com.hust.ielts.repository.AttentionEventRepository;
import com.hust.ielts.repository.EnrollmentRepository;
import com.hust.ielts.repository.ExerciseRepository;
import com.hust.ielts.repository.LessonRepository;
import com.hust.ielts.repository.StudySessionRepository;
import com.hust.ielts.repository.UserRepository;
import com.hust.ielts.repository.UserSubmissionRepository;
import com.hust.ielts.repository.VocabLookupRepository;
import com.hust.ielts.service.StudySessionService;
import com.hust.ielts.service.engagement.EngagementAiClient;
import com.hust.ielts.service.engagement.EngagementSatisfactionResult;
import com.hust.ielts.service.grading.WritingEssayGrader;
import com.hust.ielts.service.grading.WritingGradingResult;
import com.hust.ielts.service.impl.AiSubmissionSupport;
import com.hust.ielts.service.impl.CourseAccessServiceImpl;
import com.hust.ielts.service.impl.SpeakingSubmissionServiceImpl;
import com.hust.ielts.service.impl.StudySessionServiceImpl;
import com.hust.ielts.service.impl.VocabServiceImpl;
import com.hust.ielts.service.llm.LlmClient;
import com.hust.ielts.service.speaking.SpeakingGradingService;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicBoolean;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.transaction.TransactionStatus;
import org.springframework.transaction.support.TransactionCallback;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.json.JsonMapper;

class SecurityAndAuditRegressionTest {

    private final JsonMapper jsonMapper = JsonMapper.builder().build();

    @Test
    void eFaceScoreSerializesAndDeserializesWithExactCamelCaseProperty() {
        String engagementJson = "{\"totalDurationSec\":60,\"focusedDurationSec\":50,\"eFaceScore\":0.8125}";
        SessionEngagementRequest eng = jsonMapper.readValue(engagementJson, SessionEngagementRequest.class);
        assertEquals(new BigDecimal("0.8125"), eng.getEFaceScore());

        String feedbackJson = "{\"stars\":5,\"comment\":\"Great\",\"eFaceScore\":0.7500}";
        SessionFeedbackRequest fb = jsonMapper.readValue(feedbackJson, SessionFeedbackRequest.class);
        assertEquals(new BigDecimal("0.7500"), fb.getEFaceScore());

        StudySessionResponse resp = new StudySessionResponse();
        resp.setEFaceScore(new BigDecimal("0.6400"));
        String outJson = jsonMapper.writeValueAsString(resp);
        assertTrue(outJson.contains("\"eFaceScore\":0.6400"), "Expected exact JSON key eFaceScore, got: " + outJson);
    }

    @Test
    void aiAnalyticsWebhookRequiresValidSharedApiKey() {
        StudySessionService service = mock(StudySessionService.class);
        StudySessionController unconfigured = new StudySessionController(service, "");
        AiAnalyticsPayload payload = new AiAnalyticsPayload();
        payload.setSessionId(UUID.randomUUID());

        assertThrows(UnauthorizedException.class, () -> unconfigured.receiveAiAnalytics("any", payload));

        StudySessionController configured = new StudySessionController(service, "super-secret-webhook-key");
        assertThrows(UnauthorizedException.class, () -> configured.receiveAiAnalytics(null, payload));
        assertThrows(UnauthorizedException.class, () -> configured.receiveAiAnalytics("wrong-key", payload));

        when(service.applyAiAnalytics(payload)).thenReturn(new StudySessionResponse());
        assertEquals(200, configured.receiveAiAnalytics("super-secret-webhook-key", payload).getStatusCode().value());
    }

    @Test
    void studySessionBlocksImpersonationAndCrossUserReadAndShortAttentionEvents() {
        StudySessionRepository sessionRepo = mock(StudySessionRepository.class);
        UserRepository userRepo = mock(UserRepository.class);
        LessonRepository lessonRepo = mock(LessonRepository.class);
        UserSubmissionRepository subRepo = mock(UserSubmissionRepository.class);
        AttentionEventRepository eventRepo = mock(AttentionEventRepository.class);
        EngagementAiClient aiClient = mock(EngagementAiClient.class);

        StudySessionServiceImpl svc = new StudySessionServiceImpl(
                sessionRepo, userRepo, lessonRepo, subRepo, eventRepo, aiClient, null);

        User studentA = makeUser(UUID.randomUUID(), "a@ielts.local", Role.STUDENT);
        User studentB = makeUser(UUID.randomUUID(), "b@ielts.local", Role.STUDENT);
        when(userRepo.findByEmailAndActiveTrue("a@ielts.local")).thenReturn(Optional.of(studentA));
        when(userRepo.findByEmailAndActiveTrue("b@ielts.local")).thenReturn(Optional.of(studentB));

        StartSessionRequest impersonate = new StartSessionRequest();
        impersonate.setUserId(studentB.getId());
        assertThrows(ForbiddenException.class, () -> svc.start(impersonate, "a@ielts.local"));

        StudySession bSession = new StudySession();
        bSession.setId(UUID.randomUUID());
        bSession.setUser(studentB);
        when(sessionRepo.findById(bSession.getId())).thenReturn(Optional.of(bSession));
        assertThrows(ForbiddenException.class, () -> svc.get(bSession.getId(), "a@ielts.local"));

        // Verify attention events <= 5s are NOT persisted
        when(sessionRepo.save(any(StudySession.class))).thenAnswer(inv -> inv.getArgument(0));
        SessionEngagementRequest.AttentionEventInput shortEvent = new SessionEngagementRequest.AttentionEventInput();
        shortEvent.setEventType("BLINK");
        shortEvent.setDurationSeconds(3);
        SessionEngagementRequest req = new SessionEngagementRequest();
        req.setTotalDurationSec(20);
        req.setFocusedDurationSec(18);
        req.setEvents(List.of(shortEvent));

        svc.recordEngagement(bSession.getId(), "b@ielts.local", req);
        verify(eventRepo, never()).saveAll(any());
    }

    @Test
    void courseManagerGuardRejectsStudentsAndOtherTeachers() {
        UserRepository userRepo = mock(UserRepository.class);
        EnrollmentRepository enrollRepo = mock(EnrollmentRepository.class);
        CourseAccessServiceImpl access = new CourseAccessServiceImpl(userRepo, enrollRepo);

        User owner = makeUser(UUID.randomUUID(), "owner@ielts.local", Role.TEACHER);
        User otherTeacher = makeUser(UUID.randomUUID(), "other@ielts.local", Role.TEACHER);
        User student = makeUser(UUID.randomUUID(), "student@ielts.local", Role.STUDENT);
        User admin = makeUser(UUID.randomUUID(), "admin@ielts.local", Role.ADMIN);

        when(userRepo.findByEmailAndActiveTrue(owner.getEmail())).thenReturn(Optional.of(owner));
        when(userRepo.findByEmailAndActiveTrue(otherTeacher.getEmail())).thenReturn(Optional.of(otherTeacher));
        when(userRepo.findByEmailAndActiveTrue(student.getEmail())).thenReturn(Optional.of(student));
        when(userRepo.findByEmailAndActiveTrue(admin.getEmail())).thenReturn(Optional.of(admin));

        Course course = new Course();
        course.setId(UUID.randomUUID());
        course.setTeacher(owner);

        assertEquals(owner.getId(), access.requireCourseManager(course, owner.getEmail()).getId());
        assertEquals(admin.getId(), access.requireCourseManager(course, admin.getEmail()).getId());
        assertThrows(ForbiddenException.class, () -> access.requireCourseManager(course, otherTeacher.getEmail()));
        assertThrows(ForbiddenException.class, () -> access.requireCourseManager(course, student.getEmail()));
    }

    @Test
    void speakingUploadRejectsSpoofedAudioContentTypeWithDangerousExtension() {
        AiSubmissionSupport support = mock(AiSubmissionSupport.class);
        SpeakingGradingService grading = mock(SpeakingGradingService.class);
        SpeakingSubmissionServiceImpl svc = new SpeakingSubmissionServiceImpl(support, grading);
        ReflectionTestUtils.setField(svc, "maxFileSizeBytes", 31_457_280L);

        MockMultipartFile malicious = new MockMultipartFile(
                "audio", "payload.jsp", "audio/mpeg", "fake-jsp-bytes".getBytes());

        assertThrows(BadRequestException.class,
                () -> svc.submit(UUID.randomUUID(), "student@ielts.local", malicious, 10));
        verify(support, never()).startAttempt(any(), any(), any());
    }

    @Test
    void vocabLookupCallsLlmOutsideDatabaseTransaction() {
        VocabLookupRepository vocabRepo = mock(VocabLookupRepository.class);
        UserRepository userRepo = mock(UserRepository.class);
        StudySessionRepository sessionRepo = mock(StudySessionRepository.class);
        LessonRepository lessonRepo = mock(LessonRepository.class);
        ExerciseRepository exerciseRepo = mock(ExerciseRepository.class);

        AtomicBoolean insideTx = new AtomicBoolean(false);
        TransactionTemplate txTemplate = new TransactionTemplate() {
            @Override
            public <T> T execute(TransactionCallback<T> action) {
                insideTx.set(true);
                try {
                    return action.doInTransaction(mock(TransactionStatus.class));
                } finally {
                    insideTx.set(false);
                }
            }
        };

        AtomicBoolean llmSawActiveTx = new AtomicBoolean(true);
        LlmClient llmClient = mock(LlmClient.class);
        when(llmClient.chat(anyString(), anyString())).thenAnswer(inv -> {
            llmSawActiveTx.set(insideTx.get());
            return "{\"normalizedTerm\":\"mitigate\",\"entryType\":\"WORD\",\"phonetic\":\"/ˈmɪt.ɪ.ɡeɪt/\","
                    + "\"partOfSpeech\":\"verb\",\"meaningVi\":\"giảm nhẹ\",\"usageNote\":\"IELTS academic\","
                    + "\"exampleEn\":\"Policies can mitigate climate risks.\"}";
        });

        User user = makeUser(UUID.randomUUID(), "student@ielts.local", Role.STUDENT);
        when(userRepo.findByEmailAndActiveTrue(user.getEmail())).thenReturn(Optional.of(user));
        when(vocabRepo.findFirstByUser_IdAndNormalizedTermAndLastLookedUpAtBetweenOrderByLastLookedUpAtDesc(
                any(), anyString(), any(), any())).thenReturn(Optional.empty());
        when(vocabRepo.save(any(VocabLookup.class))).thenAnswer(inv -> {
            VocabLookup v = inv.getArgument(0);
            v.setId(UUID.randomUUID());
            return v;
        });

        VocabServiceImpl svc = new VocabServiceImpl(
                vocabRepo, userRepo, llmClient, jsonMapper, sessionRepo, lessonRepo, exerciseRepo, txTemplate);

        VocabLookupRequest req = new VocabLookupRequest();
        req.setTerm("mitigate");
        VocabLookupResponse res = svc.lookup(user.getEmail(), req);

        assertFalse(llmSawActiveTx.get(), "LLM call must execute outside open DB transaction");
        assertEquals("mitigate", res.getNormalizedTerm());
        assertNotNull(res.getId());
    }

    @Test
    void writingGraderAppliesTask1WordMinimumAndWrapsEssay() {
        StringBuilder capturedPrompt = new StringBuilder();
        LlmClient llmClient = mock(LlmClient.class);
        when(llmClient.chat(anyString(), anyString())).thenAnswer(inv -> {
            capturedPrompt.append((String) inv.getArgument(1));
            return """
                    {
                      "overall_band": 6.5,
                      "criteria": [
                        {"criterion_id": "CRIT_W_TA", "band": 6.5, "feedback": "Tốt", "evidence": []},
                        {"criterion_id": "CRIT_W_CC", "band": 6.5, "feedback": "Tốt", "evidence": []},
                        {"criterion_id": "CRIT_W_LR", "band": 6.5, "feedback": "Tốt", "evidence": []},
                        {"criterion_id": "CRIT_W_GRA", "band": 6.5, "feedback": "Tốt", "evidence": []}
                      ],
                      "summary": "Bài viết rõ ràng.",
                      "improvements": ["Mở rộng vốn từ"]
                    }
                    """;
        });
        WritingEssayGrader grader = new WritingEssayGrader(llmClient, jsonMapper);
        String essay160Words = "word ".repeat(160).trim();
        WritingGradingResult result = grader.grade("IELTS Writing Task 1: Describe the chart.", essay160Words);

        assertTrue(capturedPrompt.toString().contains("<essay>"));
        assertFalse(result.getSummary().contains("250 từ"),
                "Task 1 essay with 160 words must NOT receive Task 2 250-word warning");
    }

    @Test
    void engagementAiClientFallsBackWhenResponseIsMalformed() {
        EngagementAiConfig cfg = new EngagementAiConfig();
        cfg.setUrl("http://127.0.0.1:8001");
        RestClient.Builder builder = mock(RestClient.Builder.class);
        RestClient restClient = mock(RestClient.class);
        RestClient.RequestBodyUriSpec uriSpec = mock(RestClient.RequestBodyUriSpec.class);
        RestClient.RequestBodySpec bodySpec = mock(RestClient.RequestBodySpec.class);
        RestClient.ResponseSpec responseSpec = mock(RestClient.ResponseSpec.class);

        when(builder.build()).thenReturn(restClient);
        when(restClient.post()).thenReturn(uriSpec);
        when(uriSpec.uri(anyString())).thenReturn(bodySpec);
        when(bodySpec.contentType(any())).thenReturn(bodySpec);
        when(bodySpec.body(anyString())).thenReturn(bodySpec);
        when(bodySpec.retrieve()).thenReturn(responseSpec);
        when(responseSpec.body(String.class)).thenReturn("{\"unexpected\":true}");

        EngagementAiClient client = new EngagementAiClient(cfg, jsonMapper, builder);
        EngagementSatisfactionResult res = client.computeSatisfaction(
                UUID.randomUUID(), 4, "Good", new BigDecimal("0.8000"), List.of());

        assertTrue(res.fallbackUsed());
        assertEquals("fallback-local", res.model());
    }

    private static User makeUser(UUID id, String email, Role role) {
        User u = new User();
        u.setId(id);
        u.setEmail(email);
        u.setFullName(email);
        u.setRole(role);
        u.setActive(true);
        return u;
    }
}
