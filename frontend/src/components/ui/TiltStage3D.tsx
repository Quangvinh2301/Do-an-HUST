import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

/**
 * Zero-re-render 3D perspective tilt wrapper.
 * Mutates DOM transform directly inside requestAnimationFrame so hovering never re-renders React.
 */
export function TiltStage3D({
  children,
  className,
  maxTilt = 5,
}: {
  children: React.ReactNode
  className?: string
  maxTilt?: number
  glare?: boolean
}) {
  const ref = useRef<HTMLDivElement | null>(null)
  const rectRef = useRef<DOMRect | null>(null)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const handleEnter = () => {
    const el = ref.current
    if (!el) return
    rectRef.current = el.getBoundingClientRect()
  }

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current
    const rect = rectRef.current ?? el?.getBoundingClientRect()
    if (!el || !rect || rect.width === 0 || rect.height === 0) return
    const clientX = e.clientX
    const clientY = e.clientY
    if (rafRef.current !== null) return
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null
      const px = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
      const py = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height))
      const rotateY = (px - 0.5) * (maxTilt * 1.4)
      const rotateX = (0.5 - py) * (maxTilt * 1.4)
      el.style.transform = `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`
    })
  }

  const handleLeave = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    rectRef.current = null
    if (ref.current) {
      ref.current.style.transform = ''
    }
  }

  return (
    <div
      ref={ref}
      onMouseEnter={handleEnter}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={cn('relative transition-transform duration-200 ease-out', className)}
    >
      {children}
    </div>
  )
}
