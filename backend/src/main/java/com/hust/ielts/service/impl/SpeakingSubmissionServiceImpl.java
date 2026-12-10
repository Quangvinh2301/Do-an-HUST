package com.hust.ielts.service.impl;

import com.hust.ielts.dto.response.SpeakingSubmissionResultResponse;
import com.hust.ielts.enums.GradingMethod;
import com.hust.ielts.enums.SkillType;
import com.hust.ielts.enums.SubmissionStatus;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.service.SpeakingSubmissionService;
import com.hust.ielts.service.impl.AiSubmissionSupport.FinalizedAiAttempt;
import com.hust.ielts.service.impl.AiSubmissionSupport.PendingAiAttempt;
import com.hust.ielts.service.speaking.SpeakingAssessment;
import com.hust.ielts.service.speaking.SpeakingGradingService;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class SpeakingSubmissionServiceImpl implements SpeakingSubmissionService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("wav", "mp3", "m4a", "webm", "ogg", "aac", "flac");

    private final AiSubmissionSupport aiSubmissionSupport;
    private final SpeakingGradingService speakingGradingService;

    @Value("${app.speaking.audio-dir:${java.io.tmpdir}/ielts-speaking}")
    private String audioDir;

    @Value("${app.speaking.max-file-size-bytes:31457280}")
    private long maxFileSizeBytes;

    @Override
    public SpeakingSubmissionResultResponse submit(
            UUID exerciseId, String email, MultipartFile audio, Integer timeSpentSeconds) {
        validateAudioFile(audio);

        PendingAiAttempt pending = aiSubmissionSupport.startAttempt(exerciseId, email, SkillType.SPEAKING);
        Path savedAudioPath = storeAudioFile(pending.submissionId(), audio);

        SpeakingAssessment assessment;
        try {
            assessment = speakingGradingService.assess(
                    savedAudioPath, audio.getOriginalFilename(), pending.promptText());
        } catch (RuntimeException ex) {
            aiSubmissionSupport.markFailed(pending.submissionId(), ex.getMessage());
            throw ex;
        }

        Map<String, Object> meta = new LinkedHashMap<>(assessment.grading().getFeedbackMap());
        meta.put("asr", assessment.asr().rawMeta());
        if (assessment.asr().durationSec() != null) {
            meta.put("duration_sec", assessment.asr().durationSec());
        }
        if (assessment.asr().wordsPerMinute() != null) {
            meta.put("words_per_minute", assessment.asr().wordsPerMinute());
        }

        FinalizedAiAttempt finalized = aiSubmissionSupport.completeAttempt(
                pending,
                assessment.grading().getOverallBand(),
                assessment.grading().getSummary(),
                assessment.asr().transcript(),
                savedAudioPath.toUri().toString(),
                meta
        );

        return new SpeakingSubmissionResultResponse(
                finalized.submissionId(),
                exerciseId,
                pending.attemptNumber(),
                assessment.grading().getOverallBand(),
                finalized.passed(),
                assessment.asr().transcript(),
                assessment.asr().durationSec(),
                assessment.grading().getSummary(),
                assessment.grading().getImprovements(),
                assessment.grading().getCriteria(),
                GradingMethod.AI,
                SubmissionStatus.GRADED,
                finalized.gradedAt()
        );
    }

    private void validateAudioFile(MultipartFile audio) {
        if (audio == null || audio.isEmpty()) {
            throw new BadRequestException("AUDIO_REQUIRED", "Speaking audio file is required");
        }
        if (audio.getSize() > maxFileSizeBytes) {
            throw new BadRequestException("AUDIO_TOO_LARGE", "Audio file exceeds maximum size limit");
        }
        String contentType = audio.getContentType();
        String filename = audio.getOriginalFilename() != null ? audio.getOriginalFilename() : "";
        String ext = filename.contains(".")
                ? filename.substring(filename.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT)
                : "";
        boolean validContentType = contentType != null && contentType.toLowerCase(Locale.ROOT).startsWith("audio/");
        boolean validExt = ALLOWED_EXTENSIONS.contains(ext);
        if (!validContentType && !validExt) {
            throw new BadRequestException("UNSUPPORTED_AUDIO_FORMAT",
                    "Unsupported audio format; allowed: " + ALLOWED_EXTENSIONS);
        }
    }

    private Path storeAudioFile(UUID submissionId, MultipartFile audio) {
        String original = audio.getOriginalFilename() != null ? audio.getOriginalFilename() : "recording.wav";
        String ext = original.contains(".")
                ? original.substring(original.lastIndexOf('.')).replaceAll("[^a-zA-Z0-9.]", "")
                : ".wav";
        try {
            Path dir = Paths.get(audioDir).toAbsolutePath().normalize();
            Files.createDirectories(dir);
            Path target = dir.resolve(submissionId + ext);
            try (InputStream in = audio.getInputStream()) {
                Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
            }
            return target;
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to persist speaking audio file", ex);
        }
    }
}
