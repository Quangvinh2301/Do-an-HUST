import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Crown,
  QrCode,
  Receipt,
  Sparkles,
  Tag,
  Zap,
} from 'lucide-react'
import { PageTitle } from '@/components/PageHeading'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Reveal, SpotlightCard } from '@/components/ui/MotionReveal'
import { NeuralAuroraCanvas } from '@/components/ui/NeuralAuroraCanvas'
import { ErrorState, PageLoader } from '@/components/ui/states'
import { TiltStage3D } from '@/components/ui/TiltStage3D'
import { api, errorMessage } from '@/lib/api'
import { queryKeys, useCourseDetail, useMyOrders, usePlansOverview } from '@/lib/queries'
import type { OrderItem, OrderType, VoucherValidationResult } from '@/lib/types'
import { formatDateTime, formatVnd } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/stores/toast'

export function PricingPage() {
  const navigate = useNavigate()
  const { data, isLoading, error, refetch } = usePlansOverview()

  if (isLoading) return <PageLoader />
  if (error || !data) {
    return (
      <div className="p-6">
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      </div>
    )
  }

  const isUnlimited = data.aiQuotaLimit < 0
  const quotaPct = isUnlimited
    ? 100
    : data.aiQuotaLimit > 0
      ? Math.min(100, Math.round((data.aiQuotaUsed / data.aiQuotaLimit) * 100))
      : 0

  return (
    <div className="space-y-6">
      <PageTitle
        title="Gói dịch vụ & Hạn mức chấm AI"
        subtitle="Nâng cấp gói Pro hoặc VIP để mở khóa toàn bộ 8 khóa học và tăng hạn mức chấm Writing/Speaking AI."
        actions={
          <Button variant="outline" asChild>
            <Link to="/orders">
              <Receipt className="size-4" /> Lịch sử đơn hàng
            </Link>
          </Button>
        }
      />

      {/* Current Plan & Quota Banner — Flagship Neural Aurora */}
      <div className="bento-hero-blue animate-fade-up flex flex-col justify-between gap-5 p-6 sm:p-7 lg:flex-row lg:items-center">
        <NeuralAuroraCanvas variant="dark" density={18} className="opacity-80" />
        <div className="animate-aurora-a pointer-events-none absolute -right-14 -top-14 size-56 rounded-full bg-sky-300/25 blur-3xl" />
        <div className="animate-aurora-b pointer-events-none absolute -bottom-16 left-1/3 size-52 rounded-full bg-emerald-300/20 blur-3xl" />

        <div className="relative z-10 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-0.5 text-xs font-extrabold text-white backdrop-blur-md">
              <Crown className="size-3.5 text-amber-300" /> Gói hiện tại: {data.currentTier}
            </span>
            {data.planExpiresAt && (
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-blue-100 backdrop-blur-md">
                Hết hạn: {formatDateTime(data.planExpiresAt)}
              </span>
            )}
          </div>
          <h2 className="text-xl font-extrabold text-white sm:text-2xl">
            Hạn mức chấm bài Writing &amp; Speaking AI trong tháng
          </h2>
          <p className="text-xs text-blue-100/90 sm:text-sm">
            {isUnlimited
              ? 'Tài khoản VIP của bạn đang được chấm AI KHÔNG GIỚI HẠN!'
              : `Bạn đã sử dụng ${data.aiQuotaUsed} / ${data.aiQuotaLimit} lượt chấm AI trong chu kỳ 30 ngày.`}
          </p>
        </div>
        <div className="relative z-10 w-full max-w-xs space-y-2 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md">
          <div className="flex justify-between text-xs font-bold text-white">
            <span>Lượt chấm AI</span>
            <span className="text-amber-200">
              {isUnlimited ? 'Không giới hạn' : `${data.aiQuotaUsed}/${data.aiQuotaLimit}`}
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-300 via-emerald-300 to-cyan-200 transition-all duration-700"
              style={{ width: `${Math.max(8, quotaPct)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Active Vouchers */}
      {data.activeVouchers.length > 0 && (
        <SpotlightCard className="space-y-3 p-5">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            <Tag className="size-3.5 text-primary" /> Mã giảm giá đang mở (bấm để sao chép)
          </p>
          <div className="flex flex-wrap gap-2.5">
            {data.activeVouchers.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(v.code)
                  toast.success(`Đã sao chép mã ${v.code}`, v.description ?? undefined)
                }}
                className="group inline-flex items-center gap-2 rounded-xl border border-dashed border-primary/45 bg-primary-soft/55 px-3.5 py-2 text-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary hover:bg-primary-soft hover:shadow-sm"
              >
                <span className="font-mono font-extrabold text-primary">{v.code}</span>
                <span className="text-muted-foreground">
                  Giảm {v.discountPercent}% (tối đa {formatVnd(v.maxDiscountVnd)})
                </span>
                <Copy className="size-3.5 text-primary transition-transform group-hover:scale-110" />
              </button>
            ))}
          </div>
        </SpotlightCard>
      )}

      {/* Plans Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {data.plans.map((plan, idx) => {
          const isCurrent = data.currentTier === plan.tier
          const innerContent = (
            <>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`flex size-10 items-center justify-center rounded-2xl text-white shadow-md ${
                        plan.tier === 'VIP'
                          ? 'bg-gradient-to-br from-amber-500 to-orange-500 shadow-amber-500/25'
                          : plan.tier === 'PRO'
                            ? 'bg-gradient-to-br from-blue-600 to-indigo-600 shadow-blue-500/30'
                            : 'bg-gradient-to-br from-slate-500 to-slate-600 shadow-slate-500/20'
                      }`}
                    >
                      {plan.tier === 'VIP' ? (
                        <Crown className="size-5" />
                      ) : plan.tier === 'PRO' ? (
                        <Zap className="size-5" />
                      ) : (
                        <Sparkles className="size-5" />
                      )}
                    </div>
                    <h3 className="text-lg font-extrabold">{plan.name}</h3>
                  </div>
                  {plan.popular && (
                    <span className="rounded-full bg-gradient-to-r from-blue-600 to-teal-500 px-3 py-1 text-[11px] font-bold text-white shadow-sm">
                      Khuyên dùng
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">{plan.tagline}</p>

                <div className="mt-5 flex items-baseline gap-2">
                  <span className="text-gradient text-3xl font-extrabold tabular-nums">
                    {plan.priceVnd === 0 ? '0đ' : formatVnd(plan.priceVnd)}
                  </span>
                  {plan.originalPriceVnd > plan.priceVnd && (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatVnd(plan.originalPriceVnd)}
                    </span>
                  )}
                  {plan.durationDays > 0 && (
                    <span className="text-xs text-muted-foreground">/ {plan.durationDays} ngày</span>
                  )}
                </div>

                <ul className="mt-5 space-y-2.5 text-sm">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-success" />
                      <span className="text-muted-foreground">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                className="mt-7 w-full"
                variant={isCurrent ? 'outline' : plan.popular ? 'primary' : 'lavender'}
                disabled={isCurrent && plan.tier === 'FREE'}
                onClick={() => {
                  if (plan.tier === 'FREE') return
                  navigate(`/checkout?plan=${plan.tier}`)
                }}
              >
                {isCurrent
                  ? plan.tier === 'FREE'
                    ? 'Gói hiện tại'
                    : `Gia hạn thêm ${plan.tier}`
                  : `Thanh toán nâng cấp ${plan.tier}`}
              </Button>
            </>
          )

          if (plan.popular) {
            return (
              <Reveal key={plan.id} delay={idx * 75} className="h-full">
                <TiltStage3D maxTilt={4} className="h-full rounded-3xl">
                  <div className="beam-card h-full">
                    <div className="beam-card-inner flex flex-col justify-between p-6">
                      {innerContent}
                    </div>
                  </div>
                </TiltStage3D>
              </Reveal>
            )
          }

          return (
            <Reveal key={plan.id} delay={idx * 75} className="h-full">
              <SpotlightCard className="flex h-full flex-col justify-between p-6">
                {innerContent}
              </SpotlightCard>
            </Reveal>
          )
        })}
      </div>
    </div>
  )
}

export function CheckoutPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const updateUser = useAuthStore((s) => s.updateUser)

  const planParam = params.get('plan')?.toUpperCase()
  const courseId = params.get('courseId') ?? undefined
  const plansQuery = usePlansOverview()
  const courseQuery = useCourseDetail(courseId)

  const [voucherInput, setVoucherInput] = useState('')
  const [voucherResult, setVoucherResult] = useState<VoucherValidationResult | null>(null)
  const [validating, setValidating] = useState(false)
  const [creating, setCreating] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [activeOrder, setActiveOrder] = useState<OrderItem | null>(null)

  const orderType: OrderType = courseId
    ? 'COURSE'
    : planParam === 'VIP'
      ? 'VIP_PLAN'
      : 'PRO_PLAN'

  const baseAmount =
    orderType === 'COURSE'
      ? courseQuery.data?.priceVnd ?? 0
      : orderType === 'VIP_PLAN'
        ? 599_000
        : 299_000

  const itemTitle =
    orderType === 'COURSE'
      ? courseQuery.data?.title ?? 'Khóa học IELTS'
      : orderType === 'VIP_PLAN'
        ? 'Gói IELTS VIP (90 ngày · AI Không giới hạn)'
        : 'Gói IELTS Pro (30 ngày · 50 lượt chấm AI + 8 khóa học)'

  useEffect(() => {
    setVoucherResult(null)
    setActiveOrder(null)
  }, [orderType, courseId])

  const handleApplyVoucher = async () => {
    if (!voucherInput.trim()) return
    setValidating(true)
    try {
      const res = await api.validateVoucher(voucherInput.trim(), baseAmount)
      setVoucherResult(res)
      if (res.valid) {
        toast.success(res.message)
      } else {
        toast.error(res.message)
      }
    } catch (err) {
      toast.error('Không kiểm tra được mã giảm giá', errorMessage(err))
    } finally {
      setValidating(false)
    }
  }

  const handleCreateOrder = async () => {
    setCreating(true)
    try {
      const order = await api.createOrder({
        orderType,
        courseId: orderType === 'COURSE' ? courseId : null,
        voucherCode: voucherResult?.valid ? voucherResult.code : null,
        paymentMethod: 'VIETQR',
      })
      setActiveOrder(order)
      qc.invalidateQueries({ queryKey: ['my-orders'] })
      toast.success(`Đã tạo đơn hàng ${order.orderCode}`, 'Quét mã VietQR bên dưới để thanh toán.')
    } catch (err) {
      toast.error('Không thể tạo đơn hàng', errorMessage(err))
    } finally {
      setCreating(false)
    }
  }

  const handleDemoConfirm = async () => {
    if (!activeOrder) return
    setConfirming(true)
    try {
      const paid = await api.confirmDemoOrder(activeOrder.id)
      setActiveOrder(paid)
      const freshMe = await api.me()
      updateUser(freshMe)
      qc.invalidateQueries({ queryKey: ['commerce-plans'] })
      qc.invalidateQueries({ queryKey: ['my-orders'] })
      qc.invalidateQueries({ queryKey: ['notifications'] })
      qc.invalidateQueries({ queryKey: queryKeys.myCourses })
      if (courseId) {
        qc.invalidateQueries({ queryKey: queryKeys.courseDetail(courseId) })
      }
      toast.success('Thanh toán thành công!', 'Quyền truy cập của bạn đã được kích hoạt tức thì.')
    } catch (err) {
      toast.error('Xác nhận thanh toán thất bại', errorMessage(err))
    } finally {
      setConfirming(false)
    }
  }

  if (plansQuery.isLoading || (courseId && courseQuery.isLoading)) {
    return <PageLoader />
  }

  const finalAmount = voucherResult?.valid ? voucherResult.finalAmountVnd : baseAmount
  const discountAmount = voucherResult?.valid ? voucherResult.discountVnd : 0

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link to={courseId ? `/courses/${courseId}` : '/pricing'}>
          <ArrowLeft /> Quay lại
        </Link>
      </Button>

      <PageTitle
        title="Thanh toán VietQR"
        subtitle="Chuyển khoản nhanh 24/7 qua mã VietQR tự động điền số tiền và nội dung giao dịch."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Order summary & Voucher */}
        <div className="space-y-4 lg:col-span-5">
          <SpotlightCard className="space-y-4 p-6">
            <h2 className="text-base font-bold">Thông tin đơn hàng</h2>
            <div className="rounded-xl bg-muted/45 p-4">
              <Badge tone="primary">{orderType === 'COURSE' ? 'Khóa học lẻ' : 'Gói thành viên'}</Badge>
              <p className="mt-2 font-bold text-foreground">{itemTitle}</p>
              <p className="mt-1 text-lg font-extrabold text-primary">{formatVnd(baseAmount)}</p>
            </div>

            {!activeOrder && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground">
                  Mã giảm giá (gợi ý: HUST2026, IELTS50, WELCOME10)
                </label>
                <div className="flex gap-2">
                  <Input
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                    placeholder="Nhập mã giảm giá..."
                    className="font-mono uppercase"
                  />
                  <Button variant="outline" loading={validating} onClick={handleApplyVoucher}>
                    Áp dụng
                  </Button>
                </div>
                {voucherResult && (
                  <p
                    className={`text-xs font-medium ${
                      voucherResult.valid ? 'text-success' : 'text-danger'
                    }`}
                  >
                    {voucherResult.message}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2 border-t pt-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Tạm tính</span>
                <span>{formatVnd(baseAmount)}</span>
              </div>
              <div className="flex justify-between text-success">
                <span>Giảm giá</span>
                <span>-{discountAmount > 0 ? formatVnd(discountAmount) : '0đ'}</span>
              </div>
              <div className="flex justify-between border-t pt-2 text-base font-extrabold">
                <span>Tổng thanh toán</span>
                <span className="text-primary">{formatVnd(activeOrder ? activeOrder.finalAmountVnd : finalAmount)}</span>
              </div>
            </div>

            {!activeOrder && (
              <Button className="w-full" size="lg" loading={creating} onClick={handleCreateOrder}>
                <QrCode className="size-4" /> Tạo mã VietQR thanh toán
              </Button>
            )}
          </SpotlightCard>
        </div>

        {/* Right: VietQR Code & Transfer Details */}
        <div className="lg:col-span-7">
          {!activeOrder ? (
            <SpotlightCard className="flex h-full flex-col items-center justify-center p-10 text-center">
              <div className="flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-teal-500 text-white shadow-lg shadow-blue-500/25">
                <CreditCard className="size-8" />
              </div>
              <h3 className="mt-4 text-lg font-bold">Sẵn sàng tạo mã thanh toán VietQR</h3>
              <p className="mt-2 max-w-md text-sm text-muted-foreground">
                Áp dụng mã giảm giá (nếu có) rồi bấm <strong>“Tạo mã VietQR thanh toán”</strong>. Hệ thống sẽ sinh mã QR chuẩn ngân hàng kèm nội dung chuyển khoản tự động.
              </p>
            </SpotlightCard>
          ) : activeOrder.status === 'PAID' ? (
            <div className="beam-card">
              <div className="beam-card-inner space-y-5 p-8 text-center">
                <CheckCircle2 className="mx-auto size-14 text-success" />
                <div className="space-y-1">
                  <h3 className="text-xl font-extrabold text-foreground">Thanh toán hoàn tất!</h3>
                  <p className="text-sm text-muted-foreground">
                    Đơn hàng <strong className="font-mono text-foreground">{activeOrder.orderCode}</strong> đã được kích hoạt thành công.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-3">
                  <Button
                    onClick={() =>
                      navigate(
                        activeOrder.courseId ? `/courses/${activeOrder.courseId}` : '/courses',
                      )
                    }
                  >
                    Vào học ngay
                  </Button>
                  <Button variant="outline" onClick={() => navigate('/orders')}>
                    Xem lịch sử đơn hàng
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="beam-card">
              <div className="beam-card-inner space-y-5 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold">Quét mã VietQR bằng ứng dụng Ngân hàng</h3>
                  <p className="text-xs text-muted-foreground">
                    Mã đơn hàng: <strong className="font-mono text-foreground">{activeOrder.orderCode}</strong>
                  </p>
                </div>
                <Badge tone="warning">Chờ thanh toán</Badge>
              </div>

              {activeOrder.qrUrl && activeOrder.bankInfo.accountNo ? (
                <div className="grid items-center gap-6 sm:grid-cols-2">
                  <div className="flex flex-col items-center rounded-2xl border bg-white p-4">
                    <img
                      src={activeOrder.qrUrl}
                      alt={`VietQR ${activeOrder.orderCode}`}
                      className="h-60 w-60 object-contain"
                    />
                    <p className="mt-2 text-[11px] font-medium text-slate-600">
                      Hỗ trợ Napas 247 · MB · Vietcombank · Techcombank · MoMo
                    </p>
                  </div>

                  <div className="space-y-3 text-sm">
                    {[
                      { label: 'Ngân hàng', value: activeOrder.bankInfo.bankId },
                      { label: 'Số tài khoản', value: activeOrder.bankInfo.accountNo },
                      { label: 'Chủ tài khoản', value: activeOrder.bankInfo.accountName },
                      { label: 'Số tiền', value: formatVnd(activeOrder.finalAmountVnd) },
                      { label: 'Nội dung CK', value: activeOrder.transferContent ?? activeOrder.orderCode },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between rounded-xl bg-muted/45 px-3 py-2"
                      >
                        <div>
                          <p className="text-[11px] text-muted-foreground">{row.label}</p>
                          <p className="font-mono text-xs font-bold text-foreground">{row.value}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            navigator.clipboard?.writeText(row.value)
                            toast.info(`Đã sao chép ${row.label}`)
                          }}
                        >
                          <Copy className="size-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-amber-500/35 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-900 dark:bg-amber-950/35 dark:text-amber-200">
                  <p className="font-bold">Thông tin tài khoản nhận thanh toán VietQR đang được cập nhật</p>
                  <p className="mt-1">
                    Đơn hàng <strong className="font-mono">{activeOrder.orderCode}</strong> (số tiền{' '}
                    <strong>{formatVnd(activeOrder.finalAmountVnd)}</strong>) đã được ghi nhận. Vui lòng liên hệ bộ phận hỗ trợ qua{' '}
                    <strong>noreply@ieltshustlive.app</strong> hoặc quản trị viên để hoàn tất kích hoạt.
                  </p>
                </div>
              )}

              {plansQuery.data?.demoWebhookEnabled && (
                <div className="rounded-2xl border border-primary/25 bg-primary-soft/50 p-4">
                  <p className="text-xs font-semibold text-primary">
                    Thanh toán nhanh (Mô phỏng Webhook ngân hàng)
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Bấm nút bên dưới để xác nhận giao dịch tức thì và mở khóa khóa học / gói Pro, VIP ngay lập tức.
                  </p>
                  <Button
                    className="mt-3 w-full"
                    loading={confirming}
                    onClick={handleDemoConfirm}
                  >
                    <CheckCircle2 className="size-4" /> Xác nhận đã chuyển khoản (Demo)
                  </Button>
                </div>
              )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function OrdersHistoryPage() {
  const { data, isLoading, error, refetch } = useMyOrders()
  const plansQuery = usePlansOverview()
  const qc = useQueryClient()
  const updateUser = useAuthStore((s) => s.updateUser)
  const [confirmingId, setConfirmingId] = useState<string | null>(null)
  const [previewOrder, setPreviewOrder] = useState<OrderItem | null>(null)

  if (isLoading) return <PageLoader />
  if (error) {
    return (
      <div className="p-6">
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      </div>
    )
  }
  const orders = data ?? []

  const confirmDemo = async (orderId: string) => {
    setConfirmingId(orderId)
    try {
      await api.confirmDemoOrder(orderId)
      const me = await api.me()
      updateUser(me)
      qc.invalidateQueries({ queryKey: ['my-orders'] })
      qc.invalidateQueries({ queryKey: ['commerce-plans'] })
      qc.invalidateQueries({ queryKey: queryKeys.myCourses })
      toast.success('Đã xác nhận thanh toán đơn hàng!')
    } catch (err) {
      toast.error('Không thể xác nhận', errorMessage(err))
    } finally {
      setConfirmingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageTitle
        title="Lịch sử đơn hàng & Giao dịch"
        subtitle="Theo dõi toàn bộ hóa đơn mua khóa học và nâng cấp gói Pro/VIP."
        actions={
          <Button asChild>
            <Link to="/pricing">Nâng cấp gói Pro / VIP</Link>
          </Button>
        }
      />

      {orders.length === 0 ? (
        <div className="card p-10 text-center text-sm text-muted-foreground">
          Bạn chưa có giao dịch nào. Xem bảng giá Pro/VIP hoặc chọn khóa học trả phí để trải nghiệm thanh toán VietQR.
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">Mã đơn</th>
                  <th className="px-4 py-3.5">Sản phẩm</th>
                  <th className="px-4 py-3.5">Số tiền</th>
                  <th className="px-4 py-3.5">Trạng thái</th>
                  <th className="px-4 py-3.5">Thời gian</th>
                  <th className="px-5 py-3.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-muted/25">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold">{o.orderCode}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold">
                        {o.courseTitle ?? (o.orderType === 'VIP_PLAN' ? 'Gói IELTS VIP' : 'Gói IELTS Pro')}
                      </p>
                      {o.voucherCode && (
                        <p className="text-xs text-success">Mã {o.voucherCode} (-{formatVnd(o.discountVnd)})</p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-primary">{formatVnd(o.finalAmountVnd)}</td>
                    <td className="px-4 py-3.5">
                      <Badge
                        tone={
                          o.status === 'PAID'
                            ? 'success-soft'
                            : o.status === 'PENDING'
                              ? 'warning'
                              : 'danger'
                        }
                      >
                        {o.status === 'PAID'
                          ? 'Đã thanh toán'
                          : o.status === 'PENDING'
                            ? 'Chờ chuyển khoản'
                            : 'Đã hủy'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {formatDateTime(o.paidAt ?? o.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {o.status === 'PENDING' &&
                        (plansQuery.data?.demoWebhookEnabled ? (
                          <Button
                            size="sm"
                            loading={confirmingId === o.id}
                            onClick={() => setPreviewOrder(o)}
                          >
                            <QrCode className="size-3.5" /> Xem QR / Thanh toán
                          </Button>
                        ) : (
                          <span className="text-xs font-medium text-muted-foreground">
                            Chờ duyệt chuyển khoản
                          </span>
                        ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Dialog open={Boolean(previewOrder)} onOpenChange={(open) => { if (!open) setPreviewOrder(null) }}>
        <DialogContent className="max-w-md">
          <DialogTitle className="flex items-center gap-2 text-lg font-bold">
            <QrCode className="size-5 text-primary" /> Xác nhận thanh toán đơn hàng
          </DialogTitle>
          {previewOrder && (
            <div className="mt-3 space-y-4">
              <div className="rounded-xl border bg-muted/35 p-3.5 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Mã đơn hàng:</span>
                  <span className="font-mono font-bold text-foreground">{previewOrder.orderCode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Sản phẩm:</span>
                  <span className="font-semibold text-foreground">
                    {previewOrder.courseTitle ?? (previewOrder.orderType === 'VIP_PLAN' ? 'Gói IELTS VIP' : 'Gói IELTS Pro')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Số tiền cần chuyển:</span>
                  <span className="font-extrabold text-primary">{formatVnd(previewOrder.finalAmountVnd)}</span>
                </div>
              </div>

              {previewOrder.qrUrl && (
                <div className="flex flex-col items-center rounded-2xl border bg-white p-3">
                  <img
                    src={previewOrder.qrUrl}
                    alt={`VietQR ${previewOrder.orderCode}`}
                    className="h-52 w-52 object-contain"
                  />
                  <p className="mt-1.5 text-[11px] font-medium text-slate-600">
                    Quét mã VietQR hoặc bấm xác nhận Demo bên dưới
                  </p>
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setPreviewOrder(null)}>
                  Đóng
                </Button>
                <Button
                  variant="success"
                  loading={confirmingId === previewOrder.id}
                  onClick={async () => {
                    const id = previewOrder.id
                    await confirmDemo(id)
                    setPreviewOrder(null)
                  }}
                >
                  <CheckCircle2 className="size-4" /> Xác nhận đã chuyển khoản (Demo)
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
