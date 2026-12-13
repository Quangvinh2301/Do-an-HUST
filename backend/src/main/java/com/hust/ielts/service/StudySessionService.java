package com.hust.ielts.service;

import com.hust.ielts.dto.request.AiAnalyticsPayload;
import com.hust.ielts.dto.request.SessionEngagementRequest;
import com.hust.ielts.dto.request.SessionFeedbackRequest;
import com.hust.ielts.dto.request.StartSessionRequest;
import com.hust.ielts.dto.response.MyEngagementSummaryResponse;
import com.hust.ielts.dto.response.SessionFeedbackResponse;
import com.hust.ielts.dto.response.StudySessionResponse;
import java.util.UUID;

public interface StudySessionService {
    StudySessionResponse start(StartSessionRequest request);

    StudySessionResponse start(StartSessionRequest request, String email);

    StudySessionResponse get(UUID id);

    StudySessionResponse get(UUID id, String email);

    MyEngagementSummaryResponse getMySummary(String email);

    StudySessionResponse applyAiAnalytics(AiAnalyticsPayload payload);

    StudySessionResponse recordEngagement(UUID sessionId, String email, SessionEngagementRequest request);

    SessionFeedbackResponse submitFeedback(UUID sessionId, String email, SessionFeedbackRequest request);
}
