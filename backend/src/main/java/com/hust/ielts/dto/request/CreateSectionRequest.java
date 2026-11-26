package com.hust.ielts.dto.request;

import com.hust.ielts.enums.SkillType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class CreateSectionRequest {

    @NotBlank(message = "title must not be blank")
    @Size(max = 255, message = "title must be at most 255 characters")
    private String title;

    private SkillType skillType;

    @Size(max = 5000, message = "description must be at most 5000 characters")
    private String description;

    @NotNull(message = "ordering must not be null")
    @Min(value = 0, message = "ordering must be at least 0")
    private Integer ordering = 0;
}
