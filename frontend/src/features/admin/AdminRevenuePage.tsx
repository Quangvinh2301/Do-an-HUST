import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  CheckCircle2,
  Crown,
  DollarSign,
  Plus,
  Receipt,
  Sparkles,
  Tag,
  ToggleLeft,
  ToggleRight,
  XCircle,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Field, Input } from '@/components/ui/input'
import { SpotlightCard } from '@/components/ui/MotionReveal'
import { NeuralAuroraCanvas } from '@/components/ui/NeuralAuroraCanvas'
import { ErrorState, PageLoader } from '@/components/ui/states'
import { api, errorMessage } from '@/lib/api'
import { useAdminRevenue } from '@/lib/queries'
import { formatDateTime, formatVnd } from '@/lib/utils'
import { toast } from '@/stores/toast'

export function AdminRevenuePage() {
  const qc = useQueryClient()
  const { data, isLoading, error, refetch } = useAdminRevenue()
  const [busyId, setBusyId] = useState<string | null>(null)
  const [voucherOpen, setVoucherOpen] = useState(false)
  const [code, setCode] = useState('')
  const [desc, setDesc] = useState('')
  const [discountPercent, setDiscountPercent] = useState(20)
  const [maxDiscountVnd, setMaxDiscountVnd] = useState(300000)
  const [minOrderVnd, setMinOrderVnd] = useState(100000)
  const [maxUses, setMaxUses] = useState(200)
  const [creating, setCreating] = useState(false)

  if (isLoading) return <PageLoader />
  if (error || !data) {
    return (
      <div className="p-6">
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      </div>
    )
  }

  const maxTrend = Math.max(...data.revenueTrend.map((p) => p.revenueVnd), 1)

  const handleApprove = async (orderId: string) => {
    setBusyId(orderId)
    try {
      await api.adminApproveOrder(orderId)
      qc.invalidateQueries({ queryKey: ['admin-revenue'] })
      toast.success('Đã duyệt thanh toán & kích hoạt quyền truy cập cho học viên')
    } catch (err) {
      toast.error('Duyệt đơn thất bại', errorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  const handleCancel = async (orderId: string) => {
    setBusyId(orderId)
    try {
      await api.adminCancelOrder(orderId)
      qc.invalidateQueries({ queryKey: ['admin-revenue'] })
      toast.info('Đã hủy đơn hàng')
    } catch (err) {
      toast.error('Hủy đơn thất bại', errorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  const handleToggleVoucher = async (id: string) => {
    try {
      await api.toggleVoucher(id)
      qc.invalidateQueries({ queryKey: ['admin-revenue'] })
      toast.info('Đã cập nhật trạng thái mã giảm giá')
    } catch (err) {
      toast.error('Cập nhật thất bại', errorMessage(err))
    }
  }

  const handleCreateVoucher = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim()) return
    setCreating(true)
    try {
      await api.createVoucher({
        code: code.trim().toUpperCase(),
        description: desc.trim() || undefined,
        discountPercent: Number(discountPercent),
        maxDiscountVnd: Number(maxDiscountVnd),
        minOrderVnd: Number(minOrderVnd),
        maxUses: Number(maxUses),
        validDays: 180,
      })
      qc.invalidateQueries({ queryKey: ['admin-revenue'] })
      toast.success(`Đã tạo mã giảm giá ${code.trim().toUpperCase()}`)
      setCode('')
      setDesc('')
      setVoucherOpen(false)
    } catch (err) {
      toast.error('Tạo voucher thất bại', errorMessage(err))
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="space-y-6">
      <section className="bento-hero-blue animate-fade-up p-6 sm:p-7">
        <NeuralAuroraCanvas variant="dark" density={18} className="opacity-85" />
        <div className="animate-aurora-a pointer-events-none absolute -right-12 -top-12 size-60 rounded-full bg-emerald-300/25 blur-3xl" />
        <div className="animate-aurora-b pointer-events-none absolute -bottom-16 left-1/3 size-56 rounded-full bg-amber-300/20 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-0.5 text-[11px] font-bold text-white backdrop-blur-md">
              <Sparkles className="size-3 text-amber-300" />
              VietQR Commerce · Quản trị Dòng tiền &amp; Voucher
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Doanh thu, Đơn hàng &amp; Mã giảm giá
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-blue-100/90">
              Theo dõi dòng tiền VietQR theo thời gian thực, duyệt chuyển khoản thủ công và vận hành chiến dịch ưu đãi.
            </p>
          </div>
          <Button
            size="sm"
            className="shrink-0 bg-white bg-none text-blue-700 shadow-lg hover:bg-blue-50"
            onClick={() => setVoucherOpen(true)}
          >
            <Plus className="size-4" /> Tạo mã giảm giá
          </Button>
        </div>
      </section>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Tổng doanh thu',
            value: formatVnd(data.totalRevenueVnd),
            icon: DollarSign,
            tone: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25',
            stagger: 'stagger-1',
          },
          {
            label: 'Đơn thành công',
            value: `${data.paidOrdersCount}`,
            icon: CheckCircle2,
            tone: 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25',
            stagger: 'stagger-2',
          },
          {
            label: 'Chờ xác nhận',
            value: `${data.pendingOrdersCount}`,
            icon: Receipt,
            tone: 'bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25',
            stagger: 'stagger-3',
          },
          {
            label: 'Hội viên Pro / VIP',
            value: `${data.proUsersCount} Pro · ${data.vipUsersCount} VIP`,
            icon: Crown,
            tone: 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25',
            stagger: 'stagger-4',
          },
        ].map((k) => (
          <SpotlightCard key={k.label} className={`animate-fade-up ${k.stagger} flex items-center gap-3.5 p-4 xl:p-5`}>
            <div className={`flex size-11 shrink-0 items-center justify-center rounded-2xl xl:size-12 ${k.tone}`}>
              <k.icon className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-muted-foreground">{k.label}</p>
              <p className="mt-0.5 truncate text-base font-extrabold tabular-nums xl:text-lg" title={k.value}>
                {k.value}
              </p>
            </div>
          </SpotlightCard>
        ))}
      </div>

      {/* Monthly Revenue Bar Chart */}
      {data.revenueTrend.length > 0 && (
        <SpotlightCard className="space-y-4 p-6">
          <h2 className="text-base font-bold">Doanh thu theo tháng</h2>
          <div className="space-y-3">
            {data.revenueTrend.map((p) => (
              <div key={p.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold">Tháng {p.label}</span>
                  <span className="font-bold text-primary">
                    {formatVnd(p.revenueVnd)} ({p.orderCount} đơn)
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-teal-500 transition-all duration-700"
                    style={{ width: `${Math.max(8, Math.round((p.revenueVnd / maxTrend) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </SpotlightCard>
      )}

      {/* Orders Management Table */}
      <div className="card overflow-hidden">
        <div className="border-b px-5 py-4">
          <h2 className="text-base font-bold">Danh sách đơn hàng ({data.orders.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-5 py-3">Mã đơn</th>
                <th className="px-4 py-3">Khách hàng</th>
                <th className="px-4 py-3">Sản phẩm</th>
                <th className="px-4 py-3">Thanh toán</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3">Thời gian</th>
                <th className="px-5 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.orders.map((o) => (
                <tr key={o.id} className="hover:bg-muted/25">
                  <td className="px-5 py-3.5 font-mono text-xs font-bold">{o.orderCode}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold">{o.userFullName}</p>
                    <p className="text-xs text-muted-foreground">{o.userEmail}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium">
                      {o.courseTitle ?? (o.orderType === 'VIP_PLAN' ? 'Gói IELTS VIP' : 'Gói IELTS Pro')}
                    </p>
                    {o.voucherCode && (
                      <span className="text-xs text-success">Mã {o.voucherCode}</span>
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
                      {o.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-muted-foreground">
                    {formatDateTime(o.paidAt ?? o.createdAt)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {o.status === 'PENDING' && (
                      <div className="inline-flex gap-1.5">
                        <Button
                          size="sm"
                          loading={busyId === o.id}
                          onClick={() => handleApprove(o.id)}
                        >
                          <CheckCircle2 className="size-3.5" /> Duyệt
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busyId === o.id}
                          onClick={() => handleCancel(o.id)}
                        >
                          <XCircle className="size-3.5" /> Hủy
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Vouchers Table */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Tag className="size-4 text-primary" /> Quản lý mã giảm giá ({data.vouchers.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-5 py-3">Mã</th>
                <th className="px-4 py-3">Mô tả</th>
                <th className="px-4 py-3">Mức giảm</th>
                <th className="px-4 py-3">Lượt dùng</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-5 py-3 text-right">Bật/Tắt</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.vouchers.map((v) => (
                <tr key={v.id} className="hover:bg-muted/25">
                  <td className="px-5 py-3 font-mono font-bold text-primary">{v.code}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{v.description ?? '—'}</td>
                  <td className="px-4 py-3 text-xs font-semibold">
                    {v.discountPercent}% (tối đa {formatVnd(v.maxDiscountVnd)})
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {v.usedCount} / {v.maxUses}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={v.active ? 'success-soft' : 'muted'}>
                      {v.active ? 'Đang mở' : 'Tạm tắt'}
                    </Badge>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Button variant="ghost" size="sm" onClick={() => handleToggleVoucher(v.id)}>
                      {v.active ? <ToggleRight className="size-5 text-success" /> : <ToggleLeft className="size-5" />}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Voucher Modal */}
      <Dialog open={voucherOpen} onOpenChange={setVoucherOpen}>
        <DialogContent>
          <DialogTitle className="text-lg font-bold">Tạo mã giảm giá mới</DialogTitle>
          <form onSubmit={handleCreateVoucher} className="mt-4 space-y-4">
            <Field label="Mã Voucher" htmlFor="v-code">
              <Input
                id="v-code"
                required
                placeholder="VD: BACHKHOA30"
                className="font-mono uppercase"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
              />
            </Field>
            <Field label="Mô tả ưu đãi" htmlFor="v-desc">
              <Input
                id="v-desc"
                placeholder="Ưu đãi mùa thi IELTS..."
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Phần trăm giảm (%)" htmlFor="v-pct">
                <Input
                  id="v-pct"
                  type="number"
                  min={1}
                  max={100}
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(Number(e.target.value))}
                />
              </Field>
              <Field label="Giảm tối đa (VNĐ)" htmlFor="v-max">
                <Input
                  id="v-max"
                  type="number"
                  min={0}
                  step={10000}
                  value={maxDiscountVnd}
                  onChange={(e) => setMaxDiscountVnd(Number(e.target.value))}
                />
              </Field>
              <Field label="Đơn tối thiểu (VNĐ)" htmlFor="v-min">
                <Input
                  id="v-min"
                  type="number"
                  min={0}
                  step={10000}
                  value={minOrderVnd}
                  onChange={(e) => setMinOrderVnd(Number(e.target.value))}
                />
              </Field>
              <Field label="Số lượt dùng tối đa" htmlFor="v-uses">
                <Input
                  id="v-uses"
                  type="number"
                  min={1}
                  value={maxUses}
                  onChange={(e) => setMaxUses(Number(e.target.value))}
                />
              </Field>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setVoucherOpen(false)}>
                Hủy
              </Button>
              <Button type="submit" loading={creating}>
                Lưu mã giảm giá
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
