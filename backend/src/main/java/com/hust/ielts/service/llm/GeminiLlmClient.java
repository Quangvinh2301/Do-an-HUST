package com.hust.ielts.service.llm;

import com.hust.ielts.config.LlmConfig;
import com.hust.ielts.exception.AiGradingException;
import com.hust.ielts.exception.LlmTimeoutException;
import com.hust.ielts.exception.LlmUnavailableException;
import java.net.SocketTimeoutException;
import java.net.http.HttpTimeoutException;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;
import java.util.regex.Pattern;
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

/**
 * Multi-provider high-quota LLM client with automatic key rotation & failover.
 * Supports:
 *  - Groq (openai/gpt-oss-120b + qwen/qwen3.8-27b + openai/gpt-oss-20b + allam-2-7b free pool)
 *  - Cerebras (llama-3.3-70b, up to 14,400 req/day & 1M tokens/day free)
 *  - Google Gemini (comma-separated multi-key rotation + gemini-2.5-flash -> gemini-2.5-flash-lite -> gemini-2.0-flash fallback)
 *  - OpenRouter & any custom OpenAI-compatible endpoint
 */
@Slf4j
@Component
@ConditionalOnProperty(name = "app.llm.provider", havingValue = "gemini", matchIfMissing = true)
public class GeminiLlmClient implements LlmClient {

    private static final String GEMINI_API_URL_TEMPLATE =
            "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent";
    private static final String GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
    private static final String CEREBRAS_API_URL = "https://api.cerebras.ai/v1/chat/completions";
    private static final String OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
    private static final Pattern THINK_BLOCK_PATTERN = Pattern.compile("<think>[\\s\\S]*?</think>", Pattern.CASE_INSENSITIVE);

    private final LlmConfig config;
    private final JsonMapper jsonMapper;
    private final RestClient restClient;
    private final AtomicInteger rotationCursor = new AtomicInteger(0);
    private final AtomicReference<String> lastUsedModel = new AtomicReference<>();

    private record ProviderRoute(String name, String kind, String url, String apiKey, String model) {}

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
        List<ProviderRoute> routes = buildRoutes();
        if (routes.isEmpty()) {
            throw new LlmUnavailableException(
                    "Chưa cấu hình API Key chấm bài AI (GROQ_API_KEY, CEREBRAS_API_KEY hoặc GEMINI_API_KEY) trên máy chủ.");
        }

        RuntimeException lastError = null;
        for (ProviderRoute route : routes) {
            try {
                String text = "GEMINI".equals(route.kind())
                        ? callGemini(route.apiKey(), route.model(), systemInstruction, userPrompt)
                        : callOpenAiCompatible(route.name(), route.url(), route.apiKey(), route.model(), systemInstruction, userPrompt);
                lastUsedModel.set(route.name() + "/" + route.model());
                return text;
            } catch (RuntimeException ex) {
                lastError = ex;
                log.warn("LLM route {}/{} failed ({}), attempting next available route...",
                        route.name(), route.model(), ex.getMessage());
            }
        }

        if (lastError != null) {
            throw lastError;
        }
        throw new LlmUnavailableException("Không thể kết nối dịch vụ AI chấm bài lúc này. Vui lòng thử lại sau.");
    }

    @Override
    public String getModelName() {
        String used = lastUsedModel.get();
        if (hasText(used)) {
            return used;
        }
        if (hasText(config.getGroqApiKey())) {
            return "groq/" + defaultStr(config.getGroqModel(), "openai/gpt-oss-120b");
        }
        if (hasText(config.getCerebrasApiKey())) {
            return "cerebras/" + defaultStr(config.getCerebrasModel(), "llama-3.3-70b");
        }
        if (hasText(config.getApiKey())) {
            return defaultStr(config.getModel(), "gemini-2.5-flash");
        }
        if (hasText(config.getOpenrouterApiKey())) {
            return "openrouter/" + defaultStr(config.getOpenrouterModel(), "meta-llama/llama-3.3-70b-instruct:free");
        }
        return defaultStr(config.getModel(), "gemini-2.5-flash");
    }

    private List<ProviderRoute> buildRoutes() {
        List<ProviderRoute> routes = new ArrayList<>();
        int offset = Math.abs(rotationCursor.getAndIncrement());

        // 1. Groq primary model (e.g. openai/gpt-oss-120b)
        List<String> groqKeys = rotatedKeys(config.getGroqApiKey(), offset);
        String groqPrimary = defaultStr(config.getGroqModel(), "openai/gpt-oss-120b");
        for (String key : groqKeys) {
            routes.add(new ProviderRoute("groq", "OPENAI", GROQ_API_URL, key, groqPrimary));
        }

        // 2. Cerebras (ultra-fast 70B, up to 14,400 req/day & 1M tokens/day free)
        List<String> cerebrasKeys = rotatedKeys(config.getCerebrasApiKey(), offset);
        String cerebrasModel = defaultStr(config.getCerebrasModel(), "llama-3.3-70b");
        for (String key : cerebrasKeys) {
            routes.add(new ProviderRoute("cerebras", "OPENAI", CEREBRAS_API_URL, key, cerebrasModel));
        }

        // 3. Google Gemini multi-key + multi-model fallback (2.5-flash -> 2.5-flash-lite -> 2.0-flash)
        List<String> geminiKeys = rotatedKeys(config.getApiKey(), offset);
        if (!geminiKeys.isEmpty()) {
            Set<String> geminiModels = new LinkedHashSet<>();
            geminiModels.add(defaultStr(config.getModel(), "gemini-2.5-flash"));
            geminiModels.add("gemini-2.5-flash-lite");
            geminiModels.add("gemini-2.0-flash");
            for (String model : geminiModels) {
                for (String key : geminiKeys) {
                    routes.add(new ProviderRoute("gemini", "GEMINI", GEMINI_API_URL_TEMPLATE, key, model));
                }
            }
        }

        // 4. Groq multi-model fallback pool (qwen/qwen3.8-27b, openai/gpt-oss-20b, allam-2-7b, etc.)
        if (!groqKeys.isEmpty()) {
            Set<String> groqFallbacks = new LinkedHashSet<>();
            String rawFallbacks = defaultStr(config.getGroqFallbackModel(), "qwen/qwen3.8-27b,openai/gpt-oss-20b,allam-2-7b");
            for (String m : rawFallbacks.split("[,;\\n]+")) {
                String clean = m.trim();
                if (!clean.isEmpty() && !clean.equals(groqPrimary)) {
                    groqFallbacks.add(clean);
                }
            }
            for (String fbModel : groqFallbacks) {
                for (String key : groqKeys) {
                    routes.add(new ProviderRoute("groq", "OPENAI", GROQ_API_URL, key, fbModel));
                }
            }
        }

        // 5. OpenRouter free models
        List<String> openrouterKeys = rotatedKeys(config.getOpenrouterApiKey(), offset);
        String openrouterModel = defaultStr(config.getOpenrouterModel(), "meta-llama/llama-3.3-70b-instruct:free");
        for (String key : openrouterKeys) {
            routes.add(new ProviderRoute("openrouter", "OPENAI", OPENROUTER_API_URL, key, openrouterModel));
        }

        // 6. Custom OpenAI-compatible endpoint
        if (hasText(config.getCustomBaseUrl()) && hasText(config.getCustomApiKey()) && hasText(config.getCustomModel())) {
            routes.add(new ProviderRoute(
                    "custom",
                    "OPENAI",
                    config.getCustomBaseUrl().trim(),
                    config.getCustomApiKey().trim(),
                    config.getCustomModel().trim()));
        }

        return routes;
    }

    private String callGemini(String apiKey, String model, String systemInstruction, String userPrompt) {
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
        if (hasText(systemInstruction)) {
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
                    .header("x-goog-api-key", apiKey)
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
            log.warn("Gemini client error {} ({}): {}", ex.getStatusCode(), model, ex.getResponseBodyAsString());
            throw new LlmUnavailableException("Gemini API rejected the request: " + ex.getStatusCode(), ex);
        } catch (HttpServerErrorException ex) {
            log.warn("Gemini server error {} ({}): {}", ex.getStatusCode(), model, ex.getResponseBodyAsString());
            throw new LlmUnavailableException("Gemini API temporary error: " + ex.getStatusCode(), ex);
        }
    }

    private String callOpenAiCompatible(
            String providerName,
            String url,
            String apiKey,
            String model,
            String systemInstruction,
            String userPrompt) {
        try {
            return invokeOpenAi(providerName, url, apiKey, model, systemInstruction, userPrompt, true);
        } catch (ResourceAccessException ex) {
            if (isTimeout(ex)) {
                throw new LlmTimeoutException(providerName + " request timed out", ex);
            }
            throw new LlmUnavailableException("Unable to reach " + providerName + " API", ex);
        } catch (HttpClientErrorException ex) {
            if (ex.getStatusCode().value() == 400) {
                // Some reasoning/multilingual models reject strict response_format=json_object -> retry cleanly without it
                log.info("{}/{} rejected json_object mode (400), retrying in standard prompt-JSON mode", providerName, model);
                try {
                    return invokeOpenAi(providerName, url, apiKey, model, systemInstruction, userPrompt, false);
                } catch (HttpClientErrorException retryEx) {
                    log.warn("{} client error {} ({}): {}", providerName, retryEx.getStatusCode(), model, retryEx.getResponseBodyAsString());
                    throw new LlmUnavailableException(providerName + " API rejected the request: " + retryEx.getStatusCode(), retryEx);
                } catch (HttpServerErrorException retryEx) {
                    log.warn("{} server error {} ({}): {}", providerName, retryEx.getStatusCode(), model, retryEx.getResponseBodyAsString());
                    throw new LlmUnavailableException(providerName + " API temporary error: " + retryEx.getStatusCode(), retryEx);
                } catch (ResourceAccessException retryEx) {
                    if (isTimeout(retryEx)) {
                        throw new LlmTimeoutException(providerName + " request timed out", retryEx);
                    }
                    throw new LlmUnavailableException("Unable to reach " + providerName + " API", retryEx);
                }
            }
            log.warn("{} client error {} ({}): {}", providerName, ex.getStatusCode(), model, ex.getResponseBodyAsString());
            throw new LlmUnavailableException(providerName + " API rejected the request: " + ex.getStatusCode(), ex);
        } catch (HttpServerErrorException ex) {
            log.warn("{} server error {} ({}): {}", providerName, ex.getStatusCode(), model, ex.getResponseBodyAsString());
            throw new LlmUnavailableException(providerName + " API temporary error: " + ex.getStatusCode(), ex);
        }
    }

    private String invokeOpenAi(
            String providerName,
            String url,
            String apiKey,
            String model,
            String systemInstruction,
            String userPrompt,
            boolean forceJsonMode) {
        List<Map<String, String>> messages = new ArrayList<>();
        if (hasText(systemInstruction)) {
            messages.add(Map.of("role", "system", "content", systemInstruction));
        }
        messages.add(Map.of("role", "user", "content", userPrompt));

        int maxTokens = Math.min(config.getMaxTokens() != null ? config.getMaxTokens() : 3500, 3500);
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("model", model);
        payload.put("messages", messages);
        payload.put("temperature", config.getTemperature() != null ? config.getTemperature() : 0.3);
        payload.put("max_tokens", maxTokens);
        if (forceJsonMode) {
            payload.put("response_format", Map.of("type", "json_object"));
        }

        RestClient.RequestBodySpec req = restClient.post()
                .uri(url)
                .header("Authorization", "Bearer " + apiKey)
                .contentType(MediaType.APPLICATION_JSON);
        if ("openrouter".equals(providerName)) {
            req = req.header("HTTP-Referer", "https://www.ieltshustlive.app")
                    .header("X-Title", "IELTS HUST AI");
        }
        String responseBody = req.body(payload).retrieve().body(String.class);
        return extractTextFromOpenAiResponse(providerName, responseBody);
    }

    private String extractTextFromGeminiResponse(String responseBody) {
        if (!hasText(responseBody)) {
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

    private String extractTextFromOpenAiResponse(String providerName, String responseBody) {
        if (!hasText(responseBody)) {
            throw new AiGradingException("LLM_EMPTY_RESPONSE", "Empty response from " + providerName + " API");
        }
        try {
            JsonNode root = jsonMapper.readTree(responseBody);
            JsonNode contentNode = root.path("choices").path(0).path("message").path("content");
            if (contentNode.isMissingNode() || contentNode.asString("").isBlank()) {
                throw new AiGradingException("LLM_INVALID_RESPONSE", "Missing message content in " + providerName + " response");
            }
            return THINK_BLOCK_PATTERN.matcher(contentNode.asString()).replaceAll("").trim();
        } catch (JacksonException ex) {
            throw new AiGradingException("LLM_PARSE_ERROR", "Failed to parse " + providerName + " JSON response", ex);
        }
    }

    private static List<String> rotatedKeys(String rawKeys, int offset) {
        if (!hasText(rawKeys)) {
            return List.of();
        }
        List<String> keys = new ArrayList<>();
        for (String part : rawKeys.split("[,;\\n]+")) {
            String trimmed = part.trim();
            if (!trimmed.isEmpty()) {
                keys.add(trimmed);
            }
        }
        if (keys.size() <= 1) {
            return keys;
        }
        int shift = offset % keys.size();
        List<String> rotated = new ArrayList<>(keys.size());
        for (int i = 0; i < keys.size(); i++) {
            rotated.add(keys.get((i + shift) % keys.size()));
        }
        return rotated;
    }

    private static boolean hasText(String s) {
        return s != null && !s.trim().isEmpty();
    }

    private static String defaultStr(String s, String fallback) {
        return hasText(s) ? s.trim() : fallback;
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
