package com.hust.ielts.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "app.speaking.asr")
@Getter
@Setter
public class SpeakingAsrConfig {

    private String url = "http://127.0.0.1:8000/transcribe";
    private String apiKey = "";
    private Integer timeoutSeconds = 180;
    private String fileField = "audio";
    private boolean fake = false;
}
