import { useEffect, useRef, useState } from 'react'
import {
  FileText,
  Headphones,
  Maximize,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Settings,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { formatClock } from '@/lib/utils'
import { toast } from '@/stores/toast'

interface CourseraVideoPlayerProps {
  videoUrl: string
  lessonTitle: string
  durationHint?: number | null
  seekRequest?: { time: number; seq: number } | null
  wideMode?: boolean
  onToggleWide?: () => void
  onTimeChange?: (seconds: number) => void
  onVideoRef?: (el: HTMLVideoElement | null) => void
  onOpenTranscript?: () => void
  onEnded?: () => void
}

const SPEEDS = [0.75, 1, 1.25, 1.5, 2]

function extractYoutubeId(url: string): string | null {
  const m = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/,
  )
  return m ? m[1] : null
}

export function CourseraVideoPlayer({
  videoUrl,
  lessonTitle,
  durationHint,
  seekRequest,
  wideMode = false,
  onToggleWide,
  onTimeChange,
  onVideoRef,
  onOpenTranscript,
  onEnded,
}: CourseraVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const videoElRef = useRef<HTMLVideoElement | null>(null)

  const youtubeId = extractYoutubeId(videoUrl)
  const isLocalPlaceholder = videoUrl.includes('.local')

  const [simulatedMode, setSimulatedMode] = useState(isLocalPlaceholder)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [boostOpen, setBoostOpen] = useState(true)
  const [boostEnabled, setBoostEnabled] = useState(false)
  const [speedIndex, setSpeedIndex] = useState(1)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(durationHint && durationHint > 0 ? durationHint : 806)

  const speed = SPEEDS[speedIndex]

  useEffect(() => {
    setSimulatedMode(videoUrl.includes('.local'))
    setPlaying(false)
    setCurrentTime(0)
    setDuration(durationHint && durationHint > 0 ? durationHint : 806)
  }, [videoUrl, durationHint])

  useEffect(() => {
    onTimeChange?.(Math.floor(currentTime))
  }, [currentTime, onTimeChange])

  useEffect(() => {
    if (!seekRequest) return
    const target = Math.max(0, Math.min(duration, seekRequest.time))
    setCurrentTime(target)
    if (!simulatedMode && videoElRef.current) {
      videoElRef.current.currentTime = target
    }
  }, [seekRequest, duration, simulatedMode])

  const onEndedRef = useRef(onEnded)
  onEndedRef.current = onEnded

  useEffect(() => {
    if (!simulatedMode || !playing) return
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => Math.min(duration, prev + 1))
    }, Math.round(1000 / speed))
    return () => window.clearInterval(interval)
  }, [simulatedMode, playing, speed, duration])

  useEffect(() => {
    if (simulatedMode && playing && currentTime >= duration && duration > 0) {
      setPlaying(false)
      onEndedRef.current?.()
    }
  }, [simulatedMode, playing, currentTime, duration])

  if (youtubeId) {
    return (
      <div className="overflow-hidden rounded-xl bg-slate-950">
        <iframe
          src={`https://www.youtube.com/embed/${youtubeId}?rel=0`}
          title={lessonTitle}
          className="aspect-video w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    )
  }

  const togglePlay = () => {
    if (simulatedMode) {
      setPlaying((p) => !p)
      return
    }
    const el = videoElRef.current
    if (!el) return
    if (el.paused) {
      void el.play()
    } else {
      el.pause()
    }
  }

  const seekBy = (delta: number) => {
    const target = Math.max(0, Math.min(duration, currentTime + delta))
    setCurrentTime(target)
    if (!simulatedMode && videoElRef.current) {
      videoElRef.current.currentTime = target
    }
  }

  const handleScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    const target = Math.round(ratio * duration)
    setCurrentTime(target)
    if (!simulatedMode && videoElRef.current) {
      videoElRef.current.currentTime = target
    }
  }

  const cycleSpeed = () => {
    const nextIdx = (speedIndex + 1) % SPEEDS.length
    setSpeedIndex(nextIdx)
    if (!simulatedMode && videoElRef.current) {
      videoElRef.current.playbackRate = SPEEDS[nextIdx]
    }
  }

  const toggleMute = () => {
    const next = !muted
    setMuted(next)
    if (!simulatedMode && videoElRef.current) {
      videoElRef.current.muted = next
    }
  }

  const enableAudioBoost = () => {
    setBoostEnabled(true)
    setBoostOpen(false)
    setMuted(false)
    if (!simulatedMode && videoElRef.current) {
      videoElRef.current.muted = false
      videoElRef.current.volume = 1
    }
    toast.success('Đã bật tự động tăng âm lượng bài giảng')
  }

  const handleFullscreen = () => {
    const el = containerRef.current
    if (!el) return
    if (document.fullscreenElement) {
      void document.exitFullscreen()
    } else {
      void el.requestFullscreen?.()
    }
  }

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0

  return (
    <div
      ref={containerRef}
      className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-950 text-white select-none"
    >
      {!simulatedMode ? (
        <video
          ref={(el) => {
            videoElRef.current = el
            onVideoRef?.(el)
          }}
          key={videoUrl}
          src={videoUrl}
          onClick={togglePlay}
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration
            if (Number.isFinite(d) && d > 0) setDuration(Math.floor(d))
          }}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            setPlaying(false)
            onEnded?.()
          }}
          onError={() => {
            setSimulatedMode(true)
            onVideoRef?.(null)
          }}
          className="h-full w-full cursor-pointer object-contain bg-slate-950"
        />
      ) : (
        <div
          onClick={togglePlay}
          className="relative flex h-full w-full cursor-pointer flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_#1e3a8a_0%,_#090d1f_55%,_#020617_100%)] p-6 text-center"
        >
          <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(#60a5fa_1px,transparent_1px)] [background-size:22px_22px]" />
          <div className="relative z-10 max-w-lg space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-sky-300">
              IELTS Lecture Video {boostEnabled ? '· Audio Boost On' : ''}
            </span>
            <h3 className="text-lg font-bold text-white sm:text-2xl">{lessonTitle}</h3>
            <p className="text-xs text-slate-300 sm:text-sm">
              {playing
                ? 'Đang phát bài giảng — bạn có thể ghi chú theo mốc thời gian ở thanh bên phải.'
                : 'Nhấn Play để bắt đầu xem bài giảng.'}
            </p>
            <div className="pt-2">
              <span className="inline-flex size-14 items-center justify-center rounded-full bg-white/15 backdrop-blur transition-transform hover:scale-105">
                {playing ? (
                  <Pause className="size-6 fill-current" />
                ) : (
                  <Play className="size-6 translate-x-0.5 fill-current" />
                )}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Dismissible Audio Boost Callout Card */}
      {boostOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-4 top-4 z-20 flex max-w-sm items-start gap-3 rounded-xl bg-white p-3.5 text-slate-900 shadow-2xl"
        >
          <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <Headphones className="size-4" />
          </div>
          <div className="min-w-0 flex-1 pr-2">
            <p className="text-xs font-bold leading-snug text-slate-900 sm:text-sm">
              Âm lượng video hơi nhỏ?
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
              Tự động tăng cường âm lượng cho video thu âm nhỏ.
            </p>
          </div>
          <button
            type="button"
            onClick={enableAudioBoost}
            className="shrink-0 rounded-lg border border-sky-600 px-3 py-1.5 text-xs font-semibold text-sky-700 transition-colors hover:bg-sky-50"
          >
            Bật ngay
          </button>
          <button
            type="button"
            aria-label="Đóng thông báo âm lượng"
            onClick={() => setBoostOpen(false)}
            className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* Bottom Coursera Control Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/75 to-transparent px-4 pb-3 pt-6"
      >
        <div
          role="slider"
          aria-label="Thanh tua video"
          aria-valuemin={0}
          aria-valuemax={duration}
          aria-valuenow={Math.floor(currentTime)}
          tabIndex={0}
          onClick={handleScrub}
          className="group relative mb-3 h-1.5 w-full cursor-pointer rounded-full bg-white/30"
        >
          <div
            className="h-full rounded-full bg-sky-400 transition-all"
            style={{ width: `${progressPct}%` }}
          />
          <span
            className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-300 shadow"
            style={{ left: `${progressPct}%` }}
          />
        </div>

        <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? 'Tạm dừng' : 'Phát'}
              className="rounded-lg p-1.5 hover:bg-white/15"
            >
              {playing ? (
                <Pause className="size-4 fill-current sm:size-5" />
              ) : (
                <Play className="size-4 fill-current sm:size-5" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Bật tiếng' : 'Tắt tiếng'}
              className="rounded-lg p-1.5 hover:bg-white/15"
            >
              {muted ? (
                <VolumeX className="size-4 sm:size-5" />
              ) : (
                <Volume2 className="size-4 sm:size-5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => seekBy(-10)}
              aria-label="Tua lùi 10 giây"
              title="Tua lùi 10 giây"
              className="inline-flex items-center gap-0.5 rounded-lg p-1.5 hover:bg-white/15"
            >
              <RotateCcw className="size-4" />
              <span className="text-[10px] font-bold">10</span>
            </button>

            <span className="font-mono text-xs tabular-nums text-white/90 sm:text-sm">
              {formatClock(currentTime)} / {formatClock(duration)}
            </span>

            <button
              type="button"
              onClick={() => seekBy(10)}
              aria-label="Tua tới 10 giây"
              title="Tua tới 10 giây"
              className="inline-flex items-center gap-0.5 rounded-lg p-1.5 hover:bg-white/15"
            >
              <RotateCw className="size-4" />
              <span className="text-[10px] font-bold">10</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={cycleSpeed}
              title="Tốc độ phát"
              className="rounded-lg px-2 py-1 font-mono text-xs font-bold hover:bg-white/15"
            >
              {speed}x
            </button>

            <button
              type="button"
              onClick={() => setBoostOpen((o) => !o)}
              aria-label="Cài đặt âm thanh"
              title="Cài đặt âm thanh"
              className="rounded-lg p-1.5 hover:bg-white/15"
            >
              <Settings className="size-4 sm:size-5" />
            </button>

            {onOpenTranscript && (
              <button
                type="button"
                onClick={onOpenTranscript}
                aria-label="Mở Transcript"
                title="Transcript bài giảng"
                className="rounded-lg p-1.5 hover:bg-white/15"
              >
                <FileText className="size-4 sm:size-5" />
              </button>
            )}

            {onToggleWide && (
              <button
                type="button"
                onClick={onToggleWide}
                aria-label="Chế độ rạp chiếu"
                title={wideMode ? 'Thu gọn khung' : 'Mở rộng khung'}
                className="hidden rounded-lg p-1.5 hover:bg-white/15 sm:inline-flex"
              >
                <Monitor className="size-4 sm:size-5" />
              </button>
            )}

            <button
              type="button"
              onClick={handleFullscreen}
              aria-label="Toàn màn hình"
              title="Toàn màn hình"
              className="rounded-lg p-1.5 hover:bg-white/15"
            >
              <Maximize className="size-4 sm:size-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
