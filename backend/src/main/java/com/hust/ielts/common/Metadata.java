package com.hust.ielts.common;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.domain.Page;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Metadata {
    private int page;
    private int size;
    private long totalElements;
    private int totalPages;

    public static Metadata from(Page<?> page) {
        return new Metadata(page.getNumber(), page.getSize(), page.getTotalElements(), page.getTotalPages());
    }
}
