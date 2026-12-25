import { Link } from 'react-router-dom'
import { cn, homePathForRole } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      className={cn(
        'size-9 shrink-0 drop-shadow-[0_6px_14px_rgba(37,99,235,0.35)] transition-transform duration-300 group-hover:scale-105',
        className,
      )}
      aria-hidden
    >
      <defs>
        <linearGradient id="ielts-hust-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1D4ED8" />
          <stop offset="52%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
        <linearGradient id="ielts-hust-shine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.42)" />
          <stop offset="55%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="10" fill="url(#ielts-hust-grad)" />
      <rect x="0.75" y="0.75" width="34.5" height="34.5" rx="9.25" fill="url(#ielts-hust-shine)" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
      <path
        d="M10 24V12.5c0-1.1.9-2 2-2h5v13.5h-5a2 2 0 0 0-2 2Zm16 0V12.5c0-1.1-.9-2-2-2h-5v13.5h5a2 2 0 0 1 2 2Z"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="26.5" cy="9.5" r="3.4" fill="rgba(253,224,71,0.35)" />
      <circle cx="26.5" cy="9.5" r="2.1" fill="#FDE047" />
    </svg>
  )
}

export function Logo({
  compact = false,
  to,
  subtitle = 'HUST AI Learning',
}: {
  compact?: boolean
  to?: string
  subtitle?: string
}) {
  const role = useAuthStore((s) => s.user?.role)
  const target = to ?? homePathForRole(role)
  return (
    <Link to={target} className="group flex items-center gap-2.5" aria-label="IELTS HUST - Trang chủ">
      <LogoMark />
      {!compact && (
        <span className="leading-tight">
          <span className="block text-base font-extrabold tracking-tight">
            <span className="text-gradient">IELTS</span> <span className="text-foreground">HUST</span>
          </span>
          <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
            {subtitle}
          </span>
        </span>
      )}
    </Link>
  )
}
