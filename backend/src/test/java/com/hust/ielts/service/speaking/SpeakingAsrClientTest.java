package com.hust.ielts.service.speaking;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.hust.ielts.config.SpeakingAsrConfig;
import com.hust.ielts.exception.SpeakingAsrException;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class SpeakingAsrClientTest {

    private final JsonMapper jsonMapper = JsonMapper.builder().build();

    @Test
    void parsesNestedFeaturesFromFastApiAsrResponse() {
        SpeakingAsrClient client = new SpeakingAsrClient(new SpeakingAsrConfig(), jsonMapper);
        String json = """
                {
                  "schema_version": "1.0",
                  "asr_model": "whisper-small",
                  "language": "en",
                  "transcript": "Um, I want to talk about a city I visited last year.",
                  "features": {
                    "duration_sec": 38.4,
                    "word_count": 79,
                    "speech_rate_wpm": 123.4,
                    "pause_count": 3,
                    "total_pause_sec": 4.2,
                    "longest_pause_sec": 1.6
                  },
                  "pronunciation": null
                }
                """;

        SpeakingAsrResult result = client.parseResponse(json);

        assertEquals("Um, I want to talk about a city I visited last year.", result.transcript());
        assertEquals(38.4, result.durationSec());
        assertEquals(79, result.wordCount());
        assertEquals(123.4, result.wordsPerMinute());
        assertEquals(3, result.pauseCount());
        assertEquals(4.2, result.totalPauseSec());
        assertEquals(1.6, result.longestPauseSec());
        assertEquals("whisper-small", result.rawMeta().get("asr_model"));
    }

    @Test
    void fakeModeReturnsPopulatedTranscriptAndSpeechFeatures() {
        SpeakingAsrConfig config = new SpeakingAsrConfig();
        config.setFake(true);
        SpeakingAsrClient client = new SpeakingAsrClient(config, jsonMapper);

        SpeakingAsrResult result = client.transcribe(Path.of("sample.wav"), "sample.wav");

        assertTrue(result.transcript().length() > 30);
        assertEquals(18.5, result.durationSec());
        assertEquals(115.0, result.wordsPerMinute());
        assertEquals(1, result.pauseCount());
    }

    @Test
    void throwsAsrBadResponseWhenTranscriptMissing() {
        SpeakingAsrClient client = new SpeakingAsrClient(new SpeakingAsrConfig(), jsonMapper);
        assertThrows(SpeakingAsrException.class, () -> client.parseResponse("{\"transcript\":\"   \"}"));
    }
}
