import { useEffect, useRef, useState } from 'react'
import { useSessionStore } from '@/stores/session'

export function useRunnerTimer(
  exerciseId: string,
  timeLimit: number | null,
  options: { running: boolean; onExpire: () => void },
) {
  const savedElapsed = useSessionStore((s) => s.sessions[exerciseId]?.elapsed ?? 0)
  const tickElapsed = useSessionStore((s) => s.tickElapsed)
  const [elapsed, setElapsed] = useState(savedElapsed)
  const onExpireRef = useRef(options.onExpire)
  onExpireRef.current = options.onExpire
  const expiredRef = useRef(false)

  useEffect(() => {
    if (!options.running) return
    const id = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1
        tickElapsed(exerciseId, next)
        if (timeLimit && next >= timeLimit && !expiredRef.current) {
          expiredRef.current = true
          window.setTimeout(() => onExpireRef.current(), 0)
        }
        return next
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [exerciseId, options.running, tickElapsed, timeLimit])

  const remaining = timeLimit ? Math.max(0, timeLimit - elapsed) : null
  return { elapsed, remaining }
}
