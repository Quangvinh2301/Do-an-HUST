package com.hust.ielts.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "app.llm")
@Getter
@Setter
public class LlmConfig {

    private String provider = "gemini";
    private String apiKey;
    private String model = "gemini-2.5-flash";
    private Double temperature = 0.3;
    private Integer maxTokens = 8192;
    private Integer timeoutSeconds = 60;

    // High-quota free OpenAI-compatible providers (Groq multi-model pool, Cerebras, OpenRouter, custom)
    private String groqApiKey;
    private String groqModel = "openai/gpt-oss-120b";
    private String groqFallbackModel = "qwen/qwen3.8-27b,openai/gpt-oss-20b,allam-2-7b";

    private String cerebrasApiKey;
    private String cerebrasModel = "llama-3.3-70b";

    private String openrouterApiKey;
    private String openrouterModel = "meta-llama/llama-3.3-70b-instruct:free";

    private String customBaseUrl;
    private String customApiKey;
    private String customModel;
}
