package com.hust.ielts.service.impl;

import com.hust.ielts.dto.request.WritingSubmissionRequest;
import com.hust.ielts.dto.response.WritingSubmissionResultResponse;
import com.hust.ielts.enums.GradingMethod;
import com.hust.ielts.enums.SkillType;
import com.hust.ielts.enums.SubmissionStatus;
import com.hust.ielts.service.WritingSubmissionService;
import com.hust.ielts.service.grading.WritingEssayGrader;
import com.hust.ielts.service.grading.WritingGradingResult;
import com.hust.ielts.service.impl.AiSubmissionSupport.FinalizedAiAttempt;
import com.hust.ielts.service.impl.AiSubmissionSupport.PendingAiAttempt;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class WritingSubmissionServiceImpl implements WritingSubmissionService {

    private final AiSubmissionSupport aiSubmissionSupport;
    private final WritingEssayGrader writingEssayGrader;

    @Override
    public WritingSubmissionResultResponse submit(UUID exerciseId, String email, WritingSubmissionRequest request) {
        PendingAiAttempt pending = aiSubmissionSupport.startAttempt(exerciseId, email, SkillType.WRITING);

        WritingGradingResult result;
        try {
            result = writingEssayGrader.grade(pending.promptText(), request.getEssay());
        } catch (RuntimeException ex) {
            aiSubmissionSupport.markFailed(pending.submissionId(), ex.getMessage());
            throw ex;
        }

        FinalizedAiAttempt finalized;
        try {
            finalized = aiSubmissionSupport.completeAttempt(
                    pending,
                    result.getOverallBand(),
                    result.getSummary(),
                    request.getEssay(),
                    null,
                    result.getFeedbackMap()
            );
        } catch (RuntimeException ex) {
            aiSubmissionSupport.markFailed(pending.submissionId(), ex.getMessage());
            throw ex;
        }

        return new WritingSubmissionResultResponse(
                finalized.submissionId(),
                exerciseId,
                pending.attemptNumber(),
                result.getOverallBand(),
                finalized.passed(),
                result.getSummary(),
                result.getImprovements(),
                result.getCriteria(),
                result.getWordCount(),
                GradingMethod.AI,
                SubmissionStatus.GRADED,
                finalized.gradedAt()
        );
    }
}
