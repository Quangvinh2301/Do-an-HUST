package com.hust.ielts.repository;

import com.hust.ielts.entity.QuestionAnswer;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QuestionAnswerRepository extends JpaRepository<QuestionAnswer, UUID> {
    List<QuestionAnswer> findBySubmissionId(UUID submissionId);
}
