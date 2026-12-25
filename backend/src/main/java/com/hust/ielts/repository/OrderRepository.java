package com.hust.ielts.repository;

import com.hust.ielts.entity.Order;
import com.hust.ielts.enums.OrderStatus;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OrderRepository extends JpaRepository<Order, UUID> {
    Optional<Order> findByOrderCodeIgnoreCase(String orderCode);
    List<Order> findByUserIdOrderByCreatedAtDesc(UUID userId);
    List<Order> findAllByOrderByCreatedAtDesc();
    boolean existsByUserIdAndCourseIdAndStatus(UUID userId, UUID courseId, OrderStatus status);
    long countByStatus(OrderStatus status);

    @Query("SELECT COALESCE(SUM(o.finalAmountVnd), 0) FROM Order o WHERE o.status = :status")
    long sumFinalAmountByStatus(@Param("status") OrderStatus status);
}
