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
    setElapsed(useSessionStore.getState().sessions[exerciseId]?.elapsed ?? 0)
    expiredRef.current = false
  }, [exerciseId])

  useEffect(() => {
    if (!options.running) return
    const id = window.setInterval(() => {
      setElapsed((prev) => prev + 1)
    }, 1000)
    return () => window.clearInterval(id)
  }, [exerciseId, options.running])

  useEffect(() => {
    if (elapsed > 0) {
      tickElapsed(exerciseId, elapsed)
    }
    if (timeLimit && elapsed >= timeLimit && !expiredRef.current) {
      expiredRef.current = true
      onExpireRef.current()
    }
  }, [elapsed, exerciseId, tickElapsed, timeLimit])

  const remaining = timeLimit ? Math.max(0, timeLimit - elapsed) : null
  return { elapsed, remaining }
}
