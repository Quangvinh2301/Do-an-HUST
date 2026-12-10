package com.hust.ielts.repository;

import com.hust.ielts.entity.QuestionOption;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QuestionOptionRepository extends JpaRepository<QuestionOption, UUID> {
    List<QuestionOption> findByQuestionIdInOrderByOrderingAsc(Collection<UUID> questionIds);
}
