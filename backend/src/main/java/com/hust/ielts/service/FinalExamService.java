package com.hust.ielts.service;

import com.hust.ielts.dto.response.FinalExamSessionResponse;
import com.hust.ielts.dto.response.FinalExamStatusResponse;
import com.hust.ielts.entity.Exercise;
import com.hust.ielts.entity.FinalExamSession;
import com.hust.ielts.entity.UserSubmission;
import java.math.BigDecimal;
import java.util.UUID;

public interface FinalExamService {

    FinalExamStatusResponse getStatus(UUID courseId, String email);

    FinalExamSessionResponse start(UUID courseId, String email);

    FinalExamSession requireActiveSession(UUID userId, Exercise finalExam);

    boolean completeSessionAndUpdateEnrollment(
            FinalExamSession session,
            UserSubmission submission,
            BigDecimal comparableScore,
            BigDecimal bandScore);
}
