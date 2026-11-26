package com.hust.ielts.dto.response;

import com.hust.ielts.entity.Section;
import com.hust.ielts.enums.SkillType;
import java.time.LocalDateTime;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SectionResponse {
    private UUID id;
    private UUID courseId;
    private SkillType skillType;
    private String title;
    private String description;
    private Integer ordering;
    private LocalDateTime createdAt;
    private String createdBy;
    private LocalDateTime updatedAt;
    private String updatedBy;

    public static SectionResponse from(Section section) {
        return new SectionResponse(
                section.getId(),
                section.getCourse().getId(),
                section.getSkillType(),
                section.getTitle(),
                section.getDescription(),
                section.getOrdering(),
                section.getCreatedAt(),
                section.getCreatedBy(),
                section.getUpdatedAt(),
                section.getUpdatedBy()
        );
    }
}
