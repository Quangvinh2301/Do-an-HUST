package com.hust.ielts.dto.response;

import java.util.List;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CheckQuizAnswerResponse {
    private UUID questionId;
    private boolean correct;
    private String explanation;
    private List<String> correctOptionTexts;
}
