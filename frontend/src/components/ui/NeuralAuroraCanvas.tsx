import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  hue: 'blue' | 'cyan' | 'emerald' | 'violet'
  alpha: number
  phase: number
}

interface SynapsePulse {
  from: number
  to: number
  t: number
  speed: number
  hue: 'cyan' | 'emerald' | 'amber'
}

/**
 * Silky 60fps HTML5 Canvas neural constellation with traveling synapse light-pulses
 * and smooth cursor magnetism.
 */
export function NeuralAuroraCanvas({
  variant = 'dark',
  density = 36,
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

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let rafId = 0
    let width = 0
    let height = 0
    let tick = 0
    const mouse = { x: -9999, y: -9999, active: false }
    let particles: Particle[] = []
    let pulses: SynapsePulse[] = []

    const initParticles = () => {
      const count = Math.max(18, Math.min(density, Math.round((width * height) / 18500)))
      const hues: Particle['hue'][] = ['blue', 'cyan', 'emerald', 'violet']
      particles = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.44,
        vy: (Math.random() - 0.5) * 0.44,
        r: 1.4 + Math.random() * 2.2,
        hue: hues[idx % hues.length],
        alpha: 0.45 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
      }))
      pulses = []
    }

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect()
      if (!rect) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      initParticles()
    }

    resize()
    const ro = new ResizeObserver(resize)
    if (canvas.parentElement) ro.observe(canvas.parentElement)

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouse.x = e.clientX - rect.left
      mouse.y = e.clientY - rect.top
      mouse.active =
        mouse.x >= 0 && mouse.x <= rect.width && mouse.y >= 0 && mouse.y <= rect.height
    }
    const onLeave = () => {
      mouse.active = false
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('mouseout', onLeave)

    const colorFor = (hue: Particle['hue'], alpha: number) => {
      if (variant === 'dark') {
        if (hue === 'cyan') return `rgba(125, 211, 252, ${alpha})`
        if (hue === 'emerald') return `rgba(94, 234, 212, ${alpha})`
        if (hue === 'violet') return `rgba(196, 181, 253, ${alpha})`
        return `rgba(191, 219, 254, ${alpha})`
      }
      if (hue === 'cyan') return `rgba(14, 165, 233, ${alpha * 0.76})`
      if (hue === 'emerald') return `rgba(13, 148, 136, ${alpha * 0.72})`
      if (hue === 'violet') return `rgba(124, 58, 237, ${alpha * 0.65})`
      return `rgba(37, 99, 235, ${alpha * 0.72})`
    }

    const pulseColor = (hue: SynapsePulse['hue'], alpha: number) => {
      if (hue === 'amber') return `rgba(253, 224, 71, ${alpha})`
      if (hue === 'emerald') return `rgba(94, 234, 212, ${alpha})`
      return `rgba(125, 211, 252, ${alpha})`
    }

    const drawFrame = () => {
      tick += 0.025
      ctx.clearRect(0, 0, width, height)
      const linkDist = 136
      const activePairs: [number, number][] = []

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        if (!reducedMotion) {
          p.x += p.vx
          p.y += p.vy
          if (p.x < 0 || p.x > width) p.vx *= -1
          if (p.y < 0 || p.y > height) p.vy *= -1

          if (mouse.active) {
            const dx = mouse.x - p.x
            const dy = mouse.y - p.y
            const dist = Math.hypot(dx, dy)
            if (dist > 18 && dist < 175) {
              p.x += (dx / dist) * 0.36
              p.y += (dy / dist) * 0.36
            }
          }
        }

        // Draw neural edge connections
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j]
          const dist = Math.hypot(p.x - q.x, p.y - q.y)
          if (dist < linkDist) {
            activePairs.push([i, j])
            const strength = (1 - dist / linkDist) * (variant === 'dark' ? 0.28 : 0.18)
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(q.x, q.y)
            ctx.strokeStyle =
              variant === 'dark'
                ? `rgba(147, 197, 253, ${strength})`
                : `rgba(59, 130, 246, ${strength})`
            ctx.lineWidth = 1
            ctx.stroke()
          }
        }

        // Tactile link to cursor
        if (mouse.active) {
          const mDist = Math.hypot(p.x - mouse.x, p.y - mouse.y)
          if (mDist < 160) {
            const strength = (1 - mDist / 160) * (variant === 'dark' ? 0.48 : 0.32)
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(mouse.x, mouse.y)
            ctx.strokeStyle =
              variant === 'dark'
                ? `rgba(94, 234, 212, ${strength})`
                : `rgba(13, 148, 136, ${strength})`
            ctx.lineWidth = 1.15
            ctx.stroke()
          }
        }

        // Soft glowing halo + bright core
        const twinkle = 0.72 + Math.sin(tick * 1.8 + p.phase) * 0.28
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * 2.6, 0, Math.PI * 2)
        ctx.fillStyle = colorFor(p.hue, p.alpha * 0.18 * twinkle)
        ctx.fill()

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = colorFor(p.hue, p.alpha * twinkle)
        ctx.fill()
      }

      // Spawn and render traveling synapse light packets along live edges
      if (!reducedMotion && activePairs.length > 0 && pulses.length < 7 && Math.random() < 0.08) {
        const [from, to] = activePairs[Math.floor(Math.random() * activePairs.length)]
        const pulseHues: SynapsePulse['hue'][] = ['cyan', 'emerald', 'amber']
        pulses.push({
          from,
          to,
          t: 0,
          speed: 0.016 + Math.random() * 0.016,
          hue: pulseHues[Math.floor(Math.random() * pulseHues.length)],
        })
      }

      for (let k = pulses.length - 1; k >= 0; k--) {
        const pl = pulses[k]
        pl.t += pl.speed
        const a = particles[pl.from]
        const b = particles[pl.to]
        if (!a || !b || pl.t >= 1) {
          pulses.splice(k, 1)
          continue
        }
        const px = a.x + (b.x - a.x) * pl.t
        const py = a.y + (b.y - a.y) * pl.t
        const fade = Math.sin(pl.t * Math.PI)
        const mult = variant === 'dark' ? 1 : 0.75

        ctx.beginPath()
        ctx.arc(px, py, 5.2, 0, Math.PI * 2)
        ctx.fillStyle = pulseColor(pl.hue, 0.25 * fade * mult)
        ctx.fill()

        ctx.beginPath()
        ctx.arc(px, py, 2.1, 0, Math.PI * 2)
        ctx.fillStyle = pulseColor(pl.hue, 0.95 * fade * mult)
        ctx.fill()
      }

      if (!reducedMotion && !document.hidden) {
        rafId = requestAnimationFrame(drawFrame)
      }
    }

    drawFrame()
    const onVisibility = () => {
      if (!document.hidden && !reducedMotion) {
        cancelAnimationFrame(rafId)
        rafId = requestAnimationFrame(drawFrame)
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseout', onLeave)
      document.removeEventListener('visibilitychange', onVisibility)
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
