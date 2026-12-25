package com.hust.ielts.entity;

import com.hust.ielts.common.BaseEntity;
import com.hust.ielts.enums.OrderStatus;
import com.hust.ielts.enums.OrderType;
import com.hust.ielts.enums.PaymentMethod;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "orders")
@SQLDelete(sql = "UPDATE orders SET is_deleted = true, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
@SQLRestriction("is_deleted = false")
public class Order extends BaseEntity {

    @NotBlank
    @Size(max = 40)
    @Column(name = "order_code", nullable = false, length = 40)
    private String orderCode;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "order_type", nullable = false, length = 20)
    private OrderType orderType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id")
    private Course course;

    @NotNull
    @Min(0)
    @Column(name = "amount_vnd", nullable = false)
    private Long amountVnd = 0L;

    @NotNull
    @Min(0)
    @Column(name = "discount_vnd", nullable = false)
    private Long discountVnd = 0L;

    @NotNull
    @Min(0)
    @Column(name = "final_amount_vnd", nullable = false)
    private Long finalAmountVnd = 0L;

    @Size(max = 40)
    @Column(name = "voucher_code", length = 40)
    private String voucherCode;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "payment_method", nullable = false, length = 30)
    private PaymentMethod paymentMethod = PaymentMethod.VIETQR;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private OrderStatus status = OrderStatus.PENDING;

    @Size(max = 1000)
    @Column(name = "qr_url", length = 1000)
    private String qrUrl;

    @Size(max = 120)
    @Column(name = "transfer_content", length = 120)
    private String transferContent;

    @Column(name = "paid_at")
    private LocalDateTime paidAt;
}
