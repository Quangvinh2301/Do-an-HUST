package com.hust.ielts.service;

import com.hust.ielts.entity.Enrollment;
import com.hust.ielts.entity.User;
import java.util.UUID;

public interface CourseAccessService {

    User requireUserByEmail(String email);

    User requireStudent(String email);

    Enrollment requireEnrolled(UUID courseId, User user);
}
