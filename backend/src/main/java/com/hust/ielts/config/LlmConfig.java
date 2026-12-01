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
}
