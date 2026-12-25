package com.hust.ielts.repository;

import com.hust.ielts.entity.Voucher;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VoucherRepository extends JpaRepository<Voucher, UUID> {
    Optional<Voucher> findByCodeIgnoreCase(String code);
    List<Voucher> findAllByOrderByCreatedAtDesc();
}
