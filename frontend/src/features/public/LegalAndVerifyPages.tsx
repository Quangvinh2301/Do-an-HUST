import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Award,
  Camera,
  CheckCircle2,
  Mic,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import { Logo } from '@/components/Logo'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SpotlightCard } from '@/components/ui/MotionReveal'
import { NeuralAuroraCanvas } from '@/components/ui/NeuralAuroraCanvas'
import { TiltStage3D } from '@/components/ui/TiltStage3D'
import { ThemeToggle } from '@/layouts/UserMenu'
import { api, errorMessage } from '@/lib/api'
import { formatBand } from '@/lib/band'
import type { CertificateVerifyResponse } from '@/lib/types'
import { formatDateSlash } from '@/lib/utils'

function PublicShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background">
      <div className="arch-grid pointer-events-none fixed inset-0 -z-10 opacity-70" />
      <header className="glass-bar sticky top-0 z-20 border-b">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
          <Logo to="/" />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="ghost" size="sm" asChild>
              <Link to="/">
                <ArrowLeft className="size-4" /> Về trang chủ
              </Link>
            </Button>
          </div>
        </div>
      </header>
      <main className="animate-page-morph mx-auto max-w-4xl px-4 py-10">
        <div className="bento-hero-blue mb-7 p-6 sm:p-7">
          <div className="arch-grid-light pointer-events-none absolute inset-0 opacity-50" />
          <NeuralAuroraCanvas variant="dark" density={16} className="opacity-85" />
          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-0.5 text-[11px] font-bold text-white backdrop-blur-md">
              <ShieldCheck className="size-3 text-emerald-300" /> IELTS HUST AI · Nền tảng luyện thi IELTS tích hợp AI
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {title}
            </h1>
          </div>
        </div>
        <div>{children}</div>
      </main>
    </div>
  )
}

export function PrivacyPolicyPage() {
  return (
    <PublicShell title="Chính sách Bảo mật & Quyền riêng tư Camera AI">
      <div className="card space-y-5 p-6 text-sm leading-relaxed text-muted-foreground sm:p-8">
        <p className="text-foreground">
          Nền tảng <strong>IELTS HUST AI</strong> cam kết bảo vệ dữ liệu cá nhân của học viên tuân thủ
          <strong> Nghị định 13/2023/NĐ-CP</strong> về bảo vệ dữ liệu cá nhân.
        </p>

        <div className="rounded-2xl border border-primary/20 bg-primary-soft/50 p-4 text-foreground">
          <div className="flex items-center gap-2 font-bold text-primary">
            <Camera className="size-4" /> 1. Xử lý hình ảnh Webcam (Camera AI MediaPipe)
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed">
            <li>
              Tính năng giám sát tập trung Camera AI chỉ được kích hoạt khi bạn chủ động cấp quyền webcam trên trình duyệt để tham gia bài học và phòng luyện đề.
            </li>
            <li>
              Toàn bộ mô hình <strong>MediaPipe FaceLandmarker</strong> chạy <strong>100% cục bộ trên trình duyệt của bạn</strong>.
            </li>
            <li>
              Hệ thống <strong>KHÔNG ghi hình video, KHÔNG chụp ảnh khuôn mặt và KHÔNG truyền hình ảnh lên máy chủ</strong>; chỉ gửi các chỉ số toán học tổng hợp (điểm tập trung, số lần sao nhãng, điểm biểu cảm E-face).
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border bg-muted/40 p-4 text-foreground">
          <div className="flex items-center gap-2 font-bold">
            <Mic className="size-4 text-primary" /> 2. Dữ liệu âm thanh bài thi Speaking
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            Bản thu âm Speaking chỉ được lưu trữ phục vụ chấm điểm bởi Whisper ASR + LLM và cho phép bạn hoặc giảng viên phụ trách nghe lại khi phúc khảo. Bạn có thể yêu cầu xóa dữ liệu bất cứ lúc nào.
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="text-base font-bold text-foreground">3. Bảo mật tài khoản &amp; Thanh toán</h2>
          <p>
            Mật khẩu được mã hóa một chiều bằng thuật toán BCrypt. Mọi giao dịch VietQR chỉ lưu mã đơn hàng và trạng thái thanh toán; hệ thống không lưu thông tin thẻ ngân hàng hay mật khẩu ngân hàng của người dùng.
          </p>
        </div>
      </div>
    </PublicShell>
  )
}

export function TermsPage() {
  return (
    <PublicShell title="Điều khoản Sử dụng Dịch vụ">
      <div className="card space-y-4 p-6 text-sm leading-relaxed text-muted-foreground sm:p-8">
        <p className="text-foreground">
          Khi đăng ký và sử dụng hệ thống <strong>IELTS HUST AI</strong>, bạn đồng ý với các điều khoản cơ bản sau:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Mỗi tài khoản học viên dành cho cá nhân sử dụng; không chia sẻ tài khoản gói Pro/VIP cho nhiều người dùng đồng thời.
          </li>
          <li>
            Hạn mức chấm bài AI (Writing/Speaking) được áp dụng theo gói dịch vụ (Free: 10 lượt/tháng, Pro: 50 lượt/tháng, VIP: không giới hạn) và tự động làm mới theo chu kỳ 30 ngày.
          </li>
          <li>
            Điểm số chấm bởi AI mang tính tham khảo học thuật theo tiêu chí IELTS công khai; học viên có quyền gửi yêu cầu phúc khảo để giảng viên chấm lại trực tiếp.
          </li>
          <li>
            Chứng chỉ hoàn thành khóa học chỉ được cấp cho học viên hoàn thành tiến độ học tập hoặc vượt qua Final Exam và có thể tra cứu xác thực công khai tại trang <code>/verify</code>.
          </li>
        </ul>
      </div>
    </PublicShell>
  )
}

export function CertificateVerifyPage() {
  const { code: routeCode } = useParams()
  const [code, setCode] = useState(routeCode ?? '')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<CertificateVerifyResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleLookup = async (lookupCode: string) => {
    const clean = lookupCode.trim()
    if (!clean) return
    setLoading(true)
    setError(null)
    try {
      const res = await api.verifyCertificate(clean)
      setResult(res)
    } catch (err) {
      setResult(null)
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (routeCode) {
      setCode(routeCode)
      handleLookup(routeCode)
    }
  }, [routeCode])

  return (
    <PublicShell title="Tra cứu & Xác thực Chứng chỉ IELTS HUST">
      <div className="space-y-6">
        <SpotlightCard className="p-6">
          <p className="text-sm text-muted-foreground">
            Nhập mã chứng chỉ (định dạng <code className="font-mono font-bold text-primary">HUST-IELTS-2026-XXXX</code>) để xác minh tính hợp lệ trực tiếp từ hệ thống.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleLookup(code)
            }}
            className="mt-4 flex flex-col gap-3 sm:flex-row"
          >
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="HUST-IELTS-2026-XXXX"
              className="font-mono"
            />
            <Button type="submit" loading={loading}>
              <Search className="size-4" /> Xác thực ngay
            </Button>
          </form>
        </SpotlightCard>

        {error && (
          <div className="card flex items-center gap-3 border-danger/30 bg-danger-soft/40 p-5 text-sm text-danger">
            <XCircle className="size-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <TiltStage3D maxTilt={4} className="rounded-3xl">
            <div className="beam-card animate-scale-pop">
              <div className="beam-card-inner space-y-5 p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 rounded-full bg-success-soft px-3.5 py-1 text-xs font-bold text-success">
                    <CheckCircle2 className="size-4" /> Chứng chỉ hợp lệ · Đã xác thực bởi IELTS HUST AI
                  </div>
                  <Badge tone="primary" className="font-mono">
                    {result.certificateCode}
                  </Badge>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-teal-500 text-white shadow-lg shadow-blue-500/30">
                    <Award className="size-7" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Chứng nhận hoàn thành khóa học
                    </p>
                    <h2 className="text-2xl font-extrabold text-foreground">{result.studentName}</h2>
                    <p className="text-sm font-bold text-primary">{result.courseTitle}</p>
                  </div>
                </div>

                <div className="grid gap-3 border-t pt-4 text-sm sm:grid-cols-3">
                  <div className="rounded-2xl border border-border/70 bg-muted/40 p-3.5">
                    <p className="text-xs text-muted-foreground">Kết quả đạt được</p>
                    <p className="text-gradient mt-0.5 text-xl font-extrabold">
                      Band {formatBand(result.overallBand)}
                    </p>
                    {result.cefrLevel && (
                      <p className="text-xs text-muted-foreground">CEFR: {result.cefrLevel}</p>
                    )}
                  </div>
                  <div className="rounded-2xl border border-border/70 bg-muted/40 p-3.5">
                    <p className="text-xs text-muted-foreground">Giảng viên phụ trách</p>
                    <p className="mt-0.5 font-bold">{result.teacherName}</p>
                  </div>
                  <div className="rounded-2xl border border-border/70 bg-muted/40 p-3.5">
                    <p className="text-xs text-muted-foreground">Ngày cấp chứng chỉ</p>
                    <p className="mt-0.5 font-bold">{formatDateSlash(result.issuedAt)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <ShieldCheck className="size-4 text-success" />
                  Xác thực trực tuyến qua cơ sở dữ liệu hệ thống đào tạo IELTS HUST AI.
                </div>
              </div>
            </div>
          </TiltStage3D>
        )}
      </div>
    </PublicShell>
  )
}
