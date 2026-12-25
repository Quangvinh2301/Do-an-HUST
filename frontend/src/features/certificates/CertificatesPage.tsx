import { Link } from 'react-router-dom'
import { Award, CheckCircle2, Copy, ExternalLink, Printer, ShieldCheck, Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Reveal } from '@/components/ui/MotionReveal'
import { NeuralAuroraCanvas } from '@/components/ui/NeuralAuroraCanvas'
import { PageLoader } from '@/components/ui/states'
import { TiltStage3D } from '@/components/ui/TiltStage3D'
import { formatBand } from '@/lib/band'
import { useMyCertificates } from '@/lib/queries'
import type { CertificateItem } from '@/lib/types'
import { formatDateSlash } from '@/lib/utils'
import { toast } from '@/stores/toast'

function openPrintableCertificate(cert: CertificateItem) {
  const verifyUrl = `${window.location.origin}/verify/${cert.certificateCode}`
  const html = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<title>Chứng chỉ ${cert.certificateCode}</title>
<style>
  @page { size: A4 landscape; margin: 12mm; }
  body { font-family: 'Segoe UI', system-ui, sans-serif; margin: 0; background: #f8fafc; color: #0f172a; }
  .frame { max-width: 1020px; margin: 20px auto; background: #fff; border: 10px double #1d4ed8; padding: 48px 56px; position: relative; box-shadow: 0 20px 50px rgba(15,23,42,.08); }
  .corner { position: absolute; inset: 14px; border: 1.5px solid #cbd5e1; pointer-events: none; }
  .top { display: flex; justify-content: space-between; align-items: center; }
  .brand { font-weight: 800; font-size: 16px; color: #1d4ed8; letter-spacing: .08em; }
  .code { font-family: monospace; font-size: 13px; background: #eff6ff; color: #1d4ed8; padding: 6px 12px; border-radius: 8px; font-weight: 700; }
  .center { text-align: center; margin: 32px 0; }
  .label { font-size: 13px; text-transform: uppercase; letter-spacing: .22em; color: #64748b; font-weight: 700; }
  h1 { font-size: 36px; margin: 12px 0 6px; color: #0f172a; letter-spacing: .02em; }
  .name { font-size: 34px; font-weight: 800; color: #1d4ed8; margin: 18px 0 10px; }
  .course { font-size: 20px; font-weight: 700; color: #0f766e; margin: 8px 0; }
  .metrics { display: inline-flex; gap: 28px; margin-top: 22px; background: #f1f5f9; padding: 14px 28px; border-radius: 14px; }
  .m-item span { display: block; font-size: 11px; color: #64748b; text-transform: uppercase; }
  .m-item strong { font-size: 20px; color: #0f172a; }
  .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 42px; padding-top: 20px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #475569; }
  .sig { text-align: center; }
  .sig-line { width: 200px; border-top: 1px solid #94a3b8; margin-top: 38px; padding-top: 6px; font-weight: 700; color: #0f172a; }
  @media print { body { background: #fff; } .frame { margin: 0; box-shadow: none; } }
</style>
</head>
<body>
  <div class="frame">
    <div class="corner"></div>
    <div class="top">
      <div class="brand">IELTS HUST AI · SEEE HANOI UNIVERSITY OF SCIENCE AND TECHNOLOGY</div>
      <div class="code">${cert.certificateCode}</div>
    </div>
    <div class="center">
      <div class="label">Certificate of Achievement</div>
      <h1>CHỨNG CHỈ HOÀN THÀNH KHÓA HỌC</h1>
      <p style="color:#475569">Chứng nhận học viên sau đây đã hoàn thành xuất sắc chương trình đào tạo</p>
      <div class="name">${cert.studentName}</div>
      <div class="course">${cert.courseTitle}</div>
      <div class="metrics">
        <div class="m-item"><span>Overall Band</span><strong>${formatBand(cert.overallBand)}</strong></div>
        <div class="m-item"><span>Trình độ CEFR</span><strong>${cert.cefrLevel ?? 'B2'}</strong></div>
        <div class="m-item"><span>Ngày cấp</span><strong>${formatDateSlash(cert.issuedAt)}</strong></div>
      </div>
    </div>
    <div class="footer">
      <div>
        <div><strong>Xác thực trực tuyến:</strong></div>
        <div>${verifyUrl}</div>
      </div>
      <div class="sig">
        <div class="sig-line">${cert.teacherName}</div>
        <div>Giảng viên phụ trách</div>
      </div>
    </div>
  </div>
  <script>window.onload = () => window.print();</script>
</body>
</html>`
  const w = window.open('', '_blank', 'width=1100,height=780')
  if (w) {
    w.document.write(html)
    w.document.close()
  }
}

export function CertificatesPage() {
  const { data, isLoading } = useMyCertificates()
  if (isLoading) return <PageLoader />
  const certs = data ?? []

  return (
    <div className="space-y-6">
      <section className="bento-hero-blue animate-fade-up p-6 sm:p-7">
        <NeuralAuroraCanvas variant="dark" density={16} className="opacity-80" />
        <div className="animate-aurora-a pointer-events-none absolute -right-12 -top-12 size-56 rounded-full bg-amber-300/20 blur-3xl" />
        <div className="animate-aurora-b pointer-events-none absolute -bottom-16 left-1/3 size-52 rounded-full bg-emerald-300/20 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-0.5 text-[11px] font-bold text-white backdrop-blur-md">
              <Sparkles className="size-3 text-amber-300" />
              Chứng chỉ số xác thực trực tuyến · IELTS HUST AI
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Chứng chỉ của tôi
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-blue-100/90">
              Mỗi chứng chỉ đều có mã định danh duy nhất để in PDF chất lượng cao hoặc chia sẻ link xác thực công khai cho nhà tuyển dụng.
            </p>
          </div>
          <Button
            size="sm"
            className="shrink-0 bg-white bg-none text-blue-700 shadow-lg hover:bg-blue-50"
            asChild
          >
            <Link to="/verify">
              <ShieldCheck className="size-4" /> Trang tra cứu công khai
            </Link>
          </Button>
        </div>
      </section>

      {certs.length === 0 ? (
        <div className="card p-10 text-center text-sm text-muted-foreground">
          Bạn chưa có chứng chỉ nào. Hoàn thành 80% bài học hoặc vượt qua Final Exam trong khóa học để nhận chứng chỉ!
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {certs.map((c, idx) => {
            const verifyUrl = `${window.location.origin}/verify/${c.certificateCode}`
            return (
              <Reveal key={c.id} delay={idx * 70}>
                <TiltStage3D maxTilt={5} className="h-full rounded-3xl">
                  <div className="beam-card h-full">
                    <div className="beam-card-inner flex flex-col justify-between space-y-5 p-6">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <Badge tone="success-soft">
                            <CheckCircle2 className="mr-1 size-3.5" /> Đã xác thực
                          </Badge>
                          <span className="rounded-lg bg-primary-soft px-2.5 py-1 font-mono text-xs font-bold text-primary">
                            {c.certificateCode}
                          </span>
                        </div>
                        <div className="flex items-start gap-3.5">
                          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-teal-500 text-white shadow-lg shadow-blue-500/30">
                            <Award className="size-6" />
                          </div>
                          <div>
                            <h3 className="text-base font-extrabold">{c.courseTitle}</h3>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              Học viên: <strong className="text-foreground">{c.studentName}</strong> · GV: {c.teacherName}
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-2 rounded-2xl border border-border/70 bg-muted/40 p-3.5 text-center text-xs">
                          <div>
                            <p className="text-muted-foreground">Band đạt</p>
                            <p className="text-gradient text-lg font-extrabold">{formatBand(c.overallBand)}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">CEFR</p>
                            <p className="mt-0.5 text-sm font-extrabold text-foreground">{c.cefrLevel ?? 'B2'}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Ngày cấp</p>
                            <p className="mt-0.5 text-sm font-bold text-foreground">{formatDateSlash(c.issuedAt)}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 border-t pt-4">
                        <Button size="sm" onClick={() => openPrintableCertificate(c)}>
                          <Printer className="size-4" /> In / Lưu PDF
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            navigator.clipboard?.writeText(verifyUrl)
                            toast.success('Đã sao chép đường dẫn xác thực chứng chỉ!')
                          }}
                        >
                          <Copy className="size-4" /> Chép link
                        </Button>
                        <Button size="sm" variant="ghost" asChild>
                          <Link to={`/verify/${c.certificateCode}`}>
                            <ExternalLink className="size-4" /> Xác thực
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </TiltStage3D>
              </Reveal>
            )
          })}
        </div>
      )}
    </div>
  )
}
