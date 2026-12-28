import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  Camera,
  CheckCircle2,
  GraduationCap,
  Mic,
  PenTool,
  Sparkles,
} from 'lucide-react'
import { Logo } from '@/components/Logo'
import { NeuralAuroraCanvas } from '@/components/ui/NeuralAuroraCanvas'
import { TiltStage3D } from '@/components/ui/TiltStage3D'
import { ThemeToggle } from '@/layouts/UserMenu'

const HIGHLIGHTS = [
  {
    icon: GraduationCap,
    badge: 'Đặc quyền Sinh viên (.edu)',
    title: 'Đăng nhập & Đăng ký 1 chạm bằng Office 365 (mọi đuôi .edu)',
    desc: 'Hỗ trợ sinh viên mọi trường đại học có email .edu / .edu.vn — tự động tặng 15 lượt chấm Writing/Speaking AI miễn phí/tháng.',
  },
  {
    icon: Award,
    badge: 'Gemini 2.5 · 5-Tab Examiner',
    title: 'Chấm Writing & Speaking chuẩn giám khảo quốc tế',
    desc: 'Phân tích đủ 4 tiêu chí, chỉ lỗi từng câu và viết sẵn bản nâng cấp Band 7.5+ cùng bài mẫu 8.0+.',
  },
  {
    icon: Camera,
    badge: 'MediaPipe Offline 100%',
    title: 'Giám sát tập trung Camera AI bảo mật tuyệt đối',
    desc: 'Chạy hoàn toàn trên trình duyệt, đo góc nhìn & cảnh báo mất tập trung mà không tải ảnh lên máy chủ.',
  },
]

const WRITING_UPGRADES = [
  { raw: 'make big problem', upgraded: 'exacerbate systemic challenges', boost: '+1.5 LR' },
  { raw: 'good for people', upgraded: 'conducive to societal well-being', boost: '+1.5 LR' },
  { raw: 'a lot of cars', upgraded: 'unprecedented vehicular congestion', boost: '+2.0 LR' },
]

const WAVE_BARS = [38, 65, 92, 54, 84, 100, 62, 88, 46, 76, 94, 52, 74, 44]

const SKILL_PREVIEW = [
  { label: 'Listening', band: '8.5', pct: 92, color: 'from-sky-300 to-cyan-200' },
  { label: 'Reading', band: '8.0', pct: 86, color: 'from-blue-300 to-indigo-200' },
  { label: 'Writing AI', band: '7.5', pct: 79, color: 'from-emerald-300 to-teal-200' },
  { label: 'Speaking', band: '8.0', pct: 85, color: 'from-amber-300 to-yellow-200' },
]

type ShowcaseMode = 'band' | 'speaking' | 'camera'

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}) {
  const location = useLocation()
  const isLoginRoute = location.pathname === '/login'
  const isRegisterRoute = location.pathname === '/register'

  const [slideIdx, setSlideIdx] = useState(0)
  const [upgradeIdx, setUpgradeIdx] = useState(0)
  const [stageMode, setStageMode] = useState<ShowcaseMode>('band')

  useEffect(() => {
    const t1 = window.setInterval(() => setSlideIdx((prev) => (prev + 1) % HIGHLIGHTS.length), 4600)
    const t2 = window.setInterval(
      () => setUpgradeIdx((prev) => (prev + 1) % WRITING_UPGRADES.length),
      3200,
    )
    return () => {
      window.clearInterval(t1)
      window.clearInterval(t2)
    }
  }, [])

  const activeSlide = HIGHLIGHTS[slideIdx]
  const SlideIcon = activeSlide.icon
  const activeUpgrade = WRITING_UPGRADES[upgradeIdx]

  return (
    <div className="relative grid min-h-screen overflow-hidden bg-background lg:grid-cols-12">
      {/* Left Interactive 3D Neural Obsidian-Aurora Showcase */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#030712] px-9 py-7 text-white lg:col-span-6 lg:flex xl:col-span-7 xl:px-14 xl:py-9">
        {/* Deep Obsidian-Sapphire-Violet-Emerald Volumetric Aurora Mesh */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 85% 70% at 15% 12%, rgba(79,70,229,0.52), transparent 58%), radial-gradient(ellipse 75% 65% at 88% 18%, rgba(14,165,233,0.42), transparent 56%), radial-gradient(ellipse 80% 70% at 75% 92%, rgba(13,148,136,0.45), transparent 60%), linear-gradient(155deg, #030712 0%, #0b163d 48%, #072236 100%)',
          }}
        />
        <div className="arch-grid-light pointer-events-none absolute inset-0 opacity-60" />
        <div className="animate-aurora-a pointer-events-none absolute -left-24 -top-24 size-[30rem] rounded-full bg-indigo-500/30 blur-[110px]" />
        <div className="animate-aurora-b pointer-events-none absolute -bottom-28 right-0 size-[32rem] rounded-full bg-teal-400/25 blur-[115px]" />
        <div className="animate-aurora-a pointer-events-none absolute left-1/3 top-1/3 size-80 rounded-full bg-sky-400/20 blur-[100px]" />
        <NeuralAuroraCanvas variant="dark" density={46} />

        {/* Subtle rotating orbital rings */}
        <svg
          viewBox="0 0 420 420"
          className="animate-orbit-slow pointer-events-none absolute left-1/2 top-1/2 size-[36rem] -translate-x-1/2 -translate-y-1/2 opacity-20"
          aria-hidden
        >
          <circle
            cx="210"
            cy="210"
            r="195"
            fill="none"
            stroke="url(#orbit-grad)"
            strokeWidth="1"
            strokeDasharray="6 10"
          />
          <circle
            cx="210"
            cy="210"
            r="146"
            fill="none"
            stroke="url(#orbit-grad)"
            strokeWidth="0.8"
            strokeDasharray="3 8"
          />
          <defs>
            <linearGradient id="orbit-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#A5B4FC" />
              <stop offset="50%" stopColor="#67E8F9" />
              <stop offset="100%" stopColor="#5EEAD4" />
            </linearGradient>
          </defs>
        </svg>

        {/* Top Status Header */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-bold shadow-lg backdrop-blur-xl">
            <span className="relative flex size-2.5">
              <span className="animate-pulse-halo absolute inline-flex h-full w-full rounded-full bg-emerald-300" />
              <span className="relative inline-flex size-2.5 rounded-full bg-emerald-300" />
            </span>
            <span>IELTS HUST AI · Luyện thi IELTS 4 kỹ năng</span>
          </div>
          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/85 backdrop-blur-md">
            OAuth 2.0 · Office 365 · VietQR
          </span>
        </div>

        {/* Center Headline + Interactive 3D Tilt Glass AI Command Stage */}
        <div className="relative z-10 my-3 space-y-5">
          <div className="max-w-xl space-y-2">
            <h2 className="text-3xl font-extrabold leading-[1.12] tracking-tight xl:text-[42px]">
              Chinh phục{' '}
              <span className="bg-gradient-to-r from-amber-200 via-cyan-200 to-emerald-200 bg-clip-text text-transparent">
                IELTS 7.5 – 8.5+
              </span>{' '}
              cùng trợ lý AI thế hệ mới.
            </h2>
            <p className="text-sm leading-relaxed text-blue-100/85">
              Phòng luyện thi máy tính 4 kỹ năng, chấm Writing/Speaking bằng Gemini &amp; Whisper ASR,
              giám sát tập trung Camera AI và lộ trình cá nhân hóa.
            </p>
          </div>

          {/* Interactive Mouse-Reactive 3D Glass Stage */}
          <div className="relative mx-auto max-w-[510px] pt-6 pb-2">
            <TiltStage3D maxTilt={6} className="rounded-3xl">
              {/* Floating Top-Right Camera Focus Pill (Z-parallax) */}
              <div
                style={{ transform: 'translateZ(38px)' }}
                className="animate-float-delayed absolute -right-2 -top-8 z-20 flex items-center gap-2.5 rounded-2xl border border-white/30 bg-slate-950/80 px-3.5 py-2 text-xs shadow-2xl backdrop-blur-xl"
              >
                <span className="flex size-7 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-300 ring-1 ring-emerald-400/35">
                  <Camera className="size-3.5" />
                </span>
                <div>
                  <p className="text-[10px] font-medium text-white/70">Camera AI MediaPipe</p>
                  <p className="font-extrabold text-emerald-300">96% · Tập trung cao</p>
                </div>
              </div>

              {/* Central Multi-Widget Glass Command Card */}
              <div className="relative z-10 overflow-hidden rounded-3xl border border-white/25 bg-white/[0.11] p-5 shadow-[0_32px_74px_-16px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
                {/* Subtle AI Laser Scan Beam */}
                <div
                  aria-hidden
                  className="animate-scan-laser pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-cyan-300/15 to-transparent"
                />

                {/* Interactive Mode Switcher inside Stage */}
                <div className="relative z-10 mb-4 flex items-center justify-between gap-2">
                  <div className="inline-flex rounded-xl border border-white/15 bg-slate-950/40 p-1 backdrop-blur-md">
                    {(
                      [
                        { key: 'band', label: 'Writing & Band', icon: PenTool },
                        { key: 'speaking', label: 'Whisper ASR', icon: Mic },
                        { key: 'camera', label: 'Camera AI', icon: Camera },
                      ] as const
                    ).map(({ key, label, icon: Icon }) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setStageMode(key)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all ${
                          stageMode === key
                            ? 'bg-gradient-to-r from-blue-500 to-teal-400 text-white shadow'
                            : 'text-white/70 hover:text-white'
                        }`}
                      >
                        <Icon className="size-3" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                    <span className="size-1.5 animate-pulse rounded-full bg-emerald-300" />
                    LIVE
                  </span>
                </div>

                {stageMode === 'band' && (
                  <div key="band" className="animate-fade-up relative z-10">
                    <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-4">
                      <div className="flex items-center gap-3.5">
                        {/* Animated Self-Drawing Band 8.0 Circular Gauge */}
                        <div className="relative flex size-16 shrink-0 items-center justify-center">
                          <svg viewBox="0 0 80 80" className="size-16 -rotate-90">
                            <circle
                              cx="40"
                              cy="40"
                              r="34"
                              fill="none"
                              stroke="rgba(255,255,255,0.16)"
                              strokeWidth="6"
                            />
                            <circle
                              cx="40"
                              cy="40"
                              r="34"
                              fill="none"
                              stroke="url(#band-ring-grad)"
                              strokeWidth="6"
                              strokeLinecap="round"
                              strokeDasharray="214"
                              strokeDashoffset="25"
                              className="animate-ring-draw drop-shadow-[0_0_10px_rgba(94,234,212,0.9)]"
                            />
                            <defs>
                              <linearGradient id="band-ring-grad" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0%" stopColor="#FDE047" />
                                <stop offset="50%" stopColor="#5EEAD4" />
                                <stop offset="100%" stopColor="#60A5FA" />
                              </linearGradient>
                            </defs>
                          </svg>
                          <span className="absolute text-lg font-black tracking-tight text-white">8.0</span>
                        </div>

                        <div>
                          <p className="text-xs font-semibold text-blue-100">Dự đoán Overall Band</p>
                          <p className="text-sm font-extrabold text-white">CEFR C1 · Advanced</p>
                          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                            <Sparkles className="size-3" /> Tăng +1.5 Band sau 6 tuần
                          </span>
                        </div>
                      </div>

                      {/* Mini Waveform */}
                      <div className="hidden flex-col items-end gap-1 sm:flex">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-sky-200">
                          <Mic className="size-3" /> Whisper ASR
                        </span>
                        <div className="flex h-7 items-center gap-[3px]">
                          {WAVE_BARS.slice(0, 10).map((h, i) => (
                            <span
                              key={i}
                              style={{
                                height: `${Math.round((h / 100) * 26)}px`,
                                animationDelay: `${i * 85}ms`,
                              }}
                              className="animate-wave-bar w-[3px] rounded-full bg-gradient-to-t from-sky-300 to-emerald-300"
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* 4-Skill Progress Grid */}
                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      {SKILL_PREVIEW.map((sk) => (
                        <div
                          key={sk.label}
                          className="rounded-2xl border border-white/15 bg-white/10 p-2.5 backdrop-blur-md"
                        >
                          <div className="flex items-baseline justify-between text-xs">
                            <span className="font-semibold text-white/90">{sk.label}</span>
                            <span className="font-extrabold text-white">{sk.band}</span>
                          </div>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/15">
                            <div
                              className={`h-full rounded-full bg-gradient-to-r ${sk.color}`}
                              style={{ width: `${sk.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Live Cycling AI Writing Upgrade Strip */}
                    <div
                      key={upgradeIdx}
                      className="animate-fade-up mt-3.5 flex items-center justify-between gap-2 rounded-2xl border border-white/20 bg-slate-950/45 px-3 py-2 text-[11px]"
                    >
                      <div className="flex min-w-0 items-center gap-1.5 truncate">
                        <span className="truncate text-rose-300 line-through opacity-85">
                          {activeUpgrade.raw}
                        </span>
                        <ArrowRight className="size-3 shrink-0 text-sky-300" />
                        <span className="truncate font-bold text-emerald-200">
                          {activeUpgrade.upgraded}
                        </span>
                      </div>
                      <span className="shrink-0 rounded-md bg-emerald-400/25 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-200">
                        {activeUpgrade.boost}
                      </span>
                    </div>
                  </div>
                )}

                {stageMode === 'speaking' && (
                  <div key="speaking" className="animate-fade-up relative z-10 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-sky-200">Speaking Part 2 · Faster-Whisper</p>
                        <p className="text-sm font-extrabold text-white">Đánh giá phát âm &amp; độ lưu loát</p>
                      </div>
                      <span className="rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-3 py-1 text-sm font-black text-slate-950">
                        8.0
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-slate-950/40 px-4 py-4">
                      <div className="flex h-11 items-center gap-1">
                        {WAVE_BARS.map((h, i) => (
                          <span
                            key={i}
                            style={{
                              height: `${Math.round((h / 100) * 38)}px`,
                              animationDelay: `${i * 75}ms`,
                            }}
                            className="animate-wave-bar w-1 rounded-full bg-gradient-to-t from-blue-400 via-cyan-300 to-emerald-300"
                          />
                        ))}
                      </div>
                      <div className="text-right text-xs">
                        <p className="font-extrabold text-white">142 từ / phút</p>
                        <p className="text-[11px] text-emerald-300">94% Pronunciation</p>
                      </div>
                    </div>
                    <p className="rounded-2xl border border-white/15 bg-white/10 p-3 text-xs italic leading-relaxed text-blue-100">
                      “Real-time AI feedback has fundamentally elevated both my lexical resource and spontaneous fluency...”
                    </p>
                  </div>
                )}

                {stageMode === 'camera' && (
                  <div key="camera" className="animate-fade-up relative z-10 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-emerald-200">MediaPipe FaceLandmarker Offline</p>
                        <p className="text-sm font-extrabold text-white">Giám sát tập trung 100% cục bộ</p>
                      </div>
                      <span className="rounded-xl bg-emerald-400/20 px-2.5 py-1 text-xs font-extrabold text-emerald-200">
                        0ms Server Upload
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2.5 text-center">
                      {[
                        { label: 'Focus Score', val: '96%', tone: 'text-emerald-300' },
                        { label: 'S-Index', val: '91.8', tone: 'text-sky-300' },
                        { label: 'Sao nhãng', val: '0 lần', tone: 'text-amber-200' },
                      ].map((m) => (
                        <div key={m.label} className="rounded-2xl border border-white/15 bg-white/10 p-3">
                          <p className="text-[10px] text-blue-100/80">{m.label}</p>
                          <p className={`mt-1 text-lg font-black ${m.tone}`}>{m.val}</p>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/15 p-3 text-[11px] leading-relaxed text-emerald-100">
                      Tuân thủ Nghị định 13/2023/NĐ-CP: Chỉ xử lý khung xương khuôn mặt tại trình duyệt, tuyệt đối không lưu hình ảnh.
                    </div>
                  </div>
                )}
              </div>
            </TiltStage3D>
          </div>
        </div>

        {/* Bottom Auto-Rotating Feature Ticker */}
        <div className="relative z-10 space-y-2.5">
          <div
            key={slideIdx}
            className="animate-fade-up flex items-start gap-3 rounded-2xl border border-white/20 bg-white/10 p-3.5 backdrop-blur-xl"
          >
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/40 to-teal-400/40 text-amber-200 ring-1 ring-white/20">
              <SlideIcon className="size-4" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-200">
                {activeSlide.badge}
              </span>
              <p className="mt-1 text-xs font-bold text-white sm:text-sm">{activeSlide.title}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-blue-100/85">
                {activeSlide.desc}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-white/75">
            <div className="flex items-center gap-1.5">
              {HIGHLIGHTS.map((h, i) => (
                <button
                  key={h.badge}
                  type="button"
                  onClick={() => setSlideIdx(i)}
                  aria-label={`Slide ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === slideIdx ? 'w-7 bg-white' : 'w-2 bg-white/35 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px]">
              <CheckCircle2 className="size-3.5 text-emerald-300" />
              © 2026 IELTS HUST AI · All rights reserved
            </span>
          </div>
        </div>
      </div>

      {/* Right Frosted Glass Panel with Prismatic Rotating Conic Light-Beam Border */}
      <div className="relative flex items-center justify-center px-5 py-6 lg:col-span-6 xl:col-span-5">
        <div className="arch-grid pointer-events-none absolute inset-0 opacity-75" />
        <NeuralAuroraCanvas variant="light" density={18} className="opacity-70" />
        <div className="animate-aurora-b pointer-events-none absolute -right-16 top-12 size-72 rounded-full bg-indigo-500/15 blur-3xl" />
        <div className="animate-aurora-a pointer-events-none absolute -left-12 bottom-12 size-72 rounded-full bg-teal-500/15 blur-3xl" />

        {/* Floating Theme Toggle (Light / Obsidian Dark) */}
        <div className="absolute right-5 top-5 z-20 rounded-full border border-border/80 bg-surface/85 p-1 shadow-md backdrop-blur-xl">
          <ThemeToggle />
        </div>

        <div className="beam-card animate-scale-pop relative z-10 w-full max-w-[455px]">
          <div className="beam-card-inner p-6 sm:p-7">
            <div className="mb-4 flex items-center justify-between gap-3">
              <Logo />
              {(isLoginRoute || isRegisterRoute) && (
                <div className="inline-flex rounded-xl border border-border/80 bg-muted/60 p-1 text-xs font-bold">
                  <Link
                    to="/login"
                    className={`rounded-lg px-2.5 py-1 transition-all ${
                      isLoginRoute
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    to="/register"
                    className={`rounded-lg px-2.5 py-1 transition-all ${
                      isRegisterRoute
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Đăng ký
                  </Link>
                </div>
              )}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">{title}</h1>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {subtitle}
            </p>
            <div className="mt-4">{children}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
