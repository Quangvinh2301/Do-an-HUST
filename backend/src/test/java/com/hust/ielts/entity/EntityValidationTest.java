package com.hust.ielts.entity;

import static org.junit.jupiter.api.Assertions.assertTrue;

import com.hust.ielts.enums.LessonType;
import com.hust.ielts.enums.Role;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import java.math.BigDecimal;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.util.Set;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

class EntityValidationTest {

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
    void userValidatesEmailUrlAndRequiredFields() {
        User valid = new User();
        valid.setEmail("teacher@ielts.local");
        valid.setPasswordHash("$2a$10$hash");
        valid.setFullName("Dev Teacher");
        valid.setAvatarUrl("https://cdn.example.com/avatar.png");
        valid.setRole(Role.TEACHER);
        assertTrue(validator.validate(valid).isEmpty());

        User invalid = new User();
        invalid.setEmail("not-an-email");
        invalid.setPasswordHash("");
        invalid.setFullName(" ");
        invalid.setAvatarUrl("bad-url");
        invalid.setRole(null);

        Set<ConstraintViolation<User>> violations = validator.validate(invalid);
        assertTrue(hasProperty(violations, "email"));
        assertTrue(hasProperty(violations, "passwordHash"));
        assertTrue(hasProperty(violations, "fullName"));
        assertTrue(hasProperty(violations, "avatarUrl"));
        assertTrue(hasProperty(violations, "role"));
    }

    @Test
    void courseAndEnrollmentValidateThresholdsAndProgress() {
        User teacher = new User();
        Course validCourse = new Course();
        validCourse.setTeacher(teacher);
        validCourse.setTitle("IELTS Reading");
        validCourse.setEstimatedDuration(90);
        validCourse.setPassThreshold(new BigDecimal("70.00"));
        assertTrue(validator.validate(validCourse).isEmpty());

        Course invalidCourse = new Course();
        invalidCourse.setEstimatedDuration(0);
        invalidCourse.setPassThreshold(new BigDecimal("105.00"));

        Set<ConstraintViolation<Course>> courseViolations = validator.validate(invalidCourse);
        assertTrue(hasProperty(courseViolations, "teacher"));
        assertTrue(hasProperty(courseViolations, "title"));
        assertTrue(hasProperty(courseViolations, "estimatedDuration"));
        assertTrue(hasProperty(courseViolations, "passThreshold"));

        Enrollment invalidEnrollment = new Enrollment();
        invalidEnrollment.setProgressPercentage(new BigDecimal("101.00"));
        invalidEnrollment.setFinalExamScore(new BigDecimal("-1.00"));

        Set<ConstraintViolation<Enrollment>> enrollmentViolations = validator.validate(invalidEnrollment);
        assertTrue(hasProperty(enrollmentViolations, "user"));
        assertTrue(hasProperty(enrollmentViolations, "course"));
        assertTrue(hasProperty(enrollmentViolations, "progressPercentage"));
        assertTrue(hasProperty(enrollmentViolations, "finalExamScore"));
    }

    @Test
    void lessonAndSubmissionValidateUrlsAndPositiveConstraints() {
        Section section = new Section();
        Lesson validLesson = new Lesson();
        validLesson.setSection(section);
        validLesson.setTitle("Lesson 1");
        validLesson.setLessonType(LessonType.MIXED);
        validLesson.setVideoUrl("https://cdn.example.com/v.mp4");
        validLesson.setVideoDuration(60);
        validLesson.setDocumentUrl("https://cdn.example.com/d.pdf");
        assertTrue(validator.validate(validLesson).isEmpty());

        Lesson invalidLesson = new Lesson();
        invalidLesson.setVideoUrl("invalid-url");
        invalidLesson.setVideoDuration(-5);
        invalidLesson.setDocumentUrl("invalid-doc-url");
        invalidLesson.setOrdering(-1);

        Set<ConstraintViolation<Lesson>> lessonViolations = validator.validate(invalidLesson);
        assertTrue(hasProperty(lessonViolations, "section"));
        assertTrue(hasProperty(lessonViolations, "title"));
        assertTrue(hasProperty(lessonViolations, "lessonType"));
        assertTrue(hasProperty(lessonViolations, "videoUrl"));
        assertTrue(hasProperty(lessonViolations, "videoDuration"));
        assertTrue(hasProperty(lessonViolations, "documentUrl"));
        assertTrue(hasProperty(lessonViolations, "ordering"));

        UserSubmission invalidSubmission = new UserSubmission();
        invalidSubmission.setAttemptNumber(0);
        invalidSubmission.setScore(new BigDecimal("-0.50"));

        Set<ConstraintViolation<UserSubmission>> submissionViolations = validator.validate(invalidSubmission);
        assertTrue(hasProperty(submissionViolations, "user"));
        assertTrue(hasProperty(submissionViolations, "exercise"));
        assertTrue(hasProperty(submissionViolations, "attemptNumber"));
        assertTrue(hasProperty(submissionViolations, "score"));
    }

    @Test
    void studySessionAndAttentionEventValidateAiAndConfidenceFields() {
        User user = new User();
        StudySession validSession = new StudySession();
        validSession.setUser(user);
        validSession.setFocusScore(new BigDecimal("92.50"));
        validSession.setEFaceScore(new BigDecimal("0.8500"));
        validSession.setSentimentLabel("POSITIVE");
        validSession.setSatisfactionIndex(new BigDecimal("0.9000"));
        assertTrue(validator.validate(validSession).isEmpty());

        StudySession invalidSession = new StudySession();
        invalidSession.setStartedAt(null);
        invalidSession.setTotalDurationSec(-1);
        invalidSession.setFocusedDurationSec(-2);
        invalidSession.setFocusScore(new BigDecimal("100.50"));
        invalidSession.setDistractionCount(-1);
        invalidSession.setEFaceScore(new BigDecimal("1.5000"));
        invalidSession.setSentimentLabel("   ");
        invalidSession.setSatisfactionIndex(new BigDecimal("-0.1000"));

        Set<ConstraintViolation<StudySession>> sessionViolations = validator.validate(invalidSession);
        assertTrue(hasProperty(sessionViolations, "user"));
        assertTrue(hasProperty(sessionViolations, "startedAt"));
        assertTrue(hasProperty(sessionViolations, "totalDurationSec"));
        assertTrue(hasProperty(sessionViolations, "focusedDurationSec"));
        assertTrue(hasProperty(sessionViolations, "focusScore"));
        assertTrue(hasProperty(sessionViolations, "distractionCount"));
        assertTrue(hasProperty(sessionViolations, "eFaceScore"));
        assertTrue(hasProperty(sessionViolations, "sentimentLabel"));
        assertTrue(hasProperty(sessionViolations, "satisfactionIndex"));

        AttentionEvent invalidEvent = new AttentionEvent();
        invalidEvent.setEventType("  ");
        invalidEvent.setOccurredAt(null);
        invalidEvent.setDurationSeconds(0);
        invalidEvent.setConfidence(new BigDecimal("1.0001"));
        invalidEvent.setSnapshotUrl("bad-snapshot-url");

        Set<ConstraintViolation<AttentionEvent>> eventViolations = validator.validate(invalidEvent);
        assertTrue(hasProperty(eventViolations, "session"));
        assertTrue(hasProperty(eventViolations, "eventType"));
        assertTrue(hasProperty(eventViolations, "occurredAt"));
        assertTrue(hasProperty(eventViolations, "durationSeconds"));
        assertTrue(hasProperty(eventViolations, "confidence"));
        assertTrue(hasProperty(eventViolations, "snapshotUrl"));

        AttentionEvent validEvent = new AttentionEvent();
        validEvent.setSession(validSession);
        validEvent.setEventType("LOOK_AWAY");
        validEvent.setOccurredAt(LocalDateTime.now());
        validEvent.setDurationSeconds(6);
        validEvent.setConfidence(new BigDecimal("0.9200"));
        validEvent.setSnapshotUrl("https://cdn.example.com/snap.jpg");
        assertTrue(validator.validate(validEvent).isEmpty());
    }

    @Test
    void questionAnswerAcceptsFileUriMediaUrl() {
        QuestionAnswer qa = new QuestionAnswer();
        qa.setSubmission(new UserSubmission());
        qa.setQuestion(new Question());
        qa.setMediaUrl(Path.of("ielts-speaking", "sample.webm").toAbsolutePath().toUri().toString());
        assertTrue(validator.validate(qa).isEmpty());
    }

    private <T> boolean hasProperty(Set<ConstraintViolation<T>> violations, String property) {
        return violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals(property));
    }
}
