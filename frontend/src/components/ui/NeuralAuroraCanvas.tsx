import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

interface Particle {
  x: number
  y: number
  r: number
  hue: 'blue' | 'cyan' | 'emerald' | 'violet'
  alpha: number
}

/**
 * Lightweight single-shot neural constellation backdrop.
 * Renders once at 1x DPR on mount and debounced resize (0% continuous CPU/GPU usage).
 */
export function NeuralAuroraCanvas({
  variant = 'dark',
  density = 28,
  className,
}: {
  variant?: 'dark' | 'light'
  density?: number
  className?: string
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let resizeTimer: number | null = null

    const colorFor = (hue: Particle['hue'], alpha: number) => {
      if (variant === 'dark') {
        if (hue === 'cyan') return `rgba(125, 211, 252, ${alpha})`
        if (hue === 'emerald') return `rgba(94, 234, 212, ${alpha})`
        if (hue === 'violet') return `rgba(196, 181, 253, ${alpha})`
        return `rgba(191, 219, 254, ${alpha})`
      }
      if (hue === 'cyan') return `rgba(14, 165, 233, ${alpha * 0.7})`
      if (hue === 'emerald') return `rgba(13, 148, 136, ${alpha * 0.65})`
      if (hue === 'violet') return `rgba(124, 58, 237, ${alpha * 0.58})`
      return `rgba(37, 99, 235, ${alpha * 0.65})`
    }

    const renderStatic = () => {
      const rect = canvas.parentElement?.getBoundingClientRect()
      if (!rect || rect.width < 10 || rect.height < 10) return
      const width = Math.floor(rect.width)
      const height = Math.floor(rect.height)
      canvas.width = width
      canvas.height = height
      ctx.clearRect(0, 0, width, height)

      // Deterministic pseudo-random seed so resizing doesn't flicker wildly
      let seed = (width * 31 + height * 17) & 0xffff
      const nextRand = () => {
        seed = (seed * 1664525 + 1013904223) % 4294967296
        return seed / 4294967296
      }

      const count = Math.max(12, Math.min(density, 28, Math.round((width * height) / 24000)))
      const hues: Particle['hue'][] = ['blue', 'cyan', 'emerald', 'violet']
      const particles: Particle[] = Array.from({ length: count }, (_, idx) => ({
        x: nextRand() * width,
        y: nextRand() * height,
        r: 1.4 + nextRand() * 2.0,
        hue: hues[idx % hues.length],
        alpha: 0.42 + nextRand() * 0.4,
      }))

      const linkDist = 145
      const linkDistSq = linkDist * linkDist

      // Single batched path for all edges
      ctx.beginPath()
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j]
          const dx = p.x - q.x
          const dy = p.y - q.y
          if (dx * dx + dy * dy < linkDistSq) {
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(q.x, q.y)
          }
        }
      }
      ctx.strokeStyle = variant === 'dark' ? 'rgba(147, 197, 253, 0.16)' : 'rgba(59, 130, 246, 0.11)'
      ctx.lineWidth = 1
      ctx.stroke()

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * 2.4, 0, Math.PI * 2)
        ctx.fillStyle = colorFor(p.hue, p.alpha * 0.18)
        ctx.fill()

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = colorFor(p.hue, p.alpha)
        ctx.fill()
      }
    }

    renderStatic()
    const ro = new ResizeObserver(() => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(renderStatic, 180)
    })
    if (canvas.parentElement) ro.observe(canvas.parentElement)

    return () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer)
      ro.disconnect()
    }
  }, [variant, density])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
    />
  )
}
