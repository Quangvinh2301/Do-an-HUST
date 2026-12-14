import { Award, Camera, Headphones, Sparkles } from 'lucide-react'
import { Logo } from '@/components/Logo'

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#0D9488] p-12 text-white lg:flex">
        <div className="dot-grid-light pointer-events-none absolute inset-0 opacity-45" />
        <div className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-sky-300/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 size-80 rounded-full bg-emerald-300/20 blur-3xl" />

        <div className="relative inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-xs font-bold backdrop-blur-md">
          <Sparkles className="size-4 text-amber-300" /> Nền tảng luyện thi IELTS tích hợp AI · HUST
        </div>

        <div className="relative max-w-lg space-y-6">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
            Chinh phục mục tiêu Band điểm IELTS với lộ trình cá nhân hóa.
          </h2>
          <p className="text-base leading-relaxed text-white/85">
            Phòng thi 4 kỹ năng chuẩn máy tính, chấm AI 5 tab chuyên sâu kèm nâng cấp bài viết,
            giám sát tập trung Camera AI và phòng luyện Dictation & Shadowing mỗi ngày.
          </p>

          <div className="grid gap-3 pt-2 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
              <Award className="size-5 text-amber-300" />
              <p className="mt-2 text-xs font-bold">Chấm AI 5 Tab</p>
              <p className="mt-0.5 text-[11px] text-white/75">Nâng cấp 7.5+ & Bài mẫu 8.0+</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
              <Camera className="size-5 text-emerald-300" />
              <p className="mt-2 text-xs font-bold">Camera AI Focus</p>
              <p className="mt-0.5 text-[11px] text-white/75">Đo tập trung & Sindex</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
              <Headphones className="size-5 text-sky-300" />
              <p className="mt-2 text-xs font-bold">Dictation & Lab</p>
              <p className="mt-0.5 text-[11px] text-white/75">Nghe chép & Nói đuổi</p>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-white/70">
          © 2026 Do-an-HUST · IELTS AI Learning Platform
        </p>
      </div>

      <div className="flex items-center justify-center px-6 py-10">
        <div className="card animate-fade-up w-full max-w-md p-8">
          <div className="mb-6">
            <Logo />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  )
}
