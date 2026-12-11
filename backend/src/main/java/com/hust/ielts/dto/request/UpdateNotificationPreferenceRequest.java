package com.hust.ielts.dto.request;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateNotificationPreferenceRequest {

    private Boolean emailEnabled;
    private Boolean emailOnGraded;
    private Boolean emailOnAnnouncement;
    private Boolean emailOnDeadline;
    private Boolean emailOnEnrollment;
}
