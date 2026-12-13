package com.hust.ielts.service.impl;

import com.hust.ielts.dto.request.CreateSectionRequest;
import com.hust.ielts.dto.response.SectionResponse;
import com.hust.ielts.entity.Course;
import com.hust.ielts.entity.Section;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.CourseRepository;
import com.hust.ielts.repository.SectionRepository;
import com.hust.ielts.service.CourseAccessService;
import com.hust.ielts.service.SectionService;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class SectionServiceImpl implements SectionService {

    private final SectionRepository sectionRepository;
    private final CourseRepository courseRepository;
    private final CourseAccessService courseAccessService;

    @Override
    public SectionResponse create(UUID courseId, CreateSectionRequest request) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));
        return saveSection(course, request);
    }

    @Override
    public SectionResponse create(UUID courseId, CreateSectionRequest request, String actorEmail) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));
        courseAccessService.requireCourseManager(course, actorEmail);
        return saveSection(course, request);
    }

    private SectionResponse saveSection(Course course, CreateSectionRequest request) {
        Section section = new Section();
        section.setCourse(course);
        section.setTitle(request.getTitle());
        section.setSkillType(request.getSkillType());
        section.setDescription(request.getDescription());
        section.setOrdering(request.getOrdering() != null ? request.getOrdering() : 0);

        return SectionResponse.from(sectionRepository.save(section));
    }
}
