import { Sparkles } from 'lucide-react'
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
      <div className="hidden flex-col justify-between bg-gradient-to-br from-[#4E3FA8] via-[#5F4CC4] to-[#2563EB] p-12 text-white lg:flex">
        <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold backdrop-blur">
          <Sparkles className="size-4" /> Nền tảng luyện thi IELTS tích hợp AI
        </div>
        <div className="max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
            Chinh phục mục tiêu Band điểm IELTS với lộ trình cá nhân hóa.
          </h2>
          <p className="mt-4 text-base text-white/85">
            Phòng thi 4 kỹ năng chuẩn máy tính, công cụ highlight & ghi chú thông minh, cùng AI chấm
            điểm Writing & Speaking theo 4 tiêu chí chính thức.
          </p>
        </div>
        <p className="text-xs text-white/70">© 2026 Do-an-HUST · IELTS Learning Platform</p>
      </div>

      <div className="flex items-center justify-center px-6 py-10">
        <div className="card w-full max-w-md p-8">
          <div className="mb-6">
            <Logo />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  )
}
