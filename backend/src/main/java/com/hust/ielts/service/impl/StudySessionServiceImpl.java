package com.hust.ielts.service.impl;

import com.hust.ielts.dto.request.AiAnalyticsPayload;
import com.hust.ielts.dto.request.StartSessionRequest;
import com.hust.ielts.dto.response.StudySessionResponse;
import com.hust.ielts.entity.Lesson;
import com.hust.ielts.entity.StudySession;
import com.hust.ielts.entity.User;
import com.hust.ielts.entity.UserSubmission;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.LessonRepository;
import com.hust.ielts.repository.StudySessionRepository;
import com.hust.ielts.repository.UserRepository;
import com.hust.ielts.repository.UserSubmissionRepository;
import com.hust.ielts.service.StudySessionService;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class StudySessionServiceImpl implements StudySessionService {

    private final StudySessionRepository studySessionRepository;
    private final UserRepository userRepository;
    private final LessonRepository lessonRepository;
    private final UserSubmissionRepository userSubmissionRepository;

    @Override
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
}
