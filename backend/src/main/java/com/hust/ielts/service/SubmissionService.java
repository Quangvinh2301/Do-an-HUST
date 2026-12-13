package com.hust.ielts.service;

import com.hust.ielts.dto.request.AppealSubmissionRequest;
import com.hust.ielts.dto.request.TeacherReviewSubmissionRequest;
import com.hust.ielts.dto.response.MyLearningAnalyticsResponse;
import com.hust.ielts.dto.response.SubmissionDetailResponse;
import com.hust.ielts.dto.response.SubmissionSummaryResponse;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;

public interface SubmissionService {

    List<SubmissionSummaryResponse> getExerciseHistory(UUID exerciseId, String email);

    List<SubmissionSummaryResponse> getMySubmissions(String email);

    SubmissionDetailResponse getSubmissionDetail(UUID submissionId, String email);

    AudioAsset loadSpeakingAudio(UUID submissionId, String email);

    SubmissionDetailResponse appealSubmission(UUID submissionId, String email, AppealSubmissionRequest request);

    SubmissionDetailResponse reviewSubmission(UUID submissionId, String actorEmail, TeacherReviewSubmissionRequest request);

    MyLearningAnalyticsResponse getMyLearningAnalytics(String email);

    record AudioAsset(Path path, String contentType, String filename) {
    }
}
