package com.hust.ielts.service.llm;

public interface LlmClient {

    default String chat(String prompt) {
        return chat(null, prompt);
    }

    String chat(String systemInstruction, String userPrompt);

    String getModelName();
}
