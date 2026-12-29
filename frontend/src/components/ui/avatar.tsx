import { resolveMediaUrl } from '@/lib/api'
import { cn } from '@/lib/utils'

export function Avatar({
  name,
  src,
  shape = 'circle',
  size = 'md',
  className,
}: {
  name?: string | null
  src?: string | null
  shape?: 'circle' | 'square'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}) {
  const initials = (name ?? 'U')
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')

  const sizes = {
    sm: 'size-8 text-xs',
    md: 'size-9 text-sm',
    lg: 'size-12 text-base',
    xl: 'size-16 text-xl',
  }[size]

  const radius = shape === 'square' ? 'rounded-2xl' : 'rounded-full'

  const resolvedSrc = resolveMediaUrl(src)
  if (resolvedSrc) {
    return (
      <img
        src={resolvedSrc}
        alt={name ?? 'Avatar'}
        className={cn('object-cover', sizes, radius, className)}
      />
    )
  }

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-primary to-info font-bold text-white shadow-sm',
        sizes,
        radius,
        className,
      )}
      aria-hidden
    >
      {initials}
    </span>
  )
}
