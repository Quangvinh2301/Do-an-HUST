package com.hust.ielts.service;

import com.hust.ielts.entity.Course;
import com.hust.ielts.entity.Enrollment;
import com.hust.ielts.entity.User;
import java.util.UUID;

public interface CourseAccessService {

    User requireUserByEmail(String email);

    User requireStudent(String email);

    User requireTeacherOrAdmin(String email);

    User requireCourseManager(Course course, String email);

    Enrollment requireEnrolled(UUID courseId, User user);
}
