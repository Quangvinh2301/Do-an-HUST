import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Loader2, RefreshCw, Server } from 'lucide-react'
import {
  type BackendWakeStatus,
  getBackendWakeStatus,
  pingBackendHealth,
} from '@/lib/api'

export function ServerWakeBanner() {
  const qc = useQueryClient()
  const [status, setStatus] = useState<BackendWakeStatus>(getBackendWakeStatus)
  const [elapsedSec, setElapsedSec] = useState(0)
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    const onStatus = (ev: Event) => {
      const detail = (ev as CustomEvent<BackendWakeStatus>).detail
      if (detail) setStatus(detail)
    }
    const onReady = () => {
      void qc.invalidateQueries()
    }
    window.addEventListener('backend:status', onStatus)
    window.addEventListener('backend:ready', onReady)
    return () => {
      window.removeEventListener('backend:status', onStatus)
      window.removeEventListener('backend:ready', onReady)
    }
  }, [qc])

  useEffect(() => {
    if (!status.waking) {
      setElapsedSec(0)
      return
    }
    const startMs = status.startedAt ?? Date.now()
    setElapsedSec(Math.max(1, Math.floor((Date.now() - startMs) / 1000)))

    const tick = window.setInterval(() => {
      setElapsedSec(Math.max(1, Math.floor((Date.now() - startMs) / 1000)))
    }, 1000)

    const poller = window.setInterval(() => {
      void pingBackendHealth(12_000)
    }, 8_000)

    return () => {
      window.clearInterval(tick)
      window.clearInterval(poller)
    }
  }, [status.waking, status.startedAt])

  if (!status.waking) return null

  const progressPct = Math.min(95, Math.max(10, Math.round((elapsedSec / 75) * 100)))

  const handleManualCheck = async () => {
    if (checking) return
    setChecking(true)
    try {
      const ok = await pingBackendHealth(15_000)
      if (ok) {
        void qc.invalidateQueries()
      }
    } finally {
      setChecking(false)
    }
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-3 top-3 z-[70] mx-auto max-w-2xl overflow-hidden rounded-2xl border border-primary/35 bg-surface/95 shadow-2xl ring-1 ring-primary/20 backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Loader2 className="size-4 animate-spin" />
          </span>
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 font-bold text-foreground">
              <Server className="size-3.5 shrink-0 text-primary" />
              <span className="truncate">
                Máy chủ đang khởi động lại ({elapsedSec}s)
              </span>
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              Hệ thống đang đánh thức máy chủ Render (thường mất 30–75 giây) và sẽ tự tải lại toàn bộ dữ liệu ngay khi sẵn sàng.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleManualCheck}
          disabled={checking}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-border/80 bg-muted/60 px-2.5 py-1.5 text-[11px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-primary-soft hover:text-primary disabled:opacity-60"
        >
          <RefreshCw className={`size-3 ${checking ? 'animate-spin' : ''}`} />
          Thử ngay
        </button>
      </div>
      <div className="h-1 w-full bg-muted/60">
        <div
          className="h-full bg-gradient-to-r from-blue-600 via-indigo-500 to-teal-400 transition-all duration-1000"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </div>
  )
}
