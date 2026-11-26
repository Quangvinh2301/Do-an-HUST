package com.hust.ielts.service.llm;

import com.hust.ielts.config.LlmConfig;
import com.hust.ielts.exception.AiGradingException;
import com.hust.ielts.exception.LlmTimeoutException;
import com.hust.ielts.exception.LlmUnavailableException;
import java.net.SocketTimeoutException;
import java.net.http.HttpTimeoutException;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@Slf4j
@Component
@ConditionalOnProperty(name = "app.llm.provider", havingValue = "gemini", matchIfMissing = true)
public class GeminiLlmClient implements LlmClient {

    private static final String GEMINI_API_URL_TEMPLATE =
            "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent";

    private final LlmConfig config;
    private final JsonMapper jsonMapper;
    private final RestClient restClient;

    public GeminiLlmClient(LlmConfig config, JsonMapper jsonMapper, RestClient.Builder restClientBuilder) {
        this.config = config;
        this.jsonMapper = jsonMapper;

        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(10));
        int timeoutSec = config.getTimeoutSeconds() != null ? config.getTimeoutSeconds() : 60;
        requestFactory.setReadTimeout(Duration.ofSeconds(timeoutSec));

        this.restClient = restClientBuilder.requestFactory(requestFactory).build();
    }

    @Autowired
    public GeminiLlmClient(LlmConfig config, JsonMapper jsonMapper) {
        this(config, jsonMapper, RestClient.builder());
    }

    @Override
    public String chat(String systemInstruction, String userPrompt) {
        if (config.getApiKey() == null || config.getApiKey().isBlank()) {
            throw new LlmUnavailableException("Gemini API key is not configured");
        }

        String model = getModelName();
        String url = String.format(GEMINI_API_URL_TEMPLATE, model);

        Map<String, Object> generationConfig = Map.of(
                "temperature", config.getTemperature() != null ? config.getTemperature() : 0.3,
                "maxOutputTokens", config.getMaxTokens() != null ? config.getMaxTokens() : 8192,
                "responseMimeType", "application/json"
        );

        Map<String, Object> payload;
        List<Map<String, Object>> contents = List.of(Map.of(
                "role", "user",
                "parts", List.of(Map.of("text", userPrompt))
        ));
        if (systemInstruction != null && !systemInstruction.isBlank()) {
            payload = Map.of(
                    "systemInstruction", Map.of("parts", List.of(Map.of("text", systemInstruction))),
                    "contents", contents,
                    "generationConfig", generationConfig
            );
        } else {
            payload = Map.of(
                    "contents", contents,
                    "generationConfig", generationConfig
            );
        }

        try {
            String responseBody = restClient.post()
                    .uri(url)
                    .header("x-goog-api-key", config.getApiKey())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .body(String.class);

            return extractTextFromGeminiResponse(responseBody);
        } catch (ResourceAccessException ex) {
            if (isTimeout(ex)) {
                throw new LlmTimeoutException("Gemini request timed out", ex);
            }
            throw new LlmUnavailableException("Unable to reach Gemini API", ex);
        } catch (HttpClientErrorException ex) {
            log.warn("Gemini client error {}: {}", ex.getStatusCode(), ex.getResponseBodyAsString());
            throw new LlmUnavailableException("Gemini API rejected the request: " + ex.getStatusCode(), ex);
        } catch (HttpServerErrorException ex) {
            log.warn("Gemini server error {}: {}", ex.getStatusCode(), ex.getResponseBodyAsString());
            throw new LlmUnavailableException("Gemini API temporary error: " + ex.getStatusCode(), ex);
        }
    }

    @Override
    public String getModelName() {
        return config.getModel() != null && !config.getModel().isBlank()
                ? config.getModel()
                : "gemini-2.5-flash";
    }

    private String extractTextFromGeminiResponse(String responseBody) {
        if (responseBody == null || responseBody.isBlank()) {
            throw new AiGradingException("LLM_EMPTY_RESPONSE", "Empty response from Gemini API");
        }
        try {
            JsonNode root = jsonMapper.readTree(responseBody);
            JsonNode textNode = root.path("candidates").path(0)
                    .path("content").path("parts").path(0).path("text");
            if (textNode.isMissingNode() || textNode.asString("").isBlank()) {
                throw new AiGradingException("LLM_INVALID_RESPONSE", "Missing candidate text in Gemini response");
            }
            return textNode.asString();
        } catch (JacksonException ex) {
            throw new AiGradingException("LLM_PARSE_ERROR", "Failed to parse Gemini JSON response", ex);
        }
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
