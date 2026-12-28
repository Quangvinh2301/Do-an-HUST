package com.hust.ielts.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.hust.ielts.entity.Course;
import com.hust.ielts.entity.Order;
import com.hust.ielts.entity.User;
import com.hust.ielts.entity.Voucher;
import com.hust.ielts.enums.OrderStatus;
import com.hust.ielts.enums.OrderType;
import com.hust.ielts.enums.PaymentMethod;
import com.hust.ielts.enums.PlanTier;
import com.hust.ielts.enums.Role;
import com.hust.ielts.exception.ForbiddenException;
import com.hust.ielts.repository.CourseRepository;
import com.hust.ielts.repository.EnrollmentRepository;
import com.hust.ielts.repository.OrderRepository;
import com.hust.ielts.repository.UserRepository;
import com.hust.ielts.repository.VoucherRepository;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

class CommercialFeaturesTest {

    @Test
    void aiQuotaBlocksFreeStudentWhenLimitReachedAndAllowsVipUnlimited() {
        UserRepository userRepo = mock(UserRepository.class);
        when(userRepo.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
        AiQuotaService quotaService = new AiQuotaService(userRepo);

        User freeStudent = new User();
        freeStudent.setRole(Role.STUDENT);
        freeStudent.setPlanTier(PlanTier.FREE);
        freeStudent.setAiQuotaUsed(9);
        freeStudent.setAiQuotaLimit(10);
        freeStudent.setAiQuotaResetAt(LocalDateTime.now());

        quotaService.consumeAiGradingQuota(freeStudent);
        assertEquals(10, freeStudent.getAiQuotaUsed());

        assertThrows(ForbiddenException.class, () -> quotaService.consumeAiGradingQuota(freeStudent));

        User vipStudent = new User();
        vipStudent.setRole(Role.STUDENT);
        vipStudent.setPlanTier(PlanTier.VIP);
        vipStudent.setPlanExpiresAt(LocalDateTime.now().plusDays(30));
        vipStudent.setAiQuotaUsed(999);
        vipStudent.setAiQuotaLimit(-1);
        vipStudent.setAiQuotaResetAt(LocalDateTime.now());

        quotaService.consumeAiGradingQuota(vipStudent);
        assertEquals(1000, vipStudent.getAiQuotaUsed());
    }

    @Test
    void commerceServiceValidatesVoucherCreatesVietQrAndFulfillsProUpgrade() {
        OrderRepository orderRepo = mock(OrderRepository.class);
        VoucherRepository voucherRepo = mock(VoucherRepository.class);
        CourseRepository courseRepo = mock(CourseRepository.class);
        UserRepository userRepo = mock(UserRepository.class);
        EnrollmentRepository enrollRepo = mock(EnrollmentRepository.class);
        NotificationService notifSvc = mock(NotificationService.class);
        AiQuotaService quotaSvc = new AiQuotaService(userRepo);

        CommerceService commerce = new CommerceService(
                orderRepo, voucherRepo, courseRepo, userRepo, enrollRepo, notifSvc, quotaSvc);
        ReflectionTestUtils.setField(commerce, "bankId", "MB");
        ReflectionTestUtils.setField(commerce, "accountNo", "0000000001");
        ReflectionTestUtils.setField(commerce, "accountName", "IELTS HUST AI EDUCATION");
        ReflectionTestUtils.setField(commerce, "demoWebhookEnabled", true);

        User student = new User();
        student.setId(UUID.randomUUID());
        student.setEmail("student@ielts.local");
        student.setFullName("Student Demo");
        student.setRole(Role.STUDENT);
        student.setPlanTier(PlanTier.FREE);

        Voucher v = new Voucher();
        v.setId(UUID.randomUUID());
        v.setCode("HUST2026");
        v.setDiscountPercent(20);
        v.setMaxDiscountVnd(300_000L);
        v.setMinOrderVnd(100_000L);
        v.setMaxUses(100);
        v.setUsedCount(0);
        v.setActive(true);
        v.setExpiresAt(LocalDateTime.now().plusDays(30));

        when(userRepo.findByEmailAndActiveTrue(student.getEmail())).thenReturn(Optional.of(student));
        when(voucherRepo.findByCodeIgnoreCase("HUST2026")).thenReturn(Optional.of(v));
        when(orderRepo.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            if (o.getId() == null) o.setId(UUID.randomUUID());
            return o;
        });

        var vr = commerce.validateVoucher("hust2026", 299_000L);
        assertTrue(vr.valid());
        assertEquals(59_800L, vr.discountVnd());
        assertEquals(239_200L, vr.finalAmountVnd());

        var badVr = commerce.validateVoucher("NO_SUCH", 299_000L);
        assertFalse(badVr.valid());

        var created = commerce.createOrder(student.getEmail(), OrderType.PRO_PLAN, null, "HUST2026", PaymentMethod.VIETQR);
        assertEquals(OrderStatus.PENDING, created.status());
        assertEquals(239_200L, created.finalAmountVnd());
        assertTrue(created.qrUrl().contains("img.vietqr.io/image/MB-0000000001"));

        Order persisted = new Order();
        persisted.setId(created.id());
        persisted.setOrderCode(created.orderCode());
        persisted.setUser(student);
        persisted.setOrderType(OrderType.PRO_PLAN);
        persisted.setAmountVnd(299_000L);
        persisted.setDiscountVnd(59_800L);
        persisted.setFinalAmountVnd(239_200L);
        persisted.setVoucherCode("HUST2026");
        persisted.setStatus(OrderStatus.PENDING);
        when(orderRepo.findById(created.id())).thenReturn(Optional.of(persisted));

        var paid = commerce.confirmDemoPayment(created.id(), student.getEmail());
        assertEquals(OrderStatus.PAID, paid.status());
        assertEquals(PlanTier.PRO, student.getPlanTier());
        assertEquals(AiQuotaService.PRO_MONTHLY_LIMIT, student.getAiQuotaLimit());
    }
}
