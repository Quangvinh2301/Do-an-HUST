package com.hust.ielts.dto.response;

import java.util.List;

public record SendNotificationResultResponse(
        int recipientCount,
        int emailsQueued,
        int emailsSkipped,
        List<NotificationResponse> notifications
) {
}
