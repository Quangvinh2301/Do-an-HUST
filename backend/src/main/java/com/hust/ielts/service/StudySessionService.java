package com.hust.ielts.service;

import com.hust.ielts.dto.request.AiAnalyticsPayload;
import com.hust.ielts.dto.request.StartSessionRequest;
import com.hust.ielts.dto.response.StudySessionResponse;
import java.util.UUID;

public interface StudySessionService {
    StudySessionResponse start(StartSessionRequest request);

    StudySessionResponse get(UUID id);

    StudySessionResponse applyAiAnalytics(AiAnalyticsPayload payload);
}
