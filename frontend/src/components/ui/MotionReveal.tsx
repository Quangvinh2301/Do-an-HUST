import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

// Single shared IntersectionObserver across all Reveal instances (avoids 20+ scroll listeners)
type RevealCallback = () => void
const revealCallbacks = new WeakMap<Element, RevealCallback>()
let sharedObserver: IntersectionObserver | null = null

function getSharedObserver(): IntersectionObserver | null {
  if (typeof IntersectionObserver === 'undefined') return null
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 80) {
            const cb = revealCallbacks.get(entry.target)
            if (cb) {
              revealCallbacks.delete(entry.target)
              sharedObserver?.unobserve(entry.target)
              cb()
            }
          }
        }
      },
      { threshold: 0.01, rootMargin: '80px 0px 80px 0px' },
    )
  }
  return sharedObserver
}

/**
 * Lightweight scroll-triggered entrance (single shared IO, no scroll listeners, no permanent will-change).
 */
export function Reveal({
  children,
  className,
  delay = 0,
  direction = 'up',
}: {
  children: React.ReactNode
  className?: string
  delay?: number
  direction?: 'up' | 'down' | 'left' | 'right' | 'scale'
}) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // Immediately reveal if already in or above viewport (prevents blank cards on dynamic loads)
    if (el.getBoundingClientRect().top <= window.innerHeight + 120) {
      setVisible(true)
      return
    }

    const obs = getSharedObserver()
    if (!obs) {
      setVisible(true)
      return
    }

    revealCallbacks.set(el, () => setVisible(true))
    obs.observe(el)

    // Safety guard: never leave elements permanently invisible if IO misses a layout shift
    const fallbackTimer = window.setTimeout(() => {
      if (el.getBoundingClientRect().top <= window.innerHeight + 240) {
        setVisible(true)
      }
    }, 900)

    return () => {
      window.clearTimeout(fallbackTimer)
      revealCallbacks.delete(el)
      obs.unobserve(el)
    }
  }, [])

  const hiddenTransform = {
    up: 'translate-y-3',
    down: '-translate-y-3',
    left: 'translate-x-3',
    right: '-translate-x-3',
    scale: 'scale-[0.98]',
  }[direction]

  return (
    <div
      ref={ref}
      style={delay > 0 ? { transitionDelay: `${Math.min(delay, 220)}ms` } : undefined}
      className={cn(
        'transition-[transform,opacity] duration-300 ease-out',
        visible ? 'translate-x-0 translate-y-0 scale-100 opacity-100' : `opacity-0 ${hiddenTransform}`,
        className,
      )}
    >
      {children}
    </div>
  )
}

/**
 * rAF-throttled cursor spotlight card (caches bounding rect on mouseenter to prevent layout thrashing).
 */
export function SpotlightCard({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const rectRef = useRef<DOMRect | null>(null)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    rectRef.current = e.currentTarget.getBoundingClientRect()
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    const rect = rectRef.current
    if (!rect || rafRef.current !== null) return
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null
      el.style.setProperty('--mx', `${x}px`)
      el.style.setProperty('--my', `${y}px`)
    })
  }

  const handleMouseLeave = () => {
    rectRef.current = null
  }

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn('card-spotlight', className)}
    >
      {children}
    </div>
  )
}

/**
 * Smooth easeOutExpo animated number counter.
 */
export function AnimatedCounter({
  value,
  suffix = '',
  duration = 550,
}: {
  value: number
  suffix?: string
  duration?: number
}) {
  const [display, setDisplay] = useState(value)
  const currentRef = useRef(value)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }

    const from = currentRef.current
    const to = value

    if (from === to) {
      setDisplay(to)
      return
    }

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion || to === 0) {
      currentRef.current = to
      setDisplay(to)
      return
    }

    const start = performance.now()
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress)
      const nextVal = Math.round(from + (to - from) * eased)
      currentRef.current = nextVal
      setDisplay(nextVal)
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        rafRef.current = null
      }
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [value, duration])

  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  )
}
