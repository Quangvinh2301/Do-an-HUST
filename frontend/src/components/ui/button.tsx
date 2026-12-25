import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const VARIANTS = {
  primary:
    'btn-shimmer bg-gradient-to-r from-blue-600 via-blue-600 to-teal-600 text-white shadow-[0_8px_22px_-6px_rgba(37,99,235,0.58)] hover:-translate-y-[1px] hover:shadow-[0_12px_28px_-6px_rgba(37,99,235,0.68)] hover:brightness-105',
  lavender:
    'bg-primary-soft text-primary hover:-translate-y-[1px] hover:bg-primary/15',
  outline:
    'border border-border bg-surface/90 text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:-translate-y-[1px] hover:border-primary/45 hover:bg-primary-soft/45',
  ghost: 'text-muted-foreground hover:bg-muted/75 hover:text-foreground',
  danger: 'bg-danger text-white shadow-sm hover:-translate-y-[1px] hover:bg-danger/90',
  success: 'bg-success text-white shadow-sm hover:-translate-y-[1px] hover:bg-success/90',
} as const

const SIZES = {
  sm: 'h-9 rounded-xl px-3.5 text-sm',
  md: 'h-10 rounded-xl px-4 text-sm',
  lg: 'h-11 rounded-xl px-5 text-base',
  icon: 'size-9 rounded-xl',
} as const

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS
  size?: keyof typeof SIZES
  loading?: boolean
  asChild?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = 'primary', size = 'md', loading, asChild, children, disabled, ...props },
    ref,
  ) => {
    const classes = cn(
      'inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition-all duration-200 ease-out active:scale-[0.975] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
      VARIANTS[variant],
      SIZES[size],
      className,
    )

    if (asChild) {
      return (
        <Slot ref={ref} className={classes} {...props}>
          {children}
        </Slot>
      )
    }

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={classes}
        {...props}
      >
        {loading && <Loader2 className="animate-spin" />}
        {children}
      </button>
    )
  },
)
Button.displayName = 'Button'
