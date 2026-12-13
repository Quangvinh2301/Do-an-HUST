package com.hust.ielts.service.speaking;

import com.hust.ielts.config.SpeakingAsrConfig;
import com.hust.ielts.exception.SpeakingAsrException;
import java.net.SocketTimeoutException;
import java.net.http.HttpTimeoutException;
import java.nio.file.Path;
import java.time.Duration;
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

    private final SpeakingAsrConfig config;
    private final JsonMapper jsonMapper;
    private final RestClient restClient;

    public SpeakingAsrClient(SpeakingAsrConfig config, JsonMapper jsonMapper, RestClient.Builder restClientBuilder) {
        this.config = config;
        this.jsonMapper = jsonMapper;

        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(10));
        int timeoutSec = config.getTimeoutSeconds() != null ? config.getTimeoutSeconds() : 180;
        requestFactory.setReadTimeout(Duration.ofSeconds(timeoutSec));

        this.restClient = restClientBuilder.requestFactory(requestFactory).build();
    }

    @Autowired
    public SpeakingAsrClient(SpeakingAsrConfig config, JsonMapper jsonMapper) {
        this(config, jsonMapper, RestClient.builder());
    }

    public SpeakingAsrResult transcribe(Path audioPath, String originalFilename) {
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
