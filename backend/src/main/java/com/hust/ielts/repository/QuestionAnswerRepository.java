package com.hust.ielts.repository;

import com.hust.ielts.entity.QuestionAnswer;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface QuestionAnswerRepository extends JpaRepository<QuestionAnswer, UUID> {
    List<QuestionAnswer> findBySubmissionId(UUID submissionId);

    @Query("""
            SELECT a FROM QuestionAnswer a
            JOIN FETCH a.question q
            WHERE a.submission.id IN :submissionIds
            """)
    List<QuestionAnswer> findBySubmissionIdInWithQuestion(@Param("submissionIds") Collection<UUID> submissionIds);
}
