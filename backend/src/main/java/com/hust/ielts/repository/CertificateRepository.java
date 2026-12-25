package com.hust.ielts.repository;

import com.hust.ielts.entity.Certificate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CertificateRepository extends JpaRepository<Certificate, UUID> {
    Optional<Certificate> findByCertificateCodeIgnoreCase(String certificateCode);
    Optional<Certificate> findByUserIdAndCourseId(UUID userId, UUID courseId);
    List<Certificate> findByUserIdOrderByIssuedAtDesc(UUID userId);
}
