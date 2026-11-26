package com.hust.ielts.exception;

import lombok.Getter;

@Getter
public class SpeakingAsrException extends RuntimeException {
    private final String code;

    public SpeakingAsrException(String code, String message) {
        super(message);
        this.code = code;
    }

    public SpeakingAsrException(String code, String message, Throwable cause) {
        super(message, cause);
        this.code = code;
    }
}
