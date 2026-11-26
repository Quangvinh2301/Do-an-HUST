import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

const TONES = {
  primary: 'bg-primary text-primary-foreground',
  lavender: 'bg-primary-soft text-primary',
  success: 'bg-success text-white',
  'success-soft': 'bg-success-soft text-success',
  neutral: 'bg-neutral-pill text-white',
  info: 'bg-info-soft text-info',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  muted: 'bg-muted text-muted-foreground',
} as const

export function Badge({
  tone = 'muted',
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: keyof typeof TONES }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold leading-5',
        TONES[tone],
        className,
      )}
      {...props}
    />
  )
}
