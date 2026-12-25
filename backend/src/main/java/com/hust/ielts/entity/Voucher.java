package com.hust.ielts.entity;

import com.hust.ielts.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Max;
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
@Table(name = "vouchers")
@SQLDelete(sql = "UPDATE vouchers SET is_deleted = true, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
@SQLRestriction("is_deleted = false")
public class Voucher extends BaseEntity {

    @NotBlank
    @Size(max = 40)
    @Column(name = "code", nullable = false, length = 40)
    private String code;

    @Size(max = 255)
    @Column(name = "description", length = 255)
    private String description;

    @NotNull
    @Min(1)
    @Max(100)
    @Column(name = "discount_percent", nullable = false)
    private Integer discountPercent = 10;

    @NotNull
    @Min(0)
    @Column(name = "max_discount_vnd", nullable = false)
    private Long maxDiscountVnd = 500_000L;

    @NotNull
    @Min(0)
    @Column(name = "min_order_vnd", nullable = false)
    private Long minOrderVnd = 0L;

    @NotNull
    @Min(1)
    @Column(name = "max_uses", nullable = false)
    private Integer maxUses = 100;

    @NotNull
    @Min(0)
    @Column(name = "used_count", nullable = false)
    private Integer usedCount = 0;

    @NotNull
    @Column(name = "is_active", nullable = false)
    private Boolean active = true;

    @Column(name = "expires_at")
    private LocalDateTime expiresAt;
}
