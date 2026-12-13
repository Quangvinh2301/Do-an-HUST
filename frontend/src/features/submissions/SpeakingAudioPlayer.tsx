import { useEffect, useState } from 'react'
import { Headphones, Loader2, VolumeX } from 'lucide-react'
import { api, USE_MOCK } from '@/lib/api'

export function SpeakingAudioPlayer({
  submissionId,
  hasAudio,
}: {
  submissionId: string
  hasAudio?: boolean
}) {
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    if (USE_MOCK || hasAudio === false) {
      setUnavailable(true)
      return
    }
    let cancelled = false
    let objectUrl: string | null = null

    setLoading(true)
    setUnavailable(false)

    api
      .fetchSpeakingAudioBlob(submissionId)
      .then((blob) => {
        if (cancelled) return
        if (!blob || blob.size === 0) {
          setUnavailable(true)
          return
        }
        objectUrl = URL.createObjectURL(blob)
        setAudioUrl(objectUrl)
      })
      .catch(() => {
        if (!cancelled) setUnavailable(true)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl)
      }
    }
  }, [submissionId, hasAudio])

  if (loading) {
    return (
      <div className="flex items-center gap-2 rounded-xl border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
        <Loader2 className="size-4 animate-spin text-primary" />
        Đang tải bản ghi âm bài nói...
      </div>
    )
  }

  if (unavailable || !audioUrl) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-dashed bg-muted/30 px-4 py-3 text-xs text-muted-foreground">
        <VolumeX className="size-4 shrink-0" />
        Bản ghi âm không khả dụng cho lượt nộp này (có thể nộp ở chế độ demo hoặc đã hết hạn lưu trữ).
      </div>
    )
  }

  return (
    <div className="rounded-2xl border bg-primary-soft/25 p-4">
      <div className="mb-2 flex items-center gap-2 text-xs font-bold text-primary">
        <Headphones className="size-4" />
        Nghe lại bản ghi âm bài nói của bạn
      </div>
      <audio controls src={audioUrl} className="w-full" preload="metadata" />
    </div>
  )
}
