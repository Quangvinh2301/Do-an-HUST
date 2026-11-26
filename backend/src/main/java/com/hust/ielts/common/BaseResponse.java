package com.hust.ielts.common;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class BaseResponse<T> {
    private boolean success;
    private String message;
    private T data;
    private Metadata metadata;

    public static <T> BaseResponse<T> ok(T data) {
        return new BaseResponse<>(true, "Success", data, null);
    }

    public static <T> BaseResponse<T> ok(T data, String message) {
        return new BaseResponse<>(true, message, data, null);
    }

    public static <T> BaseResponse<T> ok(T data, Metadata metadata) {
        return new BaseResponse<>(true, "Success", data, metadata);
    }

    public static <T> BaseResponse<T> error(String message) {
        return new BaseResponse<>(false, message, null, null);
    }

    public static <T> BaseResponse<T> error(String message, T data) {
        return new BaseResponse<>(false, message, data, null);
    }
}
