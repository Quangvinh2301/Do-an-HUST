package com.hust.ielts.dto.request;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class StartSessionRequest {

    @NotNull(message = "userId must not be null")
    private UUID userId;

    private UUID lessonId;

    private UUID submissionId;
}
