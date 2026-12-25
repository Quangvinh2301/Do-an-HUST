package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.enums.OrderType;
import com.hust.ielts.enums.PaymentMethod;
import com.hust.ielts.exception.UnauthorizedException;
import com.hust.ielts.service.CommerceService;
import com.hust.ielts.service.CommerceService.AdminRevenueResponse;
import com.hust.ielts.service.CommerceService.OrderItem;
import com.hust.ielts.service.CommerceService.PlansOverviewResponse;
import com.hust.ielts.service.CommerceService.VoucherItem;
import com.hust.ielts.service.CommerceService.VoucherValidationResult;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping("/api/v1")
public class CommerceController {

    private final CommerceService commerceService;
    private final String webhookApiKey;

    public CommerceController(
            CommerceService commerceService,
            @Value("${app.commerce.webhook-api-key:}") String webhookApiKey) {
        this.commerceService = commerceService;
        this.webhookApiKey = webhookApiKey != null ? webhookApiKey.trim() : "";
    }

    public record ValidateVoucherRequest(@NotBlank String code, @Min(0) long amountVnd) {}

    public record CreateOrderRequest(
            @NotNull OrderType orderType,
            UUID courseId,
            String voucherCode,
            PaymentMethod paymentMethod
    ) {}

    public record BankWebhookRequest(String transferContent, Long amountVnd) {}

    public record CreateVoucherRequest(
            @NotBlank String code,
            String description,
            @Min(1) @Max(100) int discountPercent,
            @Min(0) long maxDiscountVnd,
            @Min(0) long minOrderVnd,
            @Min(1) int maxUses,
            Integer validDays
    ) {}

    @GetMapping("/commerce/plans")
    public ResponseEntity<BaseResponse<PlansOverviewResponse>> getPlans(
            @AuthenticationPrincipal UserDetails principal) {
        String email = principal != null ? principal.getUsername() : null;
        return ResponseEntity.ok(BaseResponse.ok(commerceService.getPlansOverview(email)));
    }

    @PostMapping("/commerce/vouchers/validate")
    public ResponseEntity<BaseResponse<VoucherValidationResult>> validateVoucher(
            @Valid @RequestBody ValidateVoucherRequest req) {
        return ResponseEntity.ok(BaseResponse.ok(commerceService.validateVoucher(req.code(), req.amountVnd())));
    }

    @PostMapping("/commerce/orders")
    public ResponseEntity<BaseResponse<OrderItem>> createOrder(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody CreateOrderRequest req) {
        OrderItem created = commerceService.createOrder(
                principal.getUsername(), req.orderType(), req.courseId(), req.voucherCode(), req.paymentMethod());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(BaseResponse.ok(created, "Đã tạo đơn hàng thanh toán"));
    }

    @GetMapping("/commerce/orders/me")
    public ResponseEntity<BaseResponse<List<OrderItem>>> myOrders(
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(BaseResponse.ok(commerceService.getMyOrders(principal.getUsername())));
    }

    @PostMapping("/commerce/orders/{id}/confirm-demo")
    public ResponseEntity<BaseResponse<OrderItem>> confirmDemo(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal) {
        OrderItem paid = commerceService.confirmDemoPayment(id, principal.getUsername());
        return ResponseEntity.ok(BaseResponse.ok(paid, "Thanh toán xác nhận thành công (Demo Webhook)"));
    }

    @PostMapping("/commerce/webhook")
    public ResponseEntity<BaseResponse<OrderItem>> paymentWebhook(
            @RequestHeader(value = "X-API-Key", required = false) String apiKey,
            @RequestBody BankWebhookRequest req) {
        if (webhookApiKey.isEmpty() || apiKey == null
                || !MessageDigest.isEqual(
                        webhookApiKey.getBytes(StandardCharsets.UTF_8),
                        apiKey.trim().getBytes(StandardCharsets.UTF_8))) {
            throw new UnauthorizedException("Invalid payment webhook API key");
        }
        OrderItem paid = commerceService.confirmByWebhook(req.transferContent(), req.amountVnd());
        return ResponseEntity.ok(BaseResponse.ok(paid, "Webhook processed"));
    }

    @GetMapping("/admin/commerce/revenue")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BaseResponse<AdminRevenueResponse>> adminRevenue() {
        return ResponseEntity.ok(BaseResponse.ok(commerceService.getAdminRevenue()));
    }

    @PostMapping("/admin/commerce/orders/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BaseResponse<OrderItem>> adminApprove(@PathVariable UUID id) {
        return ResponseEntity.ok(BaseResponse.ok(commerceService.adminApproveOrder(id), "Đã duyệt thanh toán đơn hàng"));
    }

    @PostMapping("/admin/commerce/orders/{id}/cancel")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BaseResponse<OrderItem>> adminCancel(@PathVariable UUID id) {
        return ResponseEntity.ok(BaseResponse.ok(commerceService.adminCancelOrder(id), "Đã hủy đơn hàng"));
    }

    @PostMapping("/admin/commerce/vouchers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BaseResponse<VoucherItem>> createVoucher(@Valid @RequestBody CreateVoucherRequest req) {
        VoucherItem created = commerceService.createVoucher(
                req.code(), req.description(), req.discountPercent(),
                req.maxDiscountVnd(), req.minOrderVnd(), req.maxUses(), req.validDays());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(BaseResponse.ok(created, "Đã tạo mã giảm giá"));
    }

    @PatchMapping("/admin/commerce/vouchers/{id}/toggle")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BaseResponse<VoucherItem>> toggleVoucher(@PathVariable UUID id) {
        return ResponseEntity.ok(BaseResponse.ok(commerceService.toggleVoucher(id), "Đã cập nhật trạng thái mã giảm giá"));
    }
}
