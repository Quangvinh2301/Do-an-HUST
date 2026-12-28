package com.hust.ielts.service;

import com.hust.ielts.entity.Course;
import com.hust.ielts.entity.Enrollment;
import com.hust.ielts.entity.Order;
import com.hust.ielts.entity.User;
import com.hust.ielts.entity.Voucher;
import com.hust.ielts.enums.NotificationType;
import com.hust.ielts.enums.OrderStatus;
import com.hust.ielts.enums.OrderType;
import com.hust.ielts.enums.PaymentMethod;
import com.hust.ielts.enums.PlanTier;
import com.hust.ielts.enums.Role;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.exception.ConflictException;
import com.hust.ielts.exception.ForbiddenException;
import com.hust.ielts.exception.ResourceNotFoundException;
import com.hust.ielts.repository.CourseRepository;
import com.hust.ielts.repository.EnrollmentRepository;
import com.hust.ielts.repository.OrderRepository;
import com.hust.ielts.repository.UserRepository;
import com.hust.ielts.repository.VoucherRepository;
import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CommerceService {

    public static final long PRO_PLAN_PRICE_VND = 299_000L;
    public static final long VIP_PLAN_PRICE_VND = 599_000L;

    private final OrderRepository orderRepository;
    private final VoucherRepository voucherRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final NotificationService notificationService;
    private final AiQuotaService aiQuotaService;

    @Value("${app.commerce.vietqr.bank-id:MB}")
    private String bankId;

    @Value("${app.commerce.vietqr.account-no:999900002026}")
    private String accountNo;

    @Value("${app.commerce.vietqr.account-name:IELTS HUST AI EDUCATION}")
    private String accountName;

    @Value("${app.commerce.demo-webhook-enabled:true}")
    private boolean demoWebhookEnabled;

    public record PlanOffer(
            String id,
            PlanTier tier,
            String name,
            String tagline,
            long priceVnd,
            long originalPriceVnd,
            int aiQuotaMonthly,
            int durationDays,
            boolean popular,
            List<String> features
    ) {}

    public record PlansOverviewResponse(
            PlanTier currentTier,
            LocalDateTime planExpiresAt,
            int aiQuotaUsed,
            int aiQuotaLimit,
            boolean demoWebhookEnabled,
            BankInfo bankInfo,
            List<PlanOffer> plans,
            List<VoucherItem> activeVouchers
    ) {}

    public record BankInfo(String bankId, String accountNo, String accountName) {}

    public record VoucherItem(
            UUID id,
            String code,
            String description,
            int discountPercent,
            long maxDiscountVnd,
            long minOrderVnd,
            int maxUses,
            int usedCount,
            boolean active,
            LocalDateTime expiresAt
    ) {
        public static VoucherItem from(Voucher v) {
            return new VoucherItem(
                    v.getId(),
                    v.getCode(),
                    v.getDescription(),
                    v.getDiscountPercent(),
                    v.getMaxDiscountVnd(),
                    v.getMinOrderVnd(),
                    v.getMaxUses(),
                    v.getUsedCount(),
                    Boolean.TRUE.equals(v.getActive()),
                    v.getExpiresAt()
            );
        }
    }

    public record VoucherValidationResult(
            boolean valid,
            String code,
            String message,
            int discountPercent,
            long discountVnd,
            long finalAmountVnd
    ) {}

    public record OrderItem(
            UUID id,
            String orderCode,
            UUID userId,
            String userFullName,
            String userEmail,
            OrderType orderType,
            UUID courseId,
            String courseTitle,
            long amountVnd,
            long discountVnd,
            long finalAmountVnd,
            String voucherCode,
            PaymentMethod paymentMethod,
            OrderStatus status,
            String qrUrl,
            String transferContent,
            BankInfo bankInfo,
            LocalDateTime paidAt,
            LocalDateTime createdAt
    ) {}

    public record RevenueTrendPoint(String label, long revenueVnd, long orderCount) {}

    public record AdminRevenueResponse(
            long totalRevenueVnd,
            long paidOrdersCount,
            long pendingOrdersCount,
            long proUsersCount,
            long vipUsersCount,
            long totalUsersCount,
            List<RevenueTrendPoint> revenueTrend,
            List<OrderItem> orders,
            List<VoucherItem> vouchers
    ) {}

    public List<PlanOffer> getPublicPlans() {
        return List.of(
                new PlanOffer(
                        "FREE",
                        PlanTier.FREE,
                        "Học viên Miễn phí",
                        "Trải nghiệm lộ trình IELTS cơ bản & AI chấm mẫu",
                        0L,
                        0L,
                        AiQuotaService.FREE_MONTHLY_LIMIT,
                        0,
                        false,
                        List.of(
                                "Học miễn phí các khóa nền tảng IELTS 5.5–6.5",
                                "10 lượt chấm Writing / Speaking AI mỗi tháng",
                                "Luyện đề Listening & Reading + Flashcard SRS",
                                "Giám sát tập trung Camera AI (MediaPipe offline)"
                        )
                ),
                new PlanOffer(
                        "PRO",
                        PlanTier.PRO,
                        "IELTS Pro 30 ngày",
                        "Mở khóa toàn bộ 8 khóa học & 50 lượt chấm AI/tháng",
                        PRO_PLAN_PRICE_VND,
                        499_000L,
                        AiQuotaService.PRO_MONTHLY_LIMIT,
                        30,
                        true,
                        List.of(
                                "Mở khóa toàn bộ 8 khóa học IELTS (5.5 → 8.0+)",
                                "50 lượt chấm Writing & Speaking AI (Gemini + Whisper)",
                                "Bài sửa nâng cấp Band 7.5+ chi tiết 4 tiêu chí",
                                "Gửi phúc khảo cho Giảng viên & nhận Chứng chỉ PDF"
                        )
                ),
                new PlanOffer(
                        "VIP",
                        PlanTier.VIP,
                        "IELTS VIP Không giới hạn",
                        "Chấm AI không giới hạn cho mục tiêu cấp tốc 7.5–8.5+",
                        VIP_PLAN_PRICE_VND,
                        999_000L,
                        AiQuotaService.VIP_UNLIMITED,
                        90,
                        false,
                        List.of(
                                "Toàn bộ quyền lợi gói Pro trong 90 ngày",
                                "KHÔNG GIỚI HẠN lượt chấm Writing & Speaking AI",
                                "Ưu tiên duyệt phúc khảo & Q&A trực tiếp với giảng viên",
                                "Chứng chỉ hoàn thành có mã xác thực công khai"
                        )
                )
        );
    }

    @Transactional(readOnly = true)
    public PlansOverviewResponse getPlansOverview(String email) {
        User user = email != null ? userRepository.findByEmailAndActiveTrue(email).orElse(null) : null;
        PlanTier tier = user != null ? aiQuotaService.effectiveTier(user) : PlanTier.FREE;
        int used = user != null && user.getAiQuotaUsed() != null ? user.getAiQuotaUsed() : 0;
        int limit = user != null ? aiQuotaService.resolveEffectiveLimit(user) : AiQuotaService.FREE_MONTHLY_LIMIT;
        LocalDateTime expiresAt = user != null ? user.getPlanExpiresAt() : null;

        List<VoucherItem> activeVouchers = voucherRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(v -> Boolean.TRUE.equals(v.getActive()))
                .filter(v -> v.getExpiresAt() == null || v.getExpiresAt().isAfter(LocalDateTime.now()))
                .filter(v -> v.getUsedCount() < v.getMaxUses())
                .map(VoucherItem::from)
                .toList();

        return new PlansOverviewResponse(
                tier,
                expiresAt,
                used,
                limit,
                demoWebhookEnabled,
                new BankInfo(bankId, accountNo, accountName),
                getPublicPlans(),
                activeVouchers
        );
    }

    @Transactional(readOnly = true)
    public VoucherValidationResult validateVoucher(String rawCode, long amountVnd) {
        if (rawCode == null || rawCode.isBlank()) {
            return new VoucherValidationResult(false, "", "Vui lòng nhập mã giảm giá", 0, 0, amountVnd);
        }
        String code = rawCode.trim().toUpperCase(Locale.ROOT);
        Voucher v = voucherRepository.findByCodeIgnoreCase(code).orElse(null);
        if (v == null || !Boolean.TRUE.equals(v.getActive())) {
            return new VoucherValidationResult(false, code, "Mã giảm giá không tồn tại hoặc đã tắt", 0, 0, amountVnd);
        }
        if (v.getExpiresAt() != null && v.getExpiresAt().isBefore(LocalDateTime.now())) {
            return new VoucherValidationResult(false, code, "Mã giảm giá đã hết hạn", 0, 0, amountVnd);
        }
        if (v.getUsedCount() >= v.getMaxUses()) {
            return new VoucherValidationResult(false, code, "Mã giảm giá đã hết lượt sử dụng", 0, 0, amountVnd);
        }
        if (amountVnd < v.getMinOrderVnd()) {
            return new VoucherValidationResult(false, code,
                    "Đơn tối thiểu " + String.format("%,d", v.getMinOrderVnd()) + "đ để áp dụng mã này",
                    0, 0, amountVnd);
        }
        long rawDiscount = Math.round(amountVnd * (v.getDiscountPercent() / 100.0));
        long discount = Math.min(rawDiscount, v.getMaxDiscountVnd());
        long finalAmount = Math.max(0L, amountVnd - discount);
        return new VoucherValidationResult(
                true,
                v.getCode(),
                "Áp dụng thành công: giảm " + v.getDiscountPercent() + "% (-" + String.format("%,d", discount) + "đ)",
                v.getDiscountPercent(),
                discount,
                finalAmount
        );
    }

    @Transactional
    public OrderItem createOrder(String email, OrderType orderType, UUID courseId, String voucherCode, PaymentMethod method) {
        User user = requireUser(email);
        Course course = null;
        long baseAmount;

        if (orderType == OrderType.COURSE) {
            if (courseId == null) {
                throw new BadRequestException("COURSE_REQUIRED", "Vui lòng chọn khóa học cần thanh toán");
            }
            course = courseRepository.findById(courseId)
                    .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));
            baseAmount = course.getPriceVnd() != null ? course.getPriceVnd() : 0L;
            if (baseAmount <= 0) {
                throw new BadRequestException("COURSE_FREE", "Khóa học này hoàn toàn miễn phí — bạn có thể ghi danh trực tiếp.");
            }
        } else if (orderType == OrderType.PRO_PLAN) {
            baseAmount = PRO_PLAN_PRICE_VND;
        } else if (orderType == OrderType.VIP_PLAN) {
            baseAmount = VIP_PLAN_PRICE_VND;
        } else {
            throw new BadRequestException("INVALID_ORDER_TYPE", "Loại đơn hàng không hợp lệ");
        }

        long discountVnd = 0L;
        String appliedVoucher = null;
        if (voucherCode != null && !voucherCode.isBlank()) {
            VoucherValidationResult vr = validateVoucher(voucherCode, baseAmount);
            if (!vr.valid()) {
                throw new BadRequestException("INVALID_VOUCHER", vr.message());
            }
            discountVnd = vr.discountVnd();
            appliedVoucher = vr.code();
        }
        long finalAmount = Math.max(0L, baseAmount - discountVnd);

        String orderCode = generateOrderCode();
        String transferContent = "IELTS " + orderCode;
        String qrUrl = buildVietQrUrl(finalAmount, transferContent);

        Order order = new Order();
        order.setOrderCode(orderCode);
        order.setUser(user);
        order.setOrderType(orderType);
        order.setCourse(course);
        order.setAmountVnd(baseAmount);
        order.setDiscountVnd(discountVnd);
        order.setFinalAmountVnd(finalAmount);
        order.setVoucherCode(appliedVoucher);
        order.setPaymentMethod(method != null ? method : PaymentMethod.VIETQR);
        order.setStatus(OrderStatus.PENDING);
        order.setQrUrl(qrUrl);
        order.setTransferContent(transferContent);

        Order saved = orderRepository.save(order);
        if (finalAmount == 0L) {
            saved = fulfillOrder(saved);
        }
        return toOrderItem(saved);
    }

    @Transactional(readOnly = true)
    public List<OrderItem> getMyOrders(String email) {
        User user = requireUser(email);
        return orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(this::toOrderItem)
                .toList();
    }

    @Transactional
    public OrderItem confirmDemoPayment(UUID orderId, String email) {
        if (!demoWebhookEnabled) {
            throw new ForbiddenException("Chế độ giả lập thanh toán demo đang tắt ở môi trường production.");
        }
        User actor = requireUser(email);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));
        if (!order.getUser().getId().equals(actor.getId()) && actor.getRole() != Role.ADMIN) {
            throw new ForbiddenException("Bạn không có quyền xác nhận đơn hàng này");
        }
        return toOrderItem(fulfillOrder(order));
    }

    @Transactional
    public OrderItem confirmByWebhook(String transferContentOrCode, Long paidAmountVnd) {
        if (transferContentOrCode == null || transferContentOrCode.isBlank()) {
            throw new BadRequestException("INVALID_WEBHOOK", "Missing transfer content or order code");
        }
        String normalized = transferContentOrCode.toUpperCase(Locale.ROOT);
        Order target = orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(o -> o.getStatus() == OrderStatus.PENDING)
                .filter(o -> normalized.contains(o.getOrderCode().toUpperCase(Locale.ROOT)))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Pending order not found in content: " + transferContentOrCode));

        if (paidAmountVnd != null && paidAmountVnd < target.getFinalAmountVnd()) {
            throw new BadRequestException("INSUFFICIENT_AMOUNT",
                    "Số tiền chuyển khoản (" + paidAmountVnd + "đ) nhỏ hơn tổng đơn (" + target.getFinalAmountVnd() + "đ)");
        }
        return toOrderItem(fulfillOrder(target));
    }

    @Transactional
    public OrderItem adminApproveOrder(UUID orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));
        return toOrderItem(fulfillOrder(order));
    }

    @Transactional
    public OrderItem adminCancelOrder(UUID orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));
        if (order.getStatus() == OrderStatus.PAID) {
            throw new BadRequestException("ALREADY_PAID", "Không thể hủy đơn đã thanh toán");
        }
        order.setStatus(OrderStatus.CANCELLED);
        return toOrderItem(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public AdminRevenueResponse getAdminRevenue() {
        long totalRevenue = orderRepository.sumFinalAmountByStatus(OrderStatus.PAID);
        long paidCount = orderRepository.countByStatus(OrderStatus.PAID);
        long pendingCount = orderRepository.countByStatus(OrderStatus.PENDING);

        List<User> allUsers = userRepository.findAll();
        long proCount = allUsers.stream().filter(u -> u.getPlanTier() == PlanTier.PRO).count();
        long vipCount = allUsers.stream().filter(u -> u.getPlanTier() == PlanTier.VIP).count();

        List<Order> allOrders = orderRepository.findAllByOrderByCreatedAtDesc();
        DateTimeFormatter monthFmt = DateTimeFormatter.ofPattern("MM/yyyy");
        Map<String, long[]> byMonth = new LinkedHashMap<>();
        for (Order o : allOrders) {
            if (o.getStatus() != OrderStatus.PAID) continue;
            LocalDateTime dt = o.getPaidAt() != null ? o.getPaidAt() : o.getCreatedAt();
            String key = dt != null ? dt.format(monthFmt) : "Hiện tại";
            byMonth.computeIfAbsent(key, k -> new long[2]);
            byMonth.get(key)[0] += o.getFinalAmountVnd();
            byMonth.get(key)[1] += 1;
        }
        List<RevenueTrendPoint> trend = byMonth.entrySet().stream()
                .map(e -> new RevenueTrendPoint(e.getKey(), e.getValue()[0], e.getValue()[1]))
                .toList();

        List<OrderItem> orderItems = allOrders.stream().map(this::toOrderItem).toList();
        List<VoucherItem> vouchers = voucherRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(VoucherItem::from)
                .toList();

        return new AdminRevenueResponse(
                totalRevenue,
                paidCount,
                pendingCount,
                proCount,
                vipCount,
                allUsers.size(),
                trend,
                orderItems,
                vouchers
        );
    }

    @Transactional
    public VoucherItem createVoucher(
            String rawCode, String description, int discountPercent,
            long maxDiscountVnd, long minOrderVnd, int maxUses, Integer validDays) {
        String code = rawCode.trim().toUpperCase(Locale.ROOT);
        if (voucherRepository.findByCodeIgnoreCase(code).isPresent()) {
            throw new ConflictException("VOUCHER_EXISTS", "Mã giảm giá đã tồn tại: " + code);
        }
        Voucher v = new Voucher();
        v.setCode(code);
        v.setDescription(description);
        v.setDiscountPercent(discountPercent);
        v.setMaxDiscountVnd(maxDiscountVnd);
        v.setMinOrderVnd(minOrderVnd);
        v.setMaxUses(maxUses);
        v.setUsedCount(0);
        v.setActive(true);
        v.setExpiresAt(LocalDateTime.now().plusDays(validDays != null && validDays > 0 ? validDays : 90));
        return VoucherItem.from(voucherRepository.save(v));
    }

    @Transactional
    public VoucherItem toggleVoucher(UUID voucherId) {
        Voucher v = voucherRepository.findById(voucherId)
                .orElseThrow(() -> new ResourceNotFoundException("Voucher not found: " + voucherId));
        v.setActive(!Boolean.TRUE.equals(v.getActive()));
        return VoucherItem.from(voucherRepository.save(v));
    }

    private Order fulfillOrder(Order order) {
        if (order.getStatus() == OrderStatus.PAID) {
            return order;
        }
        order.setStatus(OrderStatus.PAID);
        order.setPaidAt(LocalDateTime.now());
        Order saved = orderRepository.save(order);

        if (order.getVoucherCode() != null && !order.getVoucherCode().isBlank()) {
            voucherRepository.findByCodeIgnoreCase(order.getVoucherCode()).ifPresent(v -> {
                v.setUsedCount(v.getUsedCount() + 1);
                voucherRepository.save(v);
            });
        }

        User buyer = order.getUser();
        if (order.getOrderType() == OrderType.COURSE && order.getCourse() != null) {
            ensureEnrolled(buyer, order.getCourse());
            notificationService.notifyUser(
                    buyer,
                    "Mở khóa khóa học thành công",
                    "Đơn hàng " + order.getOrderCode() + " đã thanh toán. Bạn có thể bắt đầu học ngay khóa \""
                            + order.getCourse().getTitle() + "\".",
                    NotificationType.ORDER,
                    "/courses/" + order.getCourse().getId()
            );
        } else if (order.getOrderType() == OrderType.PRO_PLAN) {
            LocalDateTime base = (buyer.getPlanExpiresAt() != null && buyer.getPlanExpiresAt().isAfter(LocalDateTime.now()))
                    ? buyer.getPlanExpiresAt()
                    : LocalDateTime.now();
            buyer.setPlanTier(PlanTier.PRO);
            buyer.setPlanExpiresAt(base.plusDays(30));
            buyer.setAiQuotaLimit(AiQuotaService.PRO_MONTHLY_LIMIT);
            buyer.setAiQuotaUsed(0);
            buyer.setAiQuotaResetAt(LocalDateTime.now());
            userRepository.save(buyer);
            notificationService.notifyUser(
                    buyer,
                    "Kích hoạt gói IELTS Pro thành công",
                    "Tài khoản đã được nâng cấp lên IELTS Pro (50 lượt chấm AI/tháng & mở khóa toàn bộ khóa học).",
                    NotificationType.ORDER,
                    "/courses"
            );
        } else if (order.getOrderType() == OrderType.VIP_PLAN) {
            LocalDateTime base = (buyer.getPlanExpiresAt() != null && buyer.getPlanExpiresAt().isAfter(LocalDateTime.now()))
                    ? buyer.getPlanExpiresAt()
                    : LocalDateTime.now();
            buyer.setPlanTier(PlanTier.VIP);
            buyer.setPlanExpiresAt(base.plusDays(90));
            buyer.setAiQuotaLimit(AiQuotaService.VIP_UNLIMITED);
            buyer.setAiQuotaUsed(0);
            buyer.setAiQuotaResetAt(LocalDateTime.now());
            userRepository.save(buyer);
            notificationService.notifyUser(
                    buyer,
                    "Kích hoạt gói IELTS VIP thành công",
                    "Tài khoản đã được nâng cấp lên IELTS VIP (KHÔNG GIỚI HẠN lượt chấm AI & mở khóa mọi khóa học trong 90 ngày).",
                    NotificationType.ORDER,
                    "/courses"
            );
        }
        return saved;
    }

    private void ensureEnrolled(User student, Course course) {
        if (enrollmentRepository.findByUserIdAndCourseId(student.getId(), course.getId()).isPresent()) {
            return;
        }
        Enrollment e = new Enrollment();
        e.setUser(student);
        e.setCourse(course);
        e.setProgressPercentage(BigDecimal.ZERO);
        e.setPassed(false);
        e.setEnrollmentDate(LocalDateTime.now());
        enrollmentRepository.save(e);
    }

    private String generateOrderCode() {
        String datePart = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyMMdd"));
        int rand = ThreadLocalRandom.current().nextInt(1000, 9999);
        return "ORD" + datePart + rand;
    }

    private String buildVietQrUrl(long amountVnd, String transferContent) {
        if (accountNo == null || accountNo.isBlank()) {
            return null;
        }
        String encodedInfo = URLEncoder.encode(transferContent, StandardCharsets.UTF_8);
        String encodedName = URLEncoder.encode(accountName, StandardCharsets.UTF_8);
        return "https://img.vietqr.io/image/" + bankId + "-" + accountNo
                + "-compact2.png?amount=" + amountVnd
                + "&addInfo=" + encodedInfo
                + "&accountName=" + encodedName;
    }

    private OrderItem toOrderItem(Order o) {
        return new OrderItem(
                o.getId(),
                o.getOrderCode(),
                o.getUser().getId(),
                o.getUser().getFullName(),
                o.getUser().getEmail(),
                o.getOrderType(),
                o.getCourse() != null ? o.getCourse().getId() : null,
                o.getCourse() != null ? o.getCourse().getTitle() : null,
                o.getAmountVnd(),
                o.getDiscountVnd(),
                o.getFinalAmountVnd(),
                o.getVoucherCode(),
                o.getPaymentMethod(),
                o.getStatus(),
                o.getQrUrl(),
                o.getTransferContent(),
                new BankInfo(bankId, accountNo, accountName),
                o.getPaidAt(),
                o.getCreatedAt()
        );
    }

    private User requireUser(String email) {
        return userRepository.findByEmailAndActiveTrue(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }
}
