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

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("wav", "mp3", "m4a", "mp4", "webm", "ogg", "aac", "flac");

    private final AiSubmissionSupport aiSubmissionSupport;
    private final SpeakingGradingService speakingGradingService;

    @Value("${app.speaking.audio-dir:${java.io.tmpdir}/ielts-speaking}")
    private String audioDir;

    @Value("${app.speaking.max-file-size-bytes:31457280}")
    private long maxFileSizeBytes;

    @Override
    public SpeakingSubmissionResultResponse submit(
            UUID exerciseId, String email, MultipartFile audio, Integer timeSpentSeconds) {
        return submit(exerciseId, email, audio, timeSpentSeconds, null);
    }

    @Override
    public SpeakingSubmissionResultResponse submit(
            UUID exerciseId, String email, MultipartFile audio, Integer timeSpentSeconds, String transcript) {
        boolean hasAudio = audio != null && !audio.isEmpty();
        boolean hasTranscript = transcript != null && !transcript.isBlank();
        if (!hasAudio && !hasTranscript) {
            throw new BadRequestException("AUDIO_REQUIRED", "Vui lòng ghi âm giọng nói hoặc nhập transcript Speaking trước khi nộp bài.");
        }
        String safeExt = hasAudio ? validateAudioFile(audio) : null;

        PendingAiAttempt pending = aiSubmissionSupport.startAttempt(exerciseId, email, SkillType.SPEAKING);

        Path savedAudioPath = null;
        SpeakingAssessment assessment;
        try {
            if (hasAudio) {
                savedAudioPath = storeAudioFile(pending.submissionId(), audio, safeExt);
            }
            assessment = speakingGradingService.assess(
                    savedAudioPath,
                    hasAudio ? audio.getOriginalFilename() : "transcript.txt",
                    pending.promptText(),
                    transcript,
                    timeSpentSeconds);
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
        if (timeSpentSeconds != null && timeSpentSeconds >= 0) {
            meta.put("time_spent_seconds", timeSpentSeconds);
        }
        if (savedAudioPath != null) {
            meta.put("audio_filename", savedAudioPath.getFileName().toString());
        }

        // Store only the relative API stream path when audio was uploaded (never raw server file:/// paths).
        String safeStreamPath = savedAudioPath != null
                ? "/api/v1/submissions/" + pending.submissionId() + "/audio"
                : null;
        FinalizedAiAttempt finalized;
        try {
            finalized = aiSubmissionSupport.completeAttempt(
                    pending,
                    assessment.grading().getOverallBand(),
                    assessment.grading().getSummary(),
                    assessment.asr().transcript(),
                    safeStreamPath,
                    meta
            );
        } catch (RuntimeException ex) {
            aiSubmissionSupport.markFailed(pending.submissionId(), ex.getMessage());
            throw ex;
        }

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

    private String validateAudioFile(MultipartFile audio) {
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
        String lowerCt = contentType != null ? contentType.toLowerCase(Locale.ROOT) : "";
        if (ext.isEmpty()) {
            if (lowerCt.contains("webm")) ext = "webm";
            else if (lowerCt.contains("mp4") || lowerCt.contains("m4a")) ext = "mp4";
            else if (lowerCt.contains("ogg")) ext = "ogg";
            else if (lowerCt.contains("wav")) ext = "wav";
            else if (lowerCt.contains("mpeg") || lowerCt.contains("mp3")) ext = "mp3";
            else ext = "webm";
        }
        boolean validExt = ALLOWED_EXTENSIONS.contains(ext);
        boolean validContentType = lowerCt.isEmpty()
                || lowerCt.startsWith("audio/")
                || lowerCt.startsWith("video/webm")
                || lowerCt.startsWith("video/mp4")
                || lowerCt.equals("application/octet-stream");
        if (!validExt || !validContentType) {
            throw new BadRequestException("UNSUPPORTED_AUDIO_FORMAT",
                    "Unsupported audio format; allowed: " + ALLOWED_EXTENSIONS);
        }
        return ext;
    }

    private Path storeAudioFile(UUID submissionId, MultipartFile audio, String safeExt) {
        try {
            Path dir = Paths.get(audioDir).toAbsolutePath().normalize();
            Files.createDirectories(dir);
            Path target = dir.resolve(submissionId + "." + safeExt).normalize();
            if (!target.startsWith(dir)) {
                throw new BadRequestException("INVALID_AUDIO_PATH", "Invalid audio storage path");
            }
            try (InputStream in = audio.getInputStream()) {
                Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
            }
            return target;
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to persist speaking audio file", ex);
        }
    }
}
