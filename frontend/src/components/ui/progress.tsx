import { cn } from '@/lib/utils'

export function ProgressBar({
  value,
  max = 100,
  className,
  tone = 'primary',
}: {
  value: number
  max?: number
  className?: string
  tone?: 'primary' | 'success' | 'info'
}) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  const fill = {
    primary: 'bg-primary',
    success: 'bg-success',
    info: 'bg-info',
  }[tone]
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemax={max}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-muted', className)}
    >
      <div className={cn('h-full rounded-full transition-all duration-500', fill)} style={{ width: `${pct}%` }} />
    </div>
  )
}

/** Circular indigo progress ring inspired by the reference IELTS dashboard. */
export function ProgressRing({
  value,
  max = 100,
  display,
  subtitle = 'Hoàn thành',
  size = 108,
  stroke = 8,
  className,
}: {
  value: number
  max?: number
  display?: string
  subtitle?: string
  size?: number
  stroke?: number
  className?: string
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-muted"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - ratio)}
          className="stroke-primary transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className={cn(
            'font-bold leading-none text-foreground',
            size <= 64 ? 'text-xs' : 'text-xl',
          )}
        >
          {display ?? `${Math.round(ratio * 100)}%`}
        </span>
        {subtitle && size > 64 && (
          <span className="mt-1 text-[11px] font-medium text-muted-foreground">{subtitle}</span>
        )}
      </div>
    </div>
  )
}
