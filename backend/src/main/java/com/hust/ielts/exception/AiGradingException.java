package com.hust.ielts.exception;

import lombok.Getter;

@Getter
public class AiGradingException extends RuntimeException {
    private final String code;

    public AiGradingException(String code, String message) {
        super(message);
        this.code = code;
    }

    public AiGradingException(String code, String message, Throwable cause) {
        super(message, cause);
        this.code = code;
    }
}
