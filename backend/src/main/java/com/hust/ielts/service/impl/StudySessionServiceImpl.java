package com.hust.ielts.service.impl;

import com.hust.ielts.dto.request.AiAnalyticsPayload;
import com.hust.ielts.dto.request.SessionEngagementRequest;
import com.hust.ielts.dto.request.SessionFeedbackRequest;
import com.hust.ielts.dto.request.StartSessionRequest;
import com.hust.ielts.dto.response.SessionFeedbackResponse;
import com.hust.ielts.dto.response.StudySessionResponse;
import com.hust.ielts.entity.AttentionEvent;
import com.hust.ielts.entity.Lesson;
import com.hust.ielts.entity.StudySession;
import com.hust.ielts.entity.User;
import com.hust.ielts.entity.UserSubmission;
import com.hust.ielts.enums.Role;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.exception.ForbiddenException;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.AttentionEventRepository;
import com.hust.ielts.repository.LessonRepository;
import com.hust.ielts.repository.StudySessionRepository;
import com.hust.ielts.repository.UserRepository;
import com.hust.ielts.repository.UserSubmissionRepository;
import com.hust.ielts.service.StudySessionService;
import com.hust.ielts.service.engagement.EngagementAiClient;
import com.hust.ielts.service.engagement.EngagementSatisfactionResult;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.function.Supplier;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

@Service
@RequiredArgsConstructor
public class StudySessionServiceImpl implements StudySessionService {

    private final StudySessionRepository studySessionRepository;
    private final UserRepository userRepository;
    private final LessonRepository lessonRepository;
    private final UserSubmissionRepository userSubmissionRepository;
    private final AttentionEventRepository attentionEventRepository;
    private final EngagementAiClient engagementAiClient;
    private final TransactionTemplate transactionTemplate;

    @Override
    @Transactional
    public StudySessionResponse start(StartSessionRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + request.getUserId()));

        StudySession session = new StudySession();
        session.setUser(user);

        if (request.getLessonId() != null) {
            Lesson lesson = lessonRepository.findById(request.getLessonId())
                    .orElseThrow(() -> new ResourceNotFoundException("Lesson not found: " + request.getLessonId()));
            session.setLesson(lesson);
        }

        if (request.getSubmissionId() != null) {
            UserSubmission submission = userSubmissionRepository.findById(request.getSubmissionId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Submission not found: " + request.getSubmissionId()));
            session.setSubmission(submission);
        }

        return StudySessionResponse.from(studySessionRepository.save(session));
    }

    @Override
    @Transactional(readOnly = true)
    public StudySessionResponse get(UUID id) {
        StudySession session = studySessionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("StudySession not found: " + id));
        return StudySessionResponse.from(session);
    }

    @Override
    @Transactional
    public StudySessionResponse applyAiAnalytics(AiAnalyticsPayload payload) {
        StudySession session = studySessionRepository.findById(payload.getSessionId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "StudySession not found: " + payload.getSessionId()));

        if (payload.getUserId() != null && !payload.getUserId().equals(session.getUser().getId())) {
            throw new IllegalArgumentException("user_id does not match study session owner");
        }

        if (payload.getEFaceScore() != null) {
            session.setEFaceScore(payload.getEFaceScore());
        }
        if (payload.getSentimentLabel() != null) {
            session.setSentimentLabel(payload.getSentimentLabel());
        }
        if (payload.getSatisfactionIndex() != null) {
            session.setSatisfactionIndex(payload.getSatisfactionIndex());
        }
        if (payload.getDetectedAspects() != null) {
            session.setDetectedAspects(payload.getDetectedAspects());
        }
        if (payload.getFocusScore() != null) {
            session.setFocusScore(payload.getFocusScore());
        }
        if (payload.getDistractionCount() != null) {
            session.setDistractionCount(payload.getDistractionCount());
        }
        if (payload.getTotalDurationSec() != null) {
            session.setTotalDurationSec(payload.getTotalDurationSec());
        }
        if (payload.getFocusedDurationSec() != null) {
            session.setFocusedDurationSec(payload.getFocusedDurationSec());
        }
        if (payload.getEndedAt() != null) {
            session.setEndedAt(payload.getEndedAt());
        }

        if (session.getTotalDurationSec() != null
                && session.getFocusedDurationSec() != null
                && session.getFocusedDurationSec() > session.getTotalDurationSec()) {
            throw new IllegalArgumentException("focused_duration_sec must not exceed total_duration_sec");
        }

        return StudySessionResponse.from(studySessionRepository.save(session));
    }

    @Override
    @Transactional
    public StudySessionResponse recordEngagement(UUID sessionId, String email, SessionEngagementRequest request) {
        StudySession session = studySessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("StudySession not found: " + sessionId));
        assertOwnerOrAdmin(session, email);

        if (request.getTotalDurationSec() != null) {
            session.setTotalDurationSec(request.getTotalDurationSec());
        }
        if (request.getFocusedDurationSec() != null) {
            session.setFocusedDurationSec(request.getFocusedDurationSec());
        }
        if (request.getFocusScore() != null) {
            session.setFocusScore(request.getFocusScore());
        }
        if (request.getDistractionCount() != null) {
            session.setDistractionCount(request.getDistractionCount());
        }
        if (request.getEFaceScore() != null) {
            session.setEFaceScore(request.getEFaceScore());
        }
        if (request.getFocusTimeline() != null) {
            session.setFocusTimeline(request.getFocusTimeline());
        }
        if (request.getEndedAt() != null) {
            session.setEndedAt(request.getEndedAt());
        } else if (request.getTotalDurationSec() != null && session.getEndedAt() == null) {
            session.setEndedAt(LocalDateTime.now());
        }

        if (session.getTotalDurationSec() != null
                && session.getFocusedDurationSec() != null
                && session.getFocusedDurationSec() > session.getTotalDurationSec()) {
            throw new IllegalArgumentException("focused_duration_sec must not exceed total_duration_sec");
        }

        StudySession saved = studySessionRepository.save(session);

        if (request.getEvents() != null && !request.getEvents().isEmpty()) {
            List<AttentionEvent> events = request.getEvents().stream().map(input -> {
                AttentionEvent event = new AttentionEvent();
                event.setSession(saved);
                event.setEventType(input.getEventType().trim());
                event.setOccurredAt(input.getOccurredAt() != null ? input.getOccurredAt() : LocalDateTime.now());
                event.setDurationSeconds(input.getDurationSeconds());
                event.setConfidence(input.getConfidence());
                return event;
            }).toList();
            attentionEventRepository.saveAll(events);
        }

        return StudySessionResponse.from(saved);
    }

    @Override
    public SessionFeedbackResponse submitFeedback(UUID sessionId, String email, SessionFeedbackRequest request) {
        BigDecimal effectiveEface = inTransaction(() -> {
            StudySession session = studySessionRepository.findById(sessionId)
                    .orElseThrow(() -> new ResourceNotFoundException("StudySession not found: " + sessionId));
            assertOwnerOrAdmin(session, email);

            BigDecimal eface = request.getEFaceScore() != null ? request.getEFaceScore() : session.getEFaceScore();
            boolean hasStars = request.getStars() != null;
            boolean hasComment = request.getComment() != null && !request.getComment().isBlank();
            boolean hasWindows = request.getExpressionWindows() != null && !request.getExpressionWindows().isEmpty();
            if (!hasStars && !hasComment && eface == null && !hasWindows) {
                throw new BadRequestException(
                        "FEEDBACK_EMPTY",
                        "At least one of stars, comment, or expression data is required");
            }
            return eface;
        });

        EngagementSatisfactionResult result = engagementAiClient.computeSatisfaction(
                sessionId,
                request.getStars(),
                request.getComment(),
                effectiveEface,
                request.getExpressionWindows()
        );

        return inTransaction(() -> {
            StudySession session = studySessionRepository.findById(sessionId)
                    .orElseThrow(() -> new ResourceNotFoundException("StudySession not found: " + sessionId));

            BigDecimal normalizedSindex = clampUnit(
                    result.sindex().divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP));
            session.setSatisfactionIndex(normalizedSindex);

            if (result.eface() != null) {
                session.setEFaceScore(clampUnit(result.eface()));
            }

            String label = result.sentimentLabel() != null && !result.sentimentLabel().isBlank()
                    ? result.sentimentLabel().trim().toUpperCase(Locale.ROOT)
                    : result.level();
            if (label != null && label.length() > 50) {
                label = label.substring(0, 50);
            }
            session.setSentimentLabel(label);

            Map<String, Object> summaryAspect = new LinkedHashMap<>();
            summaryAspect.put("type", "satisfaction_summary");
            summaryAspect.put("sindex", result.sindex());
            summaryAspect.put("level", result.level());
            summaryAspect.put("model", result.model());
            summaryAspect.put("fallback_used", result.fallbackUsed());
            if (result.stars() != null) {
                summaryAspect.put("stars", result.stars());
            }
            if (result.etext() != null) {
                summaryAspect.put("etext", result.etext());
            }
            if (request.getComment() != null && !request.getComment().isBlank()) {
                summaryAspect.put("comment", request.getComment().trim());
            }
            session.setDetectedAspects(List.of(summaryAspect));

            StudySession saved = studySessionRepository.save(session);
            return new SessionFeedbackResponse(
                    sessionId,
                    result.sindex(),
                    result.level(),
                    result.eface(),
                    result.etext(),
                    result.stars(),
                    result.sentimentLabel(),
                    result.model(),
                    result.fallbackUsed(),
                    StudySessionResponse.from(saved)
            );
        });
    }

    private void assertOwnerOrAdmin(StudySession session, String email) {
        if (email != null && session.getUser() != null && email.equalsIgnoreCase(session.getUser().getEmail())) {
            return;
        }
        boolean isAdmin = email != null && userRepository.findByEmailAndActiveTrue(email.trim().toLowerCase(Locale.ROOT))
                .map(u -> u.getRole() == Role.ADMIN)
                .orElse(false);
        if (!isAdmin) {
            throw new ForbiddenException("You do not have permission to modify this study session");
        }
    }

    private <T> T inTransaction(Supplier<T> action) {
        if (transactionTemplate != null) {
            return transactionTemplate.execute(status -> action.get());
        }
        return action.get();
    }

    private static BigDecimal clampUnit(BigDecimal value) {
        if (value == null) {
            return null;
        }
        if (value.compareTo(BigDecimal.ZERO) < 0) {
            return BigDecimal.ZERO.setScale(4, RoundingMode.HALF_UP);
        }
        if (value.compareTo(BigDecimal.ONE) > 0) {
            return BigDecimal.ONE.setScale(4, RoundingMode.HALF_UP);
        }
        return value.setScale(4, RoundingMode.HALF_UP);
    }
}
