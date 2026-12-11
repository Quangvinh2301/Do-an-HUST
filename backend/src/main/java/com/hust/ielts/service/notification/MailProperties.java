package com.hust.ielts.service.notification;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "app.mail")
public class MailProperties {

    private boolean enabled = false;
    private String fromName = "IELTS HUST LMS";
    private String frontendUrl = "http://localhost:5173";
    private String devRedirectTo = "";
    private boolean deadlineReminderEnabled = true;
}
