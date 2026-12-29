import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  GraduationCap,
  Layers,
  Mic,
  PenTool,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from 'lucide-react'
import { Logo } from '@/components/Logo'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { AnimatedCounter, Reveal, SpotlightCard } from '@/components/ui/MotionReveal'
import { NeuralAuroraCanvas } from '@/components/ui/NeuralAuroraCanvas'
import { TiltStage3D } from '@/components/ui/TiltStage3D'
import { ThemeToggle } from '@/layouts/UserMenu'
import { usePublicCatalog } from '@/lib/queries'
import type { PublicCourseCard } from '@/lib/types'
import { DIFFICULTY_SHORT, formatVnd } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'

type DemoTab = 'writing' | 'speaking' | 'camera' | 'reading'

const DEMO_TABS: { key: DemoTab; label: string; icon: typeof PenTool }[] = [
  { key: 'writing', label: 'Writing AI', icon: PenTool },
  { key: 'speaking', label: 'Speaking', icon: Mic },
  { key: 'camera', label: 'Camera AI', icon: Camera },
  { key: 'reading', label: 'Reading', icon: BookOpen },
]

const WAVE_BARS = [42, 72, 95, 58, 86, 100, 64, 90, 48, 78, 92, 54]

const AI_PILLARS = [
  {
    icon: PenTool,
    title: 'Chấm Writing AI 5-Tab chuẩn Giám khảo',
    desc: 'Phân tích chi tiết 4 tiêu chí TR/CC/LR/GRA, chỉ lỗi theo từng câu, tự động viết bản nâng cấp Band 7.5+ và bài mẫu tham khảo.',
    tone: 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-blue-500/30',
  },
  {
    icon: Mic,
    title: 'Phòng luyện Speaking Whisper ASR',
    desc: 'Thu âm trực tiếp trên trình duyệt, chuyển giọng nói thành văn bản cục bộ bằng Whisper và đánh giá Fluency, Lexical, Grammar, Pronunciation.',
    tone: 'bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-teal-500/30',
  },
  {
    icon: Camera,
    title: 'Giám sát tập trung Camera AI Offline',
    desc: 'MediaPipe FaceLandmarker chạy 100% cục bộ trên trình duyệt — đo góc nhìn, cảnh báo buồn ngủ & chấm chỉ số hài lòng S-index mà không gửi ảnh lên server.',
    tone: 'bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-indigo-500/30',
  },
  {
    icon: Layers,
    title: 'Flashcard SRS & Luyện thi máy tính',
    desc: 'Lặp lại ngắt quãng SM-2, phòng thi Listening & Reading hai cột có highlight đoạn văn, Dictation/Shadowing và phúc khảo trực tiếp với Giảng viên.',
    tone: 'bg-gradient-to-br from-sky-500 to-cyan-600 text-white shadow-sky-500/30',
  },
]

const MARQUEE_ITEMS = [
  'Gemini 2.5 Flash · Chấm Writing 5-Tab',
  'Faster-Whisper ASR · Nhận diện Speaking',
  'MediaPipe FaceLandmarker · Camera AI Offline',
  'Đăng nhập Office 365 · Mọi sinh viên (.edu / .edu.vn)',
  'Thanh toán VietQR · Kích hoạt tức thì 24/7',
  'Flashcard SM-2 · Lặp lại ngắt quãng',
  'Chứng chỉ hoàn thành PDF · Xác thực công khai',
  'Phòng thi IELTS Computer-Delivered chuẩn quốc tế',
]

export function LandingPage() {
  const user = useAuthStore((s) => s.user)
  const navigate = useNavigate()
  const { data, isFetching } = usePublicCatalog()
  const [previewCourse, setPreviewCourse] = useState<PublicCourseCard | null>(null)
  const [demoTab, setDemoTab] = useState<DemoTab>('writing')

  // Warm up backend silently on landing mount so /login & catalog respond fast
  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_BASE_URL || ''
    if (/^https?:\/\//i.test(apiBase)) {
      try {
        const origin = new URL(apiBase).origin
        void fetch(`${origin}/actuator/health`, { mode: 'no-cors' }).catch(() => {})
      } catch {
        // ignore invalid URL
      }
    }
  }, [])

  const stats = data?.stats ?? {
    totalCourses: 8,
    totalLessons: 58,
    totalExercises: 40,
    totalLearners: 120,
  }
  const courses = data?.courses ?? []
  const plans = data?.plans ?? []
  const reviews = data?.featuredReviews ?? []
  const catalogLoading = !data && isFetching

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      {/* Sticky Frosted Navbar */}
      <header className="glass-bar sticky top-0 z-30">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 lg:px-6">
          <Logo to="/" />
          <nav className="hidden items-center gap-7 text-sm font-semibold text-muted-foreground md:flex">
            <a href="#courses" className="transition-colors hover:text-primary">
              Khóa học
            </a>
            <a href="#ai-engine" className="transition-colors hover:text-primary">
              Công nghệ AI
            </a>
            <a href="#pricing" className="transition-colors hover:text-primary">
              Bảng giá
            </a>
            <Link to="/verify" className="transition-colors hover:text-primary">
              Tra cứu chứng chỉ
            </Link>
          </nav>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            {user ? (
              <Button size="sm" onClick={() => navigate('/dashboard')}>
                Vào học <ArrowRight className="size-4" />
              </Button>
            ) : (
              <>
                <Button variant="ghost" size="sm" className="hidden sm:inline-flex" asChild>
                  <Link to="/login">Đăng nhập</Link>
                </Button>
                <Button size="sm" className="px-3 text-xs sm:px-3.5 sm:text-sm" asChild>
                  <Link to="/register">
                    <span className="sm:hidden">Bắt đầu</span>
                    <span className="hidden sm:inline">Học thử miễn phí</span>
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Animated Neural Aurora Hero Section */}
      <section className="relative overflow-hidden border-b bg-gradient-to-br from-blue-50/90 via-background to-teal-50/75 dark:from-slate-950 dark:via-background dark:to-teal-950/35">
        <div className="arch-grid pointer-events-none absolute inset-0 opacity-80" />
        <NeuralAuroraCanvas variant="light" density={30} className="opacity-90 dark:opacity-55" />
        <div className="animate-aurora-a pointer-events-none absolute -left-24 -top-24 size-[28rem] rounded-full bg-indigo-500/[0.18] blur-[100px]" />
        <div className="animate-aurora-b pointer-events-none absolute -right-24 top-10 size-[30rem] rounded-full bg-teal-400/[0.18] blur-[105px]" />
        <div className="animate-aurora-a pointer-events-none absolute bottom-0 left-1/3 size-72 rounded-full bg-sky-400/[0.14] blur-[95px]" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 lg:grid-cols-12 lg:px-6 lg:py-24">
          <div className="animate-fade-up space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-primary/25 bg-white/85 px-4 py-1.5 text-xs font-bold text-primary shadow-sm backdrop-blur-md dark:bg-slate-900/80">
              <span className="relative flex size-2">
                <span className="animate-pulse-halo absolute inline-flex h-full w-full rounded-full bg-primary" />
                <span className="relative inline-flex size-2 rounded-full bg-primary" />
              </span>
              Nền tảng luyện thi IELTS tích hợp AI toàn diện
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-[54px]">
              Chinh phục <span className="text-gradient">IELTS 7.5 – 8.5+</span> cùng phòng thi AI 4 kỹ năng
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Kết hợp chấm Writing &amp; Speaking chuẩn giám khảo bằng <strong>Gemini + Whisper ASR</strong>,
              giám sát tập trung bằng <strong>Camera AI chạy cục bộ</strong> và xác thực nhanh bằng{' '}
              <strong>Office 365 Sinh viên (.edu / .edu.vn)</strong>.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button size="lg" asChild>
                <Link to={user ? '/dashboard' : '/login'}>
                  Bắt đầu học miễn phí <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="bg-surface/85 backdrop-blur-md" asChild>
                <a href="#pricing">Xem bảng giá Pro / VIP</a>
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-3.5 pt-3 sm:grid-cols-4">
              {[
                { label: 'Khóa học chuẩn hóa', value: stats.totalCourses },
                { label: 'Bài giảng tương tác', value: stats.totalLessons },
                { label: 'Bộ đề & Final Exam', value: stats.totalExercises },
                { label: 'Học viên hệ thống', value: stats.totalLearners },
              ].map((s, idx) => (
                <div
                  key={s.label}
                  className={`card-glass animate-fade-up p-4 stagger-${idx + 1}`}
                >
                  <p className="text-gradient text-2xl font-extrabold">
                    <AnimatedCounter value={s.value} suffix="+" />
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Interactive 3D Tilt + Conic Beam 4-Skill Live AI Demo Stage */}
          <div className="relative lg:col-span-5">
            <TiltStage3D maxTilt={6} className="rounded-3xl">
              {/* Floating top-right live pill */}
              <div
                style={{ transform: 'translateZ(30px)' }}
                className="animate-float-delayed absolute -right-2 -top-4 z-20 hidden items-center gap-2 rounded-2xl border border-emerald-200/80 bg-white/95 px-3.5 py-2 text-xs shadow-xl backdrop-blur-xl sm:flex dark:border-emerald-500/30 dark:bg-slate-900/95"
              >
                <span className="relative flex size-2.5">
                  <span className="animate-pulse-halo absolute inline-flex h-full w-full rounded-full bg-emerald-500" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
                </span>
                <span className="font-bold text-foreground">AI Live · 4 Kỹ năng</span>
              </div>

              <div className="beam-card">
                <div className="beam-card-inner relative space-y-4 overflow-hidden p-5 sm:p-6">
                  {/* Subtle AI Scan Laser sweep */}
                  <div
                    aria-hidden
                    className="animate-scan-laser pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-transparent via-blue-500/[0.08] to-transparent dark:via-cyan-400/[0.12]"
                  />
                  {/* Interactive 4-Tab Switcher */}
                  <div className="grid grid-cols-4 gap-1 rounded-2xl bg-muted/70 p-1">
                    {DEMO_TABS.map(({ key, label, icon: Icon }) => {
                      const active = demoTab === key
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setDemoTab(key)}
                          className={`flex flex-col items-center gap-1 rounded-xl px-2 py-2 text-[11px] font-bold transition-all duration-200 ${
                            active
                              ? 'bg-surface text-primary shadow-sm'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          <Icon className="size-3.5" />
                          <span className="truncate">{label}</span>
                        </button>
                      )
                    })}
                  </div>

                  {/* Interactive Morphing Content */}
                  <div key={demoTab} className="animate-fade-up min-h-[215px] space-y-3.5">
                    {demoTab === 'writing' && (
                      <>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs font-bold text-primary">Writing Task 2 · 5-Tab Examiner</p>
                            <p className="text-[11px] text-muted-foreground">Chấm tự động bằng Gemini 2.5 Flash</p>
                          </div>
                          <span className="rounded-xl bg-gradient-to-r from-blue-600 to-teal-500 px-3 py-1 text-sm font-extrabold text-white shadow">
                            Band 7.5
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-2 text-center text-xs">
                          {[
                            { k: 'TR', v: '7.5' },
                            { k: 'CC', v: '8.0' },
                            { k: 'LR', v: '7.5' },
                            { k: 'GRA', v: '7.5' },
                          ].map((c) => (
                            <div key={c.k} className="rounded-xl border bg-muted/40 py-2">
                              <span className="block text-[10px] font-bold text-muted-foreground">{c.k}</span>
                              <span className="text-sm font-extrabold text-foreground">{c.v}</span>
                            </div>
                          ))}
                        </div>
                        <div className="space-y-1.5 rounded-2xl border border-emerald-500/25 bg-emerald-50/70 p-3 text-xs dark:bg-emerald-950/30">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                            Đề xuất nâng cấp Band 8.0+
                          </p>
                          <p className="text-rose-600 line-through dark:text-rose-400">
                            “Rapid urbanisation can make big problems for city transport.”
                          </p>
                          <p className="font-semibold text-emerald-800 dark:text-emerald-200">
                            “Unchecked urbanisation inevitably exacerbates municipal transit congestion.”
                          </p>
                        </div>
                      </>
                    )}

                    {demoTab === 'speaking' && (
                      <>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs font-bold text-teal-600 dark:text-teal-400">Speaking Part 2 · Whisper ASR</p>
                            <p className="text-[11px] text-muted-foreground">Nhận diện giọng nói &amp; đánh giá lưu loát</p>
                          </div>
                          <span className="rounded-xl bg-teal-600 px-3 py-1 text-sm font-extrabold text-white shadow">
                            Band 8.0
                          </span>
                        </div>
                        <div className="flex items-center justify-between rounded-2xl border bg-muted/40 px-4 py-3">
                          <div className="flex h-9 items-center gap-1">
                            {WAVE_BARS.map((h, i) => (
                              <span
                                key={i}
                                style={{
                                  height: `${Math.round((h / 100) * 32)}px`,
                                  animationDelay: `${i * 85}ms`,
                                }}
                                className="animate-wave-bar w-1 rounded-full bg-gradient-to-t from-blue-600 to-teal-400"
                              />
                            ))}
                          </div>
                          <div className="text-right text-xs">
                            <p className="font-extrabold text-foreground">138 từ / phút</p>
                            <p className="text-[11px] text-success">Nhịp nói tự nhiên</p>
                          </div>
                        </div>
                        <p className="rounded-2xl border bg-surface/80 p-3 text-xs italic leading-relaxed text-muted-foreground">
                          “Honestly, one technological innovation that has fundamentally reshaped my study routine is real-time AI feedback...”
                        </p>
                      </>
                    )}

                    {demoTab === 'camera' && (
                      <>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">Camera AI · MediaPipe Offline</p>
                            <p className="text-[11px] text-muted-foreground">Xử lý 100% trên trình duyệt — bảo mật tuyệt đối</p>
                          </div>
                          <Badge tone="success-soft">96% Tập trung</Badge>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-center text-xs">
                          <div className="rounded-xl border bg-muted/40 p-2.5">
                            <p className="text-[10px] text-muted-foreground">Chỉ số S-Index</p>
                            <p className="mt-0.5 text-base font-extrabold text-primary">91.4</p>
                          </div>
                          <div className="rounded-xl border bg-muted/40 p-2.5">
                            <p className="text-[10px] text-muted-foreground">E-Face Score</p>
                            <p className="mt-0.5 text-base font-extrabold text-success">0.89</p>
                          </div>
                          <div className="rounded-xl border bg-muted/40 p-2.5">
                            <p className="text-[10px] text-muted-foreground">Sao nhãng</p>
                            <p className="mt-0.5 text-base font-extrabold text-foreground">0 lần</p>
                          </div>
                        </div>
                        <div className="rounded-2xl border border-primary/20 bg-primary-soft/50 p-3 text-xs text-foreground">
                          <strong>Cam kết Nghị định 13/2023/NĐ-CP:</strong> Không ghi hình, không lưu khuôn mặt và không truyền ảnh về máy chủ.
                        </div>
                      </>
                    )}

                    {demoTab === 'reading' && (
                      <>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs font-bold text-sky-600 dark:text-sky-400">Phòng thi Computer-Delivered</p>
                            <p className="text-[11px] text-muted-foreground">Highlight trực tiếp &amp; tra từ điển AI tại chỗ</p>
                          </div>
                          <span className="rounded-xl bg-sky-600 px-3 py-1 text-sm font-extrabold text-white">
                            36/40 · 8.0
                          </span>
                        </div>
                        <div className="rounded-2xl border bg-muted/35 p-3 text-xs leading-relaxed text-foreground">
                          Urban vertical farming uses{' '}
                          <mark className="hl px-1 font-semibold">up to 95% less water</mark> than
                          conventional agriculture while eliminating long-distance transport emissions.
                        </div>
                        <div className="flex items-center justify-between rounded-xl border border-success/30 bg-success-soft/45 px-3 py-2 text-xs">
                          <span className="font-semibold text-success">Q14 · True / False / Not Given</span>
                          <span className="font-extrabold text-success">TRUE ✓</span>
                        </div>
                      </>
                    )}
                  </div>

                  {/* HUST Office 365 Promo Strip */}
                  <div className="bento-hero-blue p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-sky-200">
                      Đặc quyền sinh viên các trường (.edu)
                    </p>
                    <p className="mt-0.5 text-xs font-bold leading-snug">
                      Đăng nhập Office 365 (<code className="rounded bg-white/20 px-1 py-0.5 font-mono">.edu</code>) nhận ngay <strong>15 lượt AI</strong> + mã <span className="rounded bg-white/20 px-1 py-0.5 font-mono">HUST2026</span> giảm 20%!
                    </p>
                  </div>
                </div>
              </div>
            </TiltStage3D>
          </div>
        </div>
      </section>

      {/* Seamless Infinite Marquee Tech Ribbon */}
      <div className="overflow-hidden border-b bg-surface/75 py-3.5 backdrop-blur-md">
        <div className="animate-marquee flex items-center gap-6">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <div
              key={`${item}-${idx}`}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border bg-muted/50 px-4 py-1.5 text-xs font-semibold text-foreground"
            >
              <Sparkles className="size-3.5 text-primary" />
              {item}
            </div>
          ))}
        </div>
      </div>

      {/* AI Engine Pillars */}
      <section id="ai-engine" className="mx-auto max-w-6xl px-4 py-20 lg:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Badge tone="lavender">Điểm khác biệt công nghệ</Badge>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Hệ sinh thái <span className="text-gradient">AI toàn diện</span> cho người luyện thi IELTS
          </h2>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            Thiết kế tối ưu độ chính xác chấm điểm học thuật kết hợp bảo vệ quyền riêng tư tuyệt đối.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {AI_PILLARS.map((p, idx) => (
            <Reveal key={p.title} delay={idx * 80}>
              <SpotlightCard className="group h-full space-y-3.5 p-6">
                <div className={`flex size-12 items-center justify-center rounded-2xl shadow-lg transition-transform duration-300 group-hover:rotate-3 group-hover:scale-110 ${p.tone}`}>
                  <p.icon className="size-5" />
                </div>
                <h3 className="text-base font-bold leading-snug text-foreground group-hover:text-primary transition-colors">{p.title}</h3>
                <p className="text-xs leading-relaxed text-muted-foreground">{p.desc}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Public Course Catalog */}
      <section id="courses" className="border-y bg-muted/25 py-20">
        <div className="mx-auto max-w-6xl px-4 lg:px-6">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Badge tone="primary">Chương trình đào tạo</Badge>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight">
                Khóa học IELTS nổi bật
              </h2>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to={user ? '/courses' : '/login'}>
                Xem toàn bộ thư viện khóa học <ArrowRight className="size-4" />
              </Link>
            </Button>
          </Reveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {catalogLoading &&
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="card h-80 animate-pulse p-6">
                  <div className="h-20 rounded-xl bg-muted/60" />
                  <div className="mt-4 h-4 w-3/4 rounded bg-muted/60" />
                  <div className="mt-2 h-3 w-full rounded bg-muted/40" />
                  <div className="mt-2 h-3 w-2/3 rounded bg-muted/40" />
                  <div className="mt-8 h-9 w-full rounded-xl bg-muted/50" />
                </div>
              ))}
            {courses.slice(0, 6).map((c, idx) => {
              const isFree = c.priceVnd <= 0
              const hasDiscount = c.originalPriceVnd > c.priceVnd && !isFree
              const themes = [
                {
                  cover: 'from-blue-50 via-indigo-50/85 to-sky-50 dark:from-blue-950/60 dark:to-indigo-950/45',
                  iconBg: 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-blue-500/35',
                  Icon: GraduationCap,
                },
                {
                  cover: 'from-emerald-50 via-teal-50/85 to-cyan-50 dark:from-emerald-950/60 dark:to-teal-950/45',
                  iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-teal-500/35',
                  Icon: Mic,
                },
                {
                  cover: 'from-indigo-50 via-blue-50/85 to-violet-50 dark:from-indigo-950/60 dark:to-violet-950/45',
                  iconBg: 'bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-indigo-500/35',
                  Icon: PenTool,
                },
                {
                  cover: 'from-sky-50 via-cyan-50/85 to-blue-50 dark:from-sky-950/60 dark:to-cyan-950/45',
                  iconBg: 'bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-sky-500/35',
                  Icon: BookOpen,
                },
              ]
              const theme = themes[idx % themes.length]
              const ThemeIcon = theme.Icon
              return (
                <Reveal key={c.id} delay={idx * 70}>
                  <SpotlightCard className="group flex h-full flex-col justify-between overflow-hidden">
                    <div>
                      <div className={`btn-shimmer relative h-24 overflow-hidden border-b border-border/60 bg-gradient-to-br ${theme.cover} p-5`}>
                        <svg viewBox="0 0 120 120" className="pointer-events-none absolute -right-4 -top-4 size-28 opacity-45" aria-hidden>
                          <circle cx="80" cy="40" r="30" fill="none" stroke="currentColor" strokeWidth="1.4" className="text-primary/40" />
                          <circle cx="80" cy="40" r="48" fill="none" stroke="currentColor" strokeWidth="1" className="text-primary/25" />
                        </svg>
                        <div className="relative flex items-start justify-between gap-2">
                          <div className={`flex size-11 shrink-0 items-center justify-center rounded-2xl shadow-lg transition-transform duration-300 group-hover:rotate-3 group-hover:scale-110 ${theme.iconBg}`}>
                            <ThemeIcon className="size-5" />
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Badge tone={isFree ? 'success-soft' : 'lavender'} className="bg-surface/90 shadow-xs backdrop-blur-sm">
                              {isFree ? 'Miễn phí' : DIFFICULTY_SHORT[c.difficultyLevel]}
                            </Badge>
                            <span className="inline-flex items-center gap-1 rounded-full bg-surface/90 px-2.5 py-0.5 text-xs font-bold text-amber-600 shadow-xs backdrop-blur-sm dark:text-amber-300">
                              <Star className="size-3 fill-amber-400 text-amber-400" />
                              {c.averageRating.toFixed(1)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3 p-6 pb-0">
                        <h3 className="line-clamp-2 text-base font-extrabold text-foreground transition-colors group-hover:text-primary">
                          {c.title}
                        </h3>
                        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {c.description}
                        </p>
                        <div className="flex flex-wrap gap-2 pt-1 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-muted/65 px-2 py-1 font-medium">
                            <BookOpen className="size-3.5 text-primary" /> {c.lessonCount} bài học
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-lg bg-muted/65 px-2 py-1 font-medium">
                            <Clock className="size-3.5 text-primary" /> {c.estimatedDuration}h
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-lg bg-muted/65 px-2 py-1 font-medium">
                            <Users className="size-3.5 text-primary" /> {c.enrollmentCount} HV
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 space-y-3 border-t p-6 pt-4">
                      <div className="flex items-baseline justify-between">
                        <div>
                          <span className={`text-xl font-extrabold ${isFree ? 'text-success' : 'text-gradient'}`}>
                            {formatVnd(c.priceVnd)}
                          </span>
                          {hasDiscount && (
                            <span className="ml-2 text-xs text-muted-foreground line-through">
                              {formatVnd(c.originalPriceVnd)}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setPreviewCourse(c)}
                          className="text-xs font-bold text-primary hover:underline"
                        >
                          Xem giáo trình
                        </button>
                      </div>
                      <Button
                        size="sm"
                        variant={isFree ? 'lavender' : 'primary'}
                        className="w-full"
                        onClick={() => {
                          if (!user) {
                            navigate('/register')
                          } else if (isFree) {
                            navigate(`/courses/${c.id}`)
                          } else {
                            navigate(`/checkout?courseId=${c.id}`)
                          }
                        }}
                      >
                        {isFree ? 'Học miễn phí ngay' : 'Mua khóa học qua VietQR'}
                      </Button>
                    </div>
                  </SpotlightCard>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* Pricing Plans (Featured Pro wrapped in Rotating Conic Beam) */}
      <section id="pricing" className="mx-auto max-w-6xl px-4 py-20 lg:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Badge tone="primary">Bảng giá minh bạch · Thanh toán VietQR tự động</Badge>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight">
            Chọn gói phù hợp mục tiêu Band điểm của bạn
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Hỗ trợ quét mã VietQR 24/7, kích hoạt tức thì kèm mã giảm giá sinh viên HUST2026 / IELTS50.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {catalogLoading &&
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card h-96 animate-pulse p-7">
                <div className="h-5 w-1/2 rounded bg-muted/60" />
                <div className="mt-4 h-8 w-1/3 rounded bg-muted/60" />
                <div className="mt-6 space-y-2.5">
                  <div className="h-3 w-full rounded bg-muted/40" />
                  <div className="h-3 w-5/6 rounded bg-muted/40" />
                  <div className="h-3 w-4/5 rounded bg-muted/40" />
                </div>
                <div className="mt-10 h-10 w-full rounded-xl bg-muted/50" />
              </div>
            ))}
          {plans.map((plan, idx) => {
            const innerCard = (
              <div className="relative flex h-full flex-col justify-between p-7">
                {plan.popular && (
                  <span className="absolute right-5 top-5 rounded-full bg-gradient-to-r from-blue-600 to-teal-500 px-3 py-1 text-[11px] font-bold text-white shadow">
                    Phổ biến nhất
                  </span>
                )}
                <div>
                  <h3 className="text-lg font-extrabold">{plan.name}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{plan.tagline}</p>
                  <div className="mt-5 flex items-baseline gap-2">
                    <span className="text-gradient text-3xl font-extrabold">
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
                  <ul className="mt-6 space-y-2.5 text-sm">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-success" />
                        <span className="text-muted-foreground">{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Button
                  className="mt-8 w-full"
                  variant={plan.popular ? 'primary' : 'outline'}
                  onClick={() => {
                    if (plan.tier === 'FREE') {
                      navigate(user ? '/dashboard' : '/register')
                    } else if (!user) {
                      navigate('/login', { state: { from: `/checkout?plan=${plan.tier}` } })
                    } else {
                      navigate(`/checkout?plan=${plan.tier}`)
                    }
                  }}
                >
                  {plan.tier === 'FREE' ? 'Đăng ký miễn phí' : `Nâng cấp ${plan.tier}`}
                </Button>
              </div>
            )

            return (
              <Reveal key={plan.id} delay={idx * 90}>
                {plan.popular ? (
                  <div className="beam-card h-full transition-transform duration-300 hover:-translate-y-1">
                    <div className="beam-card-inner">{innerCard}</div>
                  </div>
                ) : (
                  <SpotlightCard className="h-full">{innerCard}</SpotlightCard>
                )}
              </Reveal>
            )
          })}
        </div>
      </section>

      {/* Reviews */}
      {reviews.length > 0 && (
        <section className="border-t bg-muted/25 py-20">
          <div className="mx-auto max-w-6xl px-4 lg:px-6">
            <Reveal className="text-center">
              <h2 className="text-3xl font-extrabold">Cảm nhận từ học viên</h2>
            </Reveal>
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {reviews.slice(0, 3).map((r, idx) => (
                <Reveal key={r.id} delay={idx * 90}>
                  <SpotlightCard className="h-full space-y-4 p-6">
                    <div className="flex items-center gap-1 text-amber-400">
                      {Array.from({ length: r.rating }).map((_, sIdx) => (
                        <Star key={sIdx} className="size-4 fill-amber-400" />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-foreground">“{r.comment}”</p>
                    <div className="border-t pt-3 text-xs">
                      <p className="font-bold">{r.studentName}</p>
                      <p className="text-muted-foreground">{r.courseTitle}</p>
                    </div>
                  </SpotlightCard>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Cinematic Finale CTA Banner */}
      <section className="mx-auto max-w-6xl px-4 py-16 lg:px-6">
        <Reveal>
          <div className="bento-hero-blue px-6 py-14 text-center sm:px-12">
            <div className="arch-grid-light pointer-events-none absolute inset-0 opacity-60" />
            <NeuralAuroraCanvas variant="dark" density={30} />
            <div className="animate-aurora-a pointer-events-none absolute -left-20 -top-20 size-72 rounded-full bg-indigo-400/25 blur-3xl" />
            <div className="animate-aurora-b pointer-events-none absolute -bottom-20 -right-20 size-72 rounded-full bg-emerald-400/25 blur-3xl" />
            <div className="relative z-10 mx-auto max-w-2xl space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1 text-xs font-bold backdrop-blur-md">
                <Sparkles className="size-3.5 text-amber-300" /> Bắt đầu ngay chỉ trong 30 giây
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Sẵn sàng chinh phục Band IELTS mục tiêu cùng AI?
              </h2>
              <p className="text-sm leading-relaxed text-blue-100/90 sm:text-base">
                Đăng nhập nhanh bằng Office 365 Sinh viên (.edu / .edu.vn), Google hoặc Facebook để làm bài Test đầu vào 12 phút và nhận 10–15 lượt chấm Writing/Speaking AI miễn phí.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Button
                  size="lg"
                  className="bg-white text-blue-700 hover:bg-blue-50"
                  onClick={() => navigate(user ? '/dashboard' : '/login')}
                >
                  Đăng nhập Office 365 / Gmail <ArrowRight className="size-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/35 bg-white/10 text-white hover:bg-white/20"
                  asChild
                >
                  <Link to="/verify">Tra cứu chứng chỉ</Link>
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="border-t bg-surface/90 py-10 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center lg:px-6">
          <div className="space-y-1">
            <Logo to="/" />
            <p className="text-xs text-muted-foreground">
              © 2026 IELTS HUST AI · Nền tảng luyện thi IELTS trực tuyến tích hợp AI · Liên hệ:{' '}
              <a href="mailto:noreply@ieltshustlive.app" className="font-semibold text-primary hover:underline">
                noreply@ieltshustlive.app
              </a>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-muted-foreground">
            <Link to="/verify" className="inline-flex items-center gap-1 hover:text-primary">
              <ShieldCheck className="size-3.5" /> Tra cứu chứng chỉ
            </Link>
            <Link to="/privacy" className="hover:text-primary">
              Chính sách bảo mật &amp; Camera AI
            </Link>
            <Link to="/terms" className="hover:text-primary">
              Điều khoản sử dụng
            </Link>
            <Link to="/login" className="hover:text-primary">
              Đăng nhập
            </Link>
          </div>
        </div>
      </footer>

      {/* Syllabus Preview Dialog */}
      <Dialog open={Boolean(previewCourse)} onOpenChange={(o) => !o && setPreviewCourse(null)}>
        <DialogContent>
          <DialogTitle className="text-lg font-bold">{previewCourse?.title}</DialogTitle>
          {previewCourse && (
            <div className="mt-3 space-y-4">
              <p className="text-sm text-muted-foreground">{previewCourse.description}</p>
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <GraduationCap className="size-4 text-primary" /> GV: {previewCourse.teacherName}
                </span>
                <span>• {previewCourse.lessonCount} bài học</span>
                <span>• Đạt từ Band {previewCourse.passThreshold}</span>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Cấu trúc giai đoạn học
                </p>
                {previewCourse.sectionTitles.map((sec, idx) => (
                  <div key={sec} className="flex items-center gap-2 rounded-xl bg-muted/50 px-3 py-2 text-sm">
                    <CheckCircle2 className="size-4 shrink-0 text-primary" />
                    <span>
                      Phần {idx + 1}: {sec}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setPreviewCourse(null)}>
                  Đóng
                </Button>
                <Button
                  onClick={() => {
                    const id = previewCourse.id
                    const isFree = previewCourse.priceVnd <= 0
                    setPreviewCourse(null)
                    if (!user) {
                      navigate('/register')
                    } else if (isFree) {
                      navigate(`/courses/${id}`)
                    } else {
                      navigate(`/checkout?courseId=${id}`)
                    }
                  }}
                >
                  {previewCourse.priceVnd <= 0 ? 'Vào học miễn phí' : `Thanh toán ${formatVnd(previewCourse.priceVnd)}`}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
