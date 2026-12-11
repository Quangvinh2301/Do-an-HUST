package com.hust.ielts.dto.request;

import com.hust.ielts.enums.NotificationTargetScope;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SendNotificationRequest {

    @NotNull(message = "targetScope is required")
    private NotificationTargetScope targetScope;

    private UUID courseId;

    private List<UUID> recipientIds;

    @NotBlank(message = "Title is required")
    @Size(max = 255, message = "Title must not exceed 255 characters")
    private String title;

    @NotBlank(message = "Message is required")
    @Size(max = 4000, message = "Message must not exceed 4000 characters")
    private String message;

    @Size(max = 500, message = "Action URL must not exceed 500 characters")
    private String actionUrl;

    private boolean sendEmail = true;
}
