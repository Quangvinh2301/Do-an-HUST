package com.hust.ielts.dto.request;

import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class StartSessionRequest {

    private UUID userId;

    private UUID lessonId;

    private UUID submissionId;
}
