package com.hust.ielts.service;

import com.hust.ielts.dto.request.WritingSubmissionRequest;
import com.hust.ielts.dto.response.WritingSubmissionResultResponse;
import java.util.UUID;

public interface WritingSubmissionService {

    WritingSubmissionResultResponse submit(UUID exerciseId, String email, WritingSubmissionRequest request);
}
