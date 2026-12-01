package com.hust.ielts.service;

import com.hust.ielts.dto.response.SubmissionDetailResponse;
import com.hust.ielts.dto.response.SubmissionSummaryResponse;
import java.util.List;
import java.util.UUID;

public interface SubmissionService {

    List<SubmissionSummaryResponse> getExerciseHistory(UUID exerciseId, String email);

    List<SubmissionSummaryResponse> getMySubmissions(String email);

    SubmissionDetailResponse getSubmissionDetail(UUID submissionId, String email);
}
