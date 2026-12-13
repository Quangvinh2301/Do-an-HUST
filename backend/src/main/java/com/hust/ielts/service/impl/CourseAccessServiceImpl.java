package com.hust.ielts.service.impl;

import com.hust.ielts.entity.Course;
import com.hust.ielts.entity.Enrollment;
import com.hust.ielts.entity.User;
import com.hust.ielts.enums.Role;
import com.hust.ielts.exception.ForbiddenException;
import com.hust.ielts.exception.UnauthorizedException;
import com.hust.ielts.repository.EnrollmentRepository;
import com.hust.ielts.repository.UserRepository;
import com.hust.ielts.service.CourseAccessService;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CourseAccessServiceImpl implements CourseAccessService {

    private final UserRepository userRepository;
    private final EnrollmentRepository enrollmentRepository;

    @Override
    public User requireUserByEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new UnauthorizedException("Authentication required");
        }
        return userRepository.findByEmailAndActiveTrue(email)
                .orElseThrow(() -> new UnauthorizedException("Unknown or inactive user: " + email));
    }

    @Override
    public User requireStudent(String email) {
        User user = requireUserByEmail(email);
        if (user.getRole() != Role.STUDENT) {
            throw new ForbiddenException("Only students can perform this action");
        }
        return user;
    }

    @Override
    public User requireTeacherOrAdmin(String email) {
        User user = requireUserByEmail(email);
        if (user.getRole() != Role.TEACHER && user.getRole() != Role.ADMIN) {
            throw new ForbiddenException("Only teachers or admins can perform this action");
        }
        return user;
    }

    @Override
    public User requireCourseManager(Course course, String email) {
        User user = requireTeacherOrAdmin(email);
        if (user.getRole() == Role.ADMIN) {
            return user;
        }
        if (course == null || course.getTeacher() == null || !course.getTeacher().getId().equals(user.getId())) {
            throw new ForbiddenException("You do not have permission to manage this course");
        }
        return user;
    }

    @Override
    public Enrollment requireEnrolled(UUID courseId, User user) {
        if (user.getRole() != Role.STUDENT) {
            return enrollmentRepository.findByUserIdAndCourseId(user.getId(), courseId).orElse(null);
        }
        return enrollmentRepository.findByUserIdAndCourseId(user.getId(), courseId)
                .orElseThrow(() -> new ForbiddenException("Enrollment required to access course content"));
    }
}
