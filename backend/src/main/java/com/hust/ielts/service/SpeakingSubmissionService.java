package com.hust.ielts.service;

import com.hust.ielts.dto.response.SpeakingSubmissionResultResponse;
import java.util.UUID;
import org.springframework.web.multipart.MultipartFile;

public interface SpeakingSubmissionService {

    SpeakingSubmissionResultResponse submit(UUID exerciseId, String email, MultipartFile audio, Integer timeSpentSeconds);

    default SpeakingSubmissionResultResponse submit(
            UUID exerciseId, String email, MultipartFile audio, Integer timeSpentSeconds, String transcript) {
        return submit(exerciseId, email, audio, timeSpentSeconds);
    }
}
