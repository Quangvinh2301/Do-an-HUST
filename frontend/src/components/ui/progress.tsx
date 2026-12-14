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
  tone?: 'primary' | 'success' | 'info' | 'violet' | 'warning'
}) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  const fill = {
    primary: 'bg-gradient-to-r from-blue-600 to-sky-500',
    success: 'bg-gradient-to-r from-emerald-500 to-teal-500',
    info: 'bg-gradient-to-r from-sky-500 to-cyan-500',
    violet: 'bg-gradient-to-r from-blue-500 to-indigo-500',
    warning: 'bg-gradient-to-r from-amber-500 to-orange-500',
  }[tone]
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemax={max}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-muted/90', className)}
    >
      <div
        className={cn('h-full rounded-full transition-all duration-500 ease-out', fill)}
        style={{ width: `${pct}%` }}
      />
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
  inverted = false,
  className,
}: {
  value: number
  max?: number
  display?: string
  subtitle?: string
  size?: number
  stroke?: number
  inverted?: boolean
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
          className={inverted ? 'stroke-white/20' : 'stroke-muted'}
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
          className={cn(
            'transition-[stroke-dashoffset] duration-700',
            inverted ? 'stroke-amber-300' : 'stroke-primary',
          )}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className={cn(
            'font-bold leading-none',
            inverted ? 'text-white' : 'text-foreground',
            size <= 64 ? 'text-xs' : 'text-xl',
          )}
        >
          {display ?? `${Math.round(ratio * 100)}%`}
        </span>
        {subtitle && size > 64 && (
          <span
            className={cn(
              'mt-1 text-[11px] font-medium',
              inverted ? 'text-white/75' : 'text-muted-foreground',
            )}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  )
}
