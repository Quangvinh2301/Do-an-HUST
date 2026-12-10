package com.hust.ielts.service;

import com.hust.ielts.dto.request.ObjectiveSubmissionRequest;
import com.hust.ielts.dto.response.ObjectiveSubmissionResultResponse;
import java.util.UUID;

public interface ObjectiveSubmissionService {

    ObjectiveSubmissionResultResponse submit(UUID exerciseId, String email, ObjectiveSubmissionRequest request);
}
