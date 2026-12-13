package com.hust.ielts.dto;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.hust.ielts.dto.request.AiAnalyticsPayload;
import com.hust.ielts.dto.request.CreateCourseRequest;
import com.hust.ielts.dto.request.CreateLessonRequest;
import com.hust.ielts.dto.request.CreateSectionRequest;
import com.hust.ielts.dto.request.StartSessionRequest;
import com.hust.ielts.enums.DifficultyLevel;
import com.hust.ielts.enums.LessonType;
import com.hust.ielts.enums.SkillType;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

class DtoValidationTest {

    private static ValidatorFactory validatorFactory;
    private static Validator validator;

    @BeforeAll
    static void setUpValidator() {
        validatorFactory = Validation.buildDefaultValidatorFactory();
        validator = validatorFactory.getValidator();
    }

    @AfterAll
    static void tearDownValidator() {
        if (validatorFactory != null) {
            validatorFactory.close();
        }
    }

    @Test
    void createCourseRequestValidatesFields() {
        CreateCourseRequest valid = new CreateCourseRequest();
        valid.setTeacherId(UUID.randomUUID());
        valid.setTitle("IELTS Writing Task 2");
        valid.setDescription("Academic essay course");
        valid.setDifficultyLevel(DifficultyLevel.INTERMEDIATE);
        valid.setEstimatedDuration(120);
        valid.setPassThreshold(new BigDecimal("65.50"));

        assertTrue(validator.validate(valid).isEmpty());

        CreateCourseRequest invalid = new CreateCourseRequest();
        invalid.setTeacherId(null);
        invalid.setTitle("   ");
        invalid.setDescription("a".repeat(5001));
        invalid.setEstimatedDuration(0);
        invalid.setPassThreshold(new BigDecimal("100.01"));

        Set<ConstraintViolation<CreateCourseRequest>> violations = validator.validate(invalid);
        assertTrue(hasProperty(violations, "teacherId"));
        assertTrue(hasProperty(violations, "title"));
        assertTrue(hasProperty(violations, "description"));
        assertTrue(hasProperty(violations, "estimatedDuration"));
        assertTrue(hasProperty(violations, "passThreshold"));
    }

    @Test
    void createSectionRequestValidatesFields() {
        CreateSectionRequest valid = new CreateSectionRequest();
        valid.setTitle("Listening Section 1");
        valid.setSkillType(SkillType.LISTENING);
        valid.setDescription("Introductory section");
        valid.setOrdering(0);

        assertTrue(validator.validate(valid).isEmpty());

        CreateSectionRequest invalid = new CreateSectionRequest();
        invalid.setTitle("a".repeat(256));
        invalid.setDescription("b".repeat(5001));
        invalid.setOrdering(-1);

        Set<ConstraintViolation<CreateSectionRequest>> violations = validator.validate(invalid);
        assertTrue(hasProperty(violations, "title"));
        assertTrue(hasProperty(violations, "description"));
        assertTrue(hasProperty(violations, "ordering"));
    }

    @Test
    void createLessonRequestValidatesFields() {
        CreateLessonRequest valid = new CreateLessonRequest();
        valid.setTitle("Lesson 1");
        valid.setLessonType(LessonType.VIDEO);
        valid.setVideoUrl("https://cdn.example.com/lesson1.mp4");
        valid.setVideoDuration(300);
        valid.setDocumentUrl("https://cdn.example.com/notes.pdf");
        valid.setOrdering(1);

        assertTrue(validator.validate(valid).isEmpty());

        CreateLessonRequest invalid = new CreateLessonRequest();
        invalid.setTitle("");
        invalid.setLessonType(null);
        invalid.setVideoUrl("not-a-valid-url");
        invalid.setVideoDuration(0);
        invalid.setDocumentUrl("invalid://url space");
        invalid.setOrdering(-2);

        Set<ConstraintViolation<CreateLessonRequest>> violations = validator.validate(invalid);
        assertTrue(hasProperty(violations, "title"));
        assertTrue(hasProperty(violations, "lessonType"));
        assertTrue(hasProperty(violations, "videoUrl"));
        assertTrue(hasProperty(violations, "videoDuration"));
        assertTrue(hasProperty(violations, "documentUrl"));
        assertTrue(hasProperty(violations, "ordering"));
    }

    @Test
    void startSessionRequestAllowsOptionalUserId() {
        StartSessionRequest withUser = new StartSessionRequest();
        withUser.setUserId(UUID.randomUUID());
        assertTrue(validator.validate(withUser).isEmpty());

        // userId is optional because StudySessionController derives the owner from the authenticated JWT principal
        StartSessionRequest withoutUser = new StartSessionRequest();
        assertTrue(validator.validate(withoutUser).isEmpty());
    }

    @Test
    void aiAnalyticsPayloadValidatesAllFieldsAndCrossFieldDuration() {
        AiAnalyticsPayload valid = new AiAnalyticsPayload();
        valid.setSessionId(UUID.randomUUID());
        valid.setUserId(UUID.randomUUID());
        valid.setEFaceScore(new BigDecimal("0.8732"));
        valid.setSentimentLabel("POSITIVE");
        valid.setSatisfactionIndex(new BigDecimal("0.9125"));
        valid.setDetectedAspects(List.of(Map.of("aspect", "Nội dung", "score", 0.93)));
        valid.setFocusScore(new BigDecimal("88.50"));
        valid.setDistractionCount(2);
        valid.setTotalDurationSec(600);
        valid.setFocusedDurationSec(500);

        assertTrue(validator.validate(valid).isEmpty());

        AiAnalyticsPayload invalid = new AiAnalyticsPayload();
        invalid.setSessionId(null);
        invalid.setEFaceScore(new BigDecimal("1.0001"));
        invalid.setSentimentLabel("   ");
        invalid.setSatisfactionIndex(new BigDecimal("-0.0001"));
        invalid.setDetectedAspects(List.of(Collections.emptyMap()));
        invalid.setFocusScore(new BigDecimal("101.00"));
        invalid.setDistractionCount(-1);
        invalid.setTotalDurationSec(100);
        invalid.setFocusedDurationSec(120);

        Set<ConstraintViolation<AiAnalyticsPayload>> violations = validator.validate(invalid);
        assertTrue(hasProperty(violations, "sessionId"));
        assertTrue(hasProperty(violations, "eFaceScore"));
        assertTrue(hasProperty(violations, "sentimentLabel"));
        assertTrue(hasProperty(violations, "satisfactionIndex"));
        assertTrue(hasProperty(violations, "detectedAspects"));
        assertTrue(hasProperty(violations, "focusScore"));
        assertTrue(hasProperty(violations, "distractionCount"));
        assertTrue(hasProperty(violations, "focusedDurationValid"));
    }

    private <T> boolean hasProperty(Set<ConstraintViolation<T>> violations, String prefix) {
        return violations.stream()
                .anyMatch(v -> {
                    String path = v.getPropertyPath().toString();
                    return path.equals(prefix) || path.startsWith(prefix + "[") || path.startsWith(prefix + ".");
                });
    }
}
