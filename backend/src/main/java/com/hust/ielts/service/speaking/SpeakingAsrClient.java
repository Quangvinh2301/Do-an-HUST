package com.hust.ielts.service.speaking;

import com.hust.ielts.config.LlmConfig;
import com.hust.ielts.config.SpeakingAsrConfig;
import com.hust.ielts.exception.SpeakingAsrException;
import java.net.SocketTimeoutException;
import java.net.http.HttpTimeoutException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import tools.jackson.core.JacksonException;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@Slf4j
@Component
public class SpeakingAsrClient {

    private static final String GROQ_WHISPER_URL = "https://api.groq.com/openai/v1/audio/transcriptions";
    private static final List<String> GROQ_WHISPER_MODELS = List.of("whisper-large-v3-turbo", "whisper-large-v3");

    private final SpeakingAsrConfig config;
    private final LlmConfig llmConfig;
    private final JsonMapper jsonMapper;
    private final RestClient restClient;

    public SpeakingAsrClient(SpeakingAsrConfig config, JsonMapper jsonMapper, RestClient.Builder restClientBuilder) {
        this(config, null, jsonMapper, restClientBuilder);
    }

    public SpeakingAsrClient(SpeakingAsrConfig config, JsonMapper jsonMapper) {
        this(config, null, jsonMapper, RestClient.builder());
    }

    @Autowired
    public SpeakingAsrClient(SpeakingAsrConfig config, LlmConfig llmConfig, JsonMapper jsonMapper) {
        this(config, llmConfig, jsonMapper, RestClient.builder());
    }

    public SpeakingAsrClient(
            SpeakingAsrConfig config,
            LlmConfig llmConfig,
            JsonMapper jsonMapper,
            RestClient.Builder restClientBuilder) {
        this.config = config;
        this.llmConfig = llmConfig;
        this.jsonMapper = jsonMapper;

        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(10));
        int timeoutSec = config.getTimeoutSeconds() != null ? config.getTimeoutSeconds() : 180;
        requestFactory.setReadTimeout(Duration.ofSeconds(timeoutSec));

        this.restClient = restClientBuilder.requestFactory(requestFactory).build();
    }

    public SpeakingAsrResult transcribe(Path audioPath, String originalFilename) {
        return transcribe(audioPath, originalFilename, null, null);
    }

    public SpeakingAsrResult transcribe(
            Path audioPath,
            String originalFilename,
            String clientTranscript,
            Integer durationHintSec) {
        String cleanClientTranscript = clientTranscript != null ? clientTranscript.trim() : "";

        // 1. Try real Groq Cloud Whisper ASR when GROQ_API_KEY is configured and audio exists
        String groqKey = firstGroqKey();
        if (groqKey != null && audioPath != null && Files.exists(audioPath)) {
            SpeakingAsrResult groqResult = tryGroqWhisper(groqKey, audioPath, originalFilename);
            if (groqResult != null && countWords(groqResult.transcript()) >= 5) {
                return groqResult;
            }
            log.info("Groq Whisper returned short/empty transcript; checking client transcript / fallback...");
        }

        // 2. Use client-captured transcript (Web Speech API / typed transcript) when available
        if (countWords(cleanClientTranscript) >= 5) {
            return buildFromTranscript(cleanClientTranscript, durationHintSec, "client_transcript", originalFilename);
        }

        // 3. Fake/sample fallback for demo environments without local Whisper
        if (config.isFake()) {
            String fakeTranscript = "Well, in my hometown there are several quiet parks where local residents "
                    + "usually walk in the early morning and spend time relaxing with their families.";
            Map<String, Object> fakeMeta = Map.of(
                    "fake", true,
                    "filename", originalFilename != null ? originalFilename : "audio.wav",
                    "features", Map.of(
                            "duration_sec", 18.5,
                            "word_count", 27,
                            "speech_rate_wpm", 115.0,
                            "pause_count", 1,
                            "total_pause_sec", 0.8,
                            "longest_pause_sec", 0.8
                    )
            );
            return new SpeakingAsrResult(
                    fakeTranscript,
                    18.5,
                    27,
                    115.0,
                    1,
                    0.8,
                    0.8,
                    fakeMeta
            );
        }

        if (audioPath == null || !Files.exists(audioPath)) {
            throw new SpeakingAsrException("ASR_NO_AUDIO", "Vui lòng ghi âm giọng nói hoặc nhập transcript để chấm điểm Speaking.");
        }

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        String fieldName = config.getFileField() != null && !config.getFileField().isBlank()
                ? config.getFileField()
                : "audio";
        body.add(fieldName, new FileSystemResource(audioPath));

        try {
            RestClient.RequestBodySpec req = restClient.post()
                    .uri(config.getUrl())
                    .contentType(MediaType.MULTIPART_FORM_DATA);
            if (config.getApiKey() != null && !config.getApiKey().isBlank()) {
                req = req.header("X-API-Key", config.getApiKey().trim());
            }
            String responseBody = req
                    .body(body)
                    .retrieve()
                    .body(String.class);

            return parseResponse(responseBody);
        } catch (ResourceAccessException ex) {
            if (isTimeout(ex)) {
                throw new SpeakingAsrException("ASR_TIMEOUT", "Speech recognition service timed out", ex);
            }
            throw new SpeakingAsrException("ASR_UNAVAILABLE", "Unable to reach speech recognition service", ex);
        } catch (RestClientResponseException ex) {
            log.warn("ASR returned error status {}", ex.getStatusCode());
            throw new SpeakingAsrException("ASR_BAD_RESPONSE", "Speech recognition failed: " + ex.getStatusCode(), ex);
        }
    }

    private SpeakingAsrResult tryGroqWhisper(String apiKey, Path audioPath, String originalFilename) {
        for (String model : GROQ_WHISPER_MODELS) {
            try {
                MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
                body.add("file", new FileSystemResource(audioPath));
                body.add("model", model);
                body.add("response_format", "verbose_json");
                body.add("language", "en");

                String responseBody = restClient.post()
                        .uri(GROQ_WHISPER_URL)
                        .header("Authorization", "Bearer " + apiKey)
                        .contentType(MediaType.MULTIPART_FORM_DATA)
                        .body(body)
                        .retrieve()
                        .body(String.class);

                return parseGroqWhisperResponse(responseBody, model, originalFilename);
            } catch (Exception ex) {
                log.warn("Groq Whisper model {} failed: {}", model, ex.getMessage());
            }
        }
        return null;
    }

    private SpeakingAsrResult parseGroqWhisperResponse(String responseBody, String model, String originalFilename) {
        if (responseBody == null || responseBody.isBlank()) {
            return null;
        }
        try {
            JsonNode root = jsonMapper.readTree(responseBody);
            String transcript = root.path("text").asString("").trim();
            if (transcript.isBlank()) {
                return null;
            }
            int wordCount = countWords(transcript);
            Double durationSec = readDouble(root, "duration", null);
            int pauseCount = 0;
            double totalPauseSec = 0.0;
            double longestPauseSec = 0.0;

            JsonNode segments = root.get("segments");
            if (segments != null && segments.isArray()) {
                double prevEnd = -1.0;
                for (JsonNode seg : segments) {
                    Double startVal = readDouble(seg, "start", -1.0);
                    Double endVal = readDouble(seg, "end", -1.0);
                    double start = startVal != null ? startVal : -1.0;
                    double end = endVal != null ? endVal : -1.0;
                    if (prevEnd >= 0 && start > prevEnd) {
                        double gap = start - prevEnd;
                        if (gap >= 0.45) {
                            pauseCount++;
                            totalPauseSec += gap;
                            if (gap > longestPauseSec) {
                                longestPauseSec = gap;
                            }
                        }
                    }
                    if (end > prevEnd) {
                        prevEnd = end;
                    }
                }
                if (durationSec == null && prevEnd > 0) {
                    durationSec = prevEnd;
                }
            }

            Double wpm = (durationSec != null && durationSec > 1.0)
                    ? Math.round((wordCount * 60.0 / durationSec) * 10.0) / 10.0
                    : null;

            Map<String, Object> meta = new LinkedHashMap<>();
            meta.put("provider", "groq_whisper");
            meta.put("model", model);
            meta.put("filename", originalFilename != null ? originalFilename : audioPathNameFallback());
            meta.put("duration_sec", durationSec);
            meta.put("word_count", wordCount);
            meta.put("speech_rate_wpm", wpm);

            return new SpeakingAsrResult(
                    transcript,
                    durationSec,
                    wordCount,
                    wpm,
                    pauseCount,
                    Math.round(totalPauseSec * 100.0) / 100.0,
                    Math.round(longestPauseSec * 100.0) / 100.0,
                    meta
            );
        } catch (JacksonException ex) {
            log.warn("Failed to parse Groq Whisper JSON: {}", ex.getMessage());
            return null;
        }
    }

    private SpeakingAsrResult buildFromTranscript(
            String transcript, Integer durationHintSec, String source, String originalFilename) {
        int wordCount = countWords(transcript);
        double durationSec = (durationHintSec != null && durationHintSec > 0)
                ? durationHintSec.doubleValue()
                : Math.max(10.0, Math.round((wordCount / 2.1) * 10.0) / 10.0);
        double wpm = Math.round((wordCount * 60.0 / durationSec) * 10.0) / 10.0;
        Map<String, Object> meta = new LinkedHashMap<>();
        meta.put("provider", source);
        meta.put("filename", originalFilename != null ? originalFilename : "transcript");
        meta.put("duration_sec", durationSec);
        meta.put("word_count", wordCount);
        meta.put("speech_rate_wpm", wpm);
        return new SpeakingAsrResult(transcript, durationSec, wordCount, wpm, 0, 0.0, 0.0, meta);
    }

    private String firstGroqKey() {
        if (llmConfig == null || llmConfig.getGroqApiKey() == null || llmConfig.getGroqApiKey().isBlank()) {
            return null;
        }
        for (String part : llmConfig.getGroqApiKey().split("[,;\\n]+")) {
            String trimmed = part.trim();
            if (!trimmed.isEmpty()) {
                return trimmed;
            }
        }
        return null;
    }

    private static int countWords(String text) {
        if (text == null || text.isBlank()) {
            return 0;
        }
        return text.trim().split("\\s+").length;
    }

    private static String audioPathNameFallback() {
        return "speaking.webm";
    }

    SpeakingAsrResult parseResponse(String responseBody) {
        if (responseBody == null || responseBody.isBlank()) {
            throw new SpeakingAsrException("ASR_BAD_RESPONSE", "Speech recognition returned empty response");
        }
        try {
            JsonNode root = jsonMapper.readTree(responseBody);
            String transcript = root.path("transcript").asString("").trim();
            if (transcript.isBlank()) {
                transcript = root.path("text").asString("").trim();
            }
            if (transcript.isBlank()) {
                throw new SpeakingAsrException("ASR_BAD_RESPONSE", "Speech recognition response missing transcript");
            }

            JsonNode features = root.path("features");
            Double durationSec = readDouble(features, "duration_sec",
                    readDouble(root, "duration_sec", readDouble(root, "duration", null)));
            Integer wordCount = readInt(features, "word_count", null);
            Double wpm = readDouble(features, "speech_rate_wpm",
                    readDouble(root, "words_per_minute", null));
            Integer pauseCount = readInt(features, "pause_count", null);
            Double totalPauseSec = readDouble(features, "total_pause_sec", null);
            Double longestPauseSec = readDouble(features, "longest_pause_sec", null);

            Map<String, Object> meta = jsonMapper.convertValue(root, new TypeReference<>() {
            });
            return new SpeakingAsrResult(
                    transcript,
                    durationSec,
                    wordCount,
                    wpm,
                    pauseCount,
                    totalPauseSec,
                    longestPauseSec,
                    meta
            );
        } catch (JacksonException ex) {
            throw new SpeakingAsrException("ASR_BAD_RESPONSE", "Invalid JSON from speech recognition service", ex);
        }
    }

    private static Double readDouble(JsonNode node, String field, Double fallback) {
        if (node != null && node.hasNonNull(field) && node.get(field).isNumber()) {
            return node.get(field).doubleValue();
        }
        return fallback;
    }

    private static Integer readInt(JsonNode node, String field, Integer fallback) {
        if (node != null && node.hasNonNull(field) && node.get(field).isNumber()) {
            return node.get(field).intValue();
        }
        return fallback;
    }

    private static boolean isTimeout(Throwable ex) {
        Throwable cursor = ex;
        while (cursor != null) {
            if (cursor instanceof SocketTimeoutException || cursor instanceof HttpTimeoutException) {
                return true;
            }
            cursor = cursor.getCause();
        }
        return false;
    }
}
