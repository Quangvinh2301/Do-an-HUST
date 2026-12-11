package com.hust.ielts.dto.response;

import com.hust.ielts.entity.UserNotificationPreference;

public record NotificationPreferenceResponse(
        boolean emailEnabled,
        boolean emailOnGraded,
        boolean emailOnAnnouncement,
        boolean emailOnDeadline,
        boolean emailOnEnrollment,
        boolean mailServiceEnabled
) {

    public static NotificationPreferenceResponse from(
            UserNotificationPreference pref,
            boolean mailServiceEnabled) {
        return new NotificationPreferenceResponse(
                Boolean.TRUE.equals(pref.getEmailEnabled()),
                Boolean.TRUE.equals(pref.getEmailOnGraded()),
                Boolean.TRUE.equals(pref.getEmailOnAnnouncement()),
                Boolean.TRUE.equals(pref.getEmailOnDeadline()),
                Boolean.TRUE.equals(pref.getEmailOnEnrollment()),
                mailServiceEnabled
        );
    }
}
