import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Headphones,
  Maximize,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Settings,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { formatClock } from '@/lib/utils'
import { toast } from '@/stores/toast'
import type { LectureSlide } from './lessonCurriculum'

interface CourseraVideoPlayerProps {
  videoUrl: string
  lessonTitle: string
  bandTarget?: string
  slides?: LectureSlide[]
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
  bandTarget,
  slides = [],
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
  const [voiceEnabled, setVoiceEnabled] = useState(true)
  const [boostOpen, setBoostOpen] = useState(false)
  const [boostEnabled, setBoostEnabled] = useState(false)
  const [speedIndex, setSpeedIndex] = useState(1)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(durationHint && durationHint > 0 ? durationHint : 806)

  const speed = SPEEDS[speedIndex]

  const activeSlideIndex = useMemo(() => {
    if (!slides.length) return -1
    let idx = 0
    for (let i = 0; i < slides.length; i++) {
      if (currentTime >= slides[i].startSec) idx = i
    }
    return idx
  }, [slides, currentTime])

  const activeSlide = activeSlideIndex >= 0 ? slides[activeSlideIndex] : null

  useEffect(() => {
    setSimulatedMode(videoUrl.includes('.local'))
    setPlaying(false)
    setCurrentTime(0)
    setDuration(durationHint && durationHint > 0 ? durationHint : 806)
    window.speechSynthesis?.cancel()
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

  // Optional Web Speech lecture narration synced to slide transitions in simulated interactive mode
  useEffect(() => {
    if (!simulatedMode || typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    if (!playing || muted || !voiceEnabled || !activeSlide) return

    const script = activeSlide.narration
    if (!script) return
    const utt = new SpeechSynthesisUtterance(script)
    utt.lang = 'en-GB'
    utt.rate = Math.min(1.5, Math.max(0.8, speed))
    window.speechSynthesis.speak(utt)

    return () => {
      window.speechSynthesis.cancel()
    }
  }, [simulatedMode, playing, muted, voiceEnabled, activeSlideIndex, activeSlide, speed])

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel()
    }
  }, [])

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

  const jumpToSlide = (index: number) => {
    if (!slides[index]) return
    const target = Math.max(0, Math.min(duration, slides[index].startSec))
    setCurrentTime(target)
    if (!simulatedMode && videoElRef.current) {
      videoElRef.current.currentTime = target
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
    if (next) window.speechSynthesis?.cancel()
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
          className="relative flex h-full w-full cursor-pointer flex-col justify-between overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_#1d4ed8_0%,_#0f172a_55%,_#020617_100%)] px-4 pb-16 pt-3.5 sm:px-6 sm:pt-4"
        >
          <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(#60a5fa_1px,transparent_1px)] [background-size:22px_22px]" />

          {/* Top Slide Navigation Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 flex flex-wrap items-center justify-between gap-2"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/35 bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-200">
                <Sparkles className="size-3 text-amber-300" />
                Bài giảng tương tác {bandTarget ? `· ${bandTarget}` : ''}
              </span>
              {slides.length > 0 && (
                <div className="hidden items-center gap-1 sm:flex">
                  {slides.map((s, idx) => (
                    <button
                      key={s.startSec}
                      type="button"
                      onClick={() => jumpToSlide(idx)}
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                        idx === activeSlideIndex
                          ? 'bg-white text-slate-950'
                          : 'bg-white/10 text-slate-200 hover:bg-white/20'
                      }`}
                    >
                      Slide {idx + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const next = !voiceEnabled
                  setVoiceEnabled(next)
                  if (!next) window.speechSynthesis?.cancel()
                }}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold transition-colors ${
                  voiceEnabled && !muted
                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                    : 'border-white/15 bg-white/5 text-slate-300'
                }`}
                title="Bật/tắt giọng đọc thuyết minh bài giảng"
              >
                <Headphones className="size-3" />
                {voiceEnabled && !muted ? 'Thuyết minh: Bật' : 'Thuyết minh: Tắt'}
              </button>
              {slides.length > 1 && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Slide trước"
                    disabled={activeSlideIndex <= 0}
                    onClick={() => jumpToSlide(activeSlideIndex - 1)}
                    className="rounded-lg bg-white/10 p-1 text-white hover:bg-white/20 disabled:opacity-35"
                  >
                    <ChevronLeft className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Slide tiếp theo"
                    disabled={activeSlideIndex >= slides.length - 1}
                    onClick={() => jumpToSlide(activeSlideIndex + 1)}
                    className="rounded-lg bg-white/10 p-1 text-white hover:bg-white/20 disabled:opacity-35"
                  >
                    <ChevronRight className="size-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Center Interactive Slide Content */}
          {activeSlide ? (
            <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto px-1 pb-16 pt-2">
              <div className="mx-auto my-auto w-full max-w-3xl rounded-2xl border border-white/15 bg-slate-900/75 p-3 shadow-2xl backdrop-blur-md sm:px-5 sm:py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-blue-500/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-300">
                    {activeSlide.tag}
                  </span>
                  <span className="font-mono text-[11px] text-slate-300">
                    {activeSlideIndex + 1} / {slides.length}
                  </span>
                </div>

                <h3 className="mt-1.5 text-sm font-extrabold leading-snug text-white sm:text-lg">
                  {activeSlide.heading}
                </h3>

                <ul className="mt-2 space-y-1 text-[11px] leading-snug text-slate-100 sm:text-[13px]">
                  {activeSlide.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-teal-400" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                {activeSlide.example && (
                  <div className="mt-2.5 rounded-xl border border-sky-400/30 bg-sky-950/60 px-3 py-2 text-[11px] leading-snug sm:text-xs">
                    <p className="font-bold text-sky-300">{activeSlide.example.label}</p>
                    <p className="mt-0.5 font-medium text-white/95">{activeSlide.example.text}</p>
                    {activeSlide.example.highlight && (
                      <p className="mt-0.5 text-[11px] text-amber-300">
                        → {activeSlide.example.highlight}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="relative z-10 my-auto text-center">
              <h3 className="text-lg font-bold text-white sm:text-2xl">{lessonTitle}</h3>
              <p className="mt-2 text-xs text-slate-300 sm:text-sm">
                {playing ? 'Đang phát bài giảng...' : 'Nhấn Play để bắt đầu xem bài giảng.'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Dismissible Audio Boost Callout Card */}
      {boostOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-4 top-14 z-20 flex max-w-sm items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-sky-300">
            <Headphones className="size-4" />
          </div>
          <div className="min-w-0 flex-1 pr-2">
            <p className="text-xs font-bold leading-snug text-slate-900 dark:text-white sm:text-sm">
              Cài đặt âm thanh bài giảng
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
              {boostEnabled
                ? 'Đã bật chế độ tăng cường âm lượng.'
                : 'Tự động tăng cường âm lượng cho bài giảng thu âm nhỏ.'}
            </p>
          </div>
          <button
            type="button"
            onClick={enableAudioBoost}
            className="shrink-0 rounded-lg border border-sky-600 px-3 py-1.5 text-xs font-semibold text-sky-700 transition-colors hover:bg-sky-50 dark:border-sky-400 dark:text-sky-300 dark:hover:bg-sky-950/60"
          >
            Bật ngay
          </button>
          <button
            type="button"
            aria-label="Đóng thông báo âm lượng"
            onClick={() => setBoostOpen(false)}
            className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* Bottom Coursera Control Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/95 via-black/80 to-transparent px-4 pb-3 pt-6"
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
