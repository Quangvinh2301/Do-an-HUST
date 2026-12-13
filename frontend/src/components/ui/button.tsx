import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const VARIANTS = {
  primary:
    'bg-gradient-to-r from-indigo-600 via-primary to-violet-500 text-primary-foreground shadow-[0_6px_18px_-4px_rgba(99,102,241,0.48)] hover:brightness-110 hover:shadow-[0_10px_24px_-4px_rgba(99,102,241,0.6)]',
  lavender:
    'bg-primary-soft text-primary border border-primary/15 hover:bg-primary/20 hover:border-primary/30',
  outline:
    'border bg-surface/90 text-foreground hover:border-primary/40 hover:bg-primary-soft/30 hover:text-primary',
  ghost: 'text-foreground hover:bg-muted/80',
  danger:
    'bg-gradient-to-r from-rose-600 to-danger text-white shadow-sm hover:brightness-110',
  success:
    'bg-gradient-to-r from-emerald-600 to-success text-white shadow-sm hover:brightness-110',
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
      'inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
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
