package com.hust.ielts.service;

import com.hust.ielts.dto.request.CreateSectionRequest;
import com.hust.ielts.dto.response.SectionResponse;
import java.util.UUID;

public interface SectionService {
    SectionResponse create(UUID courseId, CreateSectionRequest request);

    SectionResponse create(UUID courseId, CreateSectionRequest request, String actorEmail);
}
