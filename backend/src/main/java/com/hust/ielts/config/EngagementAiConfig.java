package com.hust.ielts.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "app.engagement.ai")
@Getter
@Setter
public class EngagementAiConfig {

    private String url = "http://127.0.0.1:8001";
    private String apiKey = "";
    private Integer timeoutSeconds = 15;
}
