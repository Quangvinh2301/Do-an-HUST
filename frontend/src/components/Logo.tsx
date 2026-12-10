import { Link } from 'react-router-dom'
import { cn, homePathForRole } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={cn('size-9 shrink-0', className)} aria-hidden>
      <defs>
        <linearGradient id="ielts-hust-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4E3FA8" />
          <stop offset="100%" stopColor="#7C5DFA" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="10" fill="url(#ielts-hust-grad)" />
      <path
        d="M10 24V12.5c0-1.1.9-2 2-2h5v13.5h-5a2 2 0 0 0-2 2Zm16 0V12.5c0-1.1-.9-2-2-2h-5v13.5h5a2 2 0 0 1 2 2Z"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="26.5" cy="9.5" r="2.2" fill="#FBBF24" />
    </svg>
  )
}

export function Logo({
  compact = false,
  to,
  subtitle = 'HUST Learning',
}: {
  compact?: boolean
  to?: string
  subtitle?: string
}) {
  const role = useAuthStore((s) => s.user?.role)
  const target = to ?? homePathForRole(role)
  return (
    <Link to={target} className="flex items-center gap-2.5" aria-label="IELTS HUST - Trang chủ">
      <LogoMark />
      {!compact && (
        <span className="leading-tight">
          <span className="block text-base font-extrabold tracking-tight text-primary">
            IELTS <span className="text-foreground">HUST</span>
          </span>
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            {subtitle}
          </span>
        </span>
      )}
    </Link>
  )
}
