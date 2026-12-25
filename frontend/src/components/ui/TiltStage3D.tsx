import { useRef, useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * Interactive 3D perspective tilt wrapper with holographic cursor-following specular sheen.
 */
export function TiltStage3D({
  children,
  className,
  maxTilt = 8,
  glare = true,
}: {
  children: React.ReactNode
  className?: string
  maxTilt?: number
  glare?: boolean
}) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [transform, setTransform] = useState('perspective(1200px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)')
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, opacity: 0 })

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    const rotateY = (px - 0.5) * (maxTilt * 2)
    const rotateX = (0.5 - py) * (maxTilt * 2)
    setTransform(
      `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.012,1.012,1.012)`,
    )
    if (glare) {
      setGlarePos({ x: px * 100, y: py * 100, opacity: 1 })
    }
  }

  const handleLeave = () => {
    setTransform('perspective(1200px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)')
    if (glare) {
      setGlarePos((prev) => ({ ...prev, opacity: 0 }))
    }
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ transform, transformStyle: 'preserve-3d' }}
      className={cn(
        'relative transition-transform duration-300 ease-out will-change-transform',
        className,
      )}
    >
      {children}
      {glare && (
        <div
          aria-hidden
          style={{
            opacity: glarePos.opacity,
            background: `radial-gradient(280px circle at ${glarePos.x}% ${glarePos.y}%, rgba(255,255,255,0.22), transparent 65%)`,
          }}
          className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] transition-opacity duration-300"
        />
      )}
    </div>
  )
}
