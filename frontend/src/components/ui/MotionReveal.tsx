import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * Bulletproof scroll-triggered smooth spring entrance animation (GPU transform + opacity).
 * Never stays stuck at opacity 0 on async mount or fast scroll.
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

    const checkInOrAboveViewport = () => {
      const rect = el.getBoundingClientRect()
      if (rect.top <= window.innerHeight + 60) {
        setVisible(true)
        return true
      }
      return false
    }

    if (checkInOrAboveViewport()) return

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries.some(
            (e) => e.isIntersecting || e.boundingClientRect.top <= window.innerHeight + 60,
          )
        ) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0, rootMargin: '60px 0px 60px 0px' },
    )
    observer.observe(el)

    const onScroll = () => {
      if (checkInOrAboveViewport()) {
        observer.disconnect()
        window.removeEventListener('scroll', onScroll)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const hiddenTransform = {
    up: 'translate-y-5',
    down: '-translate-y-5',
    left: 'translate-x-5',
    right: '-translate-x-5',
    scale: 'scale-95',
  }[direction]

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn(
        'transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
        visible ? 'translate-x-0 translate-y-0 scale-100 opacity-100' : `opacity-0 ${hiddenTransform}`,
        className,
      )}
    >
      {children}
    </div>
  )
}

/**
 * Cursor-following luminous spotlight card.
 */
export function SpotlightCard({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }

  return (
    <div onMouseMove={handleMouseMove} className={cn('card-spotlight', className)}>
      {children}
    </div>
  )
}

/**
 * Smooth easeOutExpo animated number counter that cleanly handles async API updates.
 */
export function AnimatedCounter({
  value,
  suffix = '',
  duration = 750,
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
