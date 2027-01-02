import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  Bell,
  BellOff,
  Camera,
  ChevronDown,
  ChevronUp,
  GripHorizontal,
  Sparkles,
  Star,
  StopCircle,
} from 'lucide-react'
import {
  EngagementEngine,
  type AttentionLevel,
  type ContentType,
  type EngagementSummary,
} from '@ai-sdk/browser/engine.js'
import {
  computeEface,
  LEVEL_LABEL_VI,
  SATISFACTION_LABEL_VI,
  type SatisfactionLevel,
} from '@ai-sdk/core/index.js'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { api, errorMessage } from '@/lib/api'
import { cn, formatClock } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/stores/toast'

const CUSTOM_MP_BASE = (import.meta.env.VITE_MEDIAPIPE_BASE_URL as string | undefined)?.replace(
  /\/$/,
  '',
)
const MP_BASE = CUSTOM_MP_BASE || '/mediapipe'
const MODEL_URL = `${MP_BASE}/face_landmarker.task`

let landmarkerPromise: Promise<unknown> | null = null
export function loadLandmarker() {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      const mod = await import(/* @vite-ignore */ `${MP_BASE}/vision_bundle.mjs`)
      const { FaceLandmarker, FilesetResolver } = mod as {
        FaceLandmarker: { createFromOptions: (fs: unknown, opts: unknown) => Promise<unknown> }
        FilesetResolver: { forVisionTasks: (path: string) => Promise<unknown> }
      }
      const fileset = await FilesetResolver.forVisionTasks(`${MP_BASE}/wasm`)
      const opts = (delegate: 'GPU' | 'CPU') => ({
        baseOptions: { modelAssetPath: MODEL_URL, delegate },
        runningMode: 'VIDEO',
        numFaces: 1,
        outputFaceBlendshapes: true,
        outputFacialTransformationMatrixes: true,
      })
      try {
        return await FaceLandmarker.createFromOptions(fileset, opts('GPU'))
      } catch {
        return await FaceLandmarker.createFromOptions(fileset, opts('CPU'))
      }
    })()
    landmarkerPromise.catch(() => {
      landmarkerPromise = null
    })
  }
  return landmarkerPromise
}

function playAlertBeep() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(780, ctx.currentTime)
    gain.gain.setValueAtTime(0.08, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.35)
    osc.onended = () => {
      void ctx.close()
    }
  } catch {
    // Bo qua neu trinh duyet chan phat am thanh tu dong
  }
}

function toLocalIsoDateTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v))
}

export interface InitialAiSession {
  stream: MediaStream
  landmarker: unknown
  sessionId: string
}

interface SatisfactionDisplay {
  sindex: number
  level: string
  eface: number | null
  etext: number | null
  stars: number | null
  sentimentLabel: string | null
  model: string | null
  savedToDb: boolean
}

export interface AiExpressionWindowPayload {
  valence_mean: number | null
  frames: number
  face_present_ratio: number | null
  expression: { positive: number; neutral: number; negative: number; confused: number } | null
}

export interface AiTrackingSummary {
  focusScore: number | null
  distractions: number
  totalDurationSec: number
  focusedDurationSec: number
  eface: number | null
  sindex: number | null
  level: string
  savedToDb: boolean
  sessionId?: string | null
  expressionWindows?: AiExpressionWindowPayload[]
  etext?: number | null
  stars?: number | null
  sentimentLabel?: string | null
  model?: string | null
}

export interface AiEngagementWidgetHandle {
  finishTracking: () => Promise<AiTrackingSummary | null>
}

export interface AiEngagementWidgetProps {
  variant?: 'card' | 'floating'
  lessonId?: string
  contentType?: ContentType
  lessonVideo?: HTMLVideoElement | null
  initialAi?: InitialAiSession | null
  defaultExpanded?: boolean
  floatingPositionClass?: string
  onFeedbackSaved?: (summary: AiTrackingSummary) => void
}

export const AiEngagementWidget = forwardRef<AiEngagementWidgetHandle, AiEngagementWidgetProps>(
  function AiEngagementWidget(
    {
      variant = 'card',
      lessonId,
      contentType = 'VIDEO',
      lessonVideo = null,
      initialAi = null,
      defaultExpanded,
      floatingPositionClass = 'bottom-4 left-4',
      onFeedbackSaved,
    },
    ref,
  ) {
    const finishedSummaryRef = useRef<AiTrackingSummary | null>(null)
  const user = useAuthStore((s) => s.user)
  const cameraVideoRef = useRef<HTMLVideoElement | null>(null)
  const engineRef = useRef<EngagementEngine | null>(null)
  const sessionIdRef = useRef<string | null>(null)
  const summaryRef = useRef<EngagementSummary | null>(null)
  const focusedSecRef = useRef(0)
  const totalSecRef = useRef(0)
  const distractionsRef = useRef(0)
  const eventsRef = useRef<
    { eventType: string; occurredAt: string; durationSeconds?: number; confidence?: number }[]
  >([])
  const autoStartedRef = useRef(false)
  const focusScoreRef = useRef<number | null>(null)
  const lessonVideoRef = useRef<HTMLVideoElement | null>(lessonVideo)
  const lastAlertAtRef = useRef(0)
  const belowThresholdRef = useRef(false)
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(
    null,
  )

  const [starting, setStarting] = useState(false)
  const [tracking, setTracking] = useState(false)
  const [expanded, setExpanded] = useState(defaultExpanded ?? variant === 'card')
  const [focusScore, setFocusScore] = useState<number | null>(null)
  const [focusLevel, setFocusLevel] = useState<AttentionLevel>('HIGH')
  const [lowStreak, setLowStreak] = useState(0)
  const [distractions, setDistractions] = useState(0)
  const [elapsedSec, setElapsedSec] = useState(0)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [soundEnabled, setSoundEnabled] = useState(true)
  const soundEnabledRef = useRef(soundEnabled)
  const [alertBanner, setAlertBanner] = useState<{ score: number; at: number } | null>(null)

  const [fbOpen, setFbOpen] = useState(false)
  const [stars, setStars] = useState<number | null>(5)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<SatisfactionDisplay | null>(null)
  const unmountCleanupTimerRef = useRef<number | null>(null)

  useEffect(() => {
    soundEnabledRef.current = soundEnabled
  }, [soundEnabled])

  useEffect(() => {
    lessonVideoRef.current = lessonVideo
    engineRef.current?.attachLessonVideo(lessonVideo)
  }, [lessonVideo])

  useEffect(() => {
    if (unmountCleanupTimerRef.current !== null) {
      window.clearTimeout(unmountCleanupTimerRef.current)
      unmountCleanupTimerRef.current = null
    }
    return () => {
      // Defer cleanup slightly so React 19 StrictMode simulated unmount->remount
      // does not kill the live MediaStream tracks, while real unmounts clean up cleanly.
      unmountCleanupTimerRef.current = window.setTimeout(() => {
        engineRef.current?.stop()
        engineRef.current = null
        const src = cameraVideoRef.current?.srcObject as MediaStream | null
        src?.getTracks().forEach((t) => t.stop())
        if (cameraVideoRef.current) {
          cameraVideoRef.current.srcObject = null
        }
        initialAi?.stream.getTracks().forEach((t) => t.stop())
      }, 100)
    }
  }, [initialAi])

  useEffect(() => {
    if (variant !== 'floating') return
    const onMove = (e: PointerEvent) => {
      const d = dragRef.current
      if (!d) return
      setDragOffset({
        x: d.origX + (e.clientX - d.startX),
        y: d.origY + (e.clientY - d.startY),
      })
    }
    const onUp = () => {
      dragRef.current = null
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [variant])

  const bindAndStartEngine = useCallback(
    async (stream: MediaStream | null, landmarker: unknown, sessionId: string) => {
      const videoEl = cameraVideoRef.current
      if (!videoEl) throw new Error('Không tìm thấy phần tử camera')

      sessionIdRef.current = sessionId
      eventsRef.current = []
      distractionsRef.current = 0

      const engine = new EngagementEngine({
        cameraVideo: videoEl,
        lessonVideo: lessonVideoRef.current,
        landmarker,
        cameraEnabled: true,
        contentType,
      })

      const triggerDistractionAlert = (score: number) => {
        const now = Date.now()
        if (now - lastAlertAtRef.current < 15000) return
        lastAlertAtRef.current = now
        distractionsRef.current += 1
        setDistractions(distractionsRef.current)
        eventsRef.current.push({
          eventType: 'DISTRACTED_LOW_FOCUS',
          occurredAt: toLocalIsoDateTime(new Date()),
          durationSeconds: Math.max(6, Math.min(30, totalSecRef.current)),
          confidence: Number(clamp(1 - score / 100, 0, 1).toFixed(4)),
        })
        if (contentType === 'TEST') {
          return
        }
        setAlertBanner({ score, at: now })
        if (soundEnabledRef.current) {
          playAlertBeep()
        }
        const vid = lessonVideoRef.current
        if (vid && !vid.paused) {
          vid.pause()
        }
      }

      engine.on('second', (sec) => {
        totalSecRef.current += 1
        setElapsedSec(totalSecRef.current)
        if (typeof sec.ascore !== 'number' || sec.ascore >= 40) {
          focusedSecRef.current += 1
        }
      })

      engine.on('state', (st) => {
        if (typeof st.rolling === 'number') {
          setFocusScore(st.rolling)
          focusScoreRef.current = st.rolling
          if (totalSecRef.current >= 3 && st.rolling < 40) {
            if (!belowThresholdRef.current || Date.now() - lastAlertAtRef.current >= 15000) {
              triggerDistractionAlert(st.rolling)
            }
            belowThresholdRef.current = true
          } else if (st.rolling > 45) {
            belowThresholdRef.current = false
          }
        }
        if (typeof st.level === 'string') setFocusLevel(st.level)
        if (typeof st.lowStreakSeconds === 'number') {
          setLowStreak(st.lowStreakSeconds)
        }
      })

      engine.on('intervention', (ev) => {
        const rolling = typeof ev.rolling === 'number' ? ev.rolling : (focusScoreRef.current ?? 0)
        triggerDistractionAlert(rolling)
      })

      const hasLiveStream =
        stream != null && stream.getVideoTracks().some((t) => t.readyState === 'live')
      if (hasLiveStream && stream) {
        videoEl.srcObject = stream
        videoEl.muted = true
        videoEl.playsInline = true
        videoEl.autoplay = true
        await videoEl.play()
        ;(engine as unknown as { stream: MediaStream | null }).stream = stream
      } else {
        await engine.startCamera()
      }

      engine.start()
      engineRef.current = engine
      setTracking(true)
    },
    [contentType],
  )

  useEffect(() => {
    if (!initialAi || autoStartedRef.current) return
    autoStartedRef.current = true
    ;(async () => {
      try {
        await bindAndStartEngine(initialAi.stream, initialAi.landmarker, initialAi.sessionId)
      } catch (err) {
        autoStartedRef.current = false
        initialAi.stream.getTracks().forEach((t) => t.stop())
        toast.error('Lỗi khởi động AI', errorMessage(err))
      }
    })()
  }, [bindAndStartEngine, initialAi])

  const startTracking = useCallback(async () => {
    if (!user?.id) {
      toast.error('Chưa đăng nhập', 'Vui lòng đăng nhập để ghi nhận phiên học.')
      return
    }
    setStarting(true)
    setExpanded(true)
    setResult(null)
    setAlertBanner(null)
    setLowStreak(0)
    lastAlertAtRef.current = 0
    belowThresholdRef.current = false
    focusedSecRef.current = 0
    totalSecRef.current = 0
    focusScoreRef.current = null
    setDistractions(0)
    setElapsedSec(0)
    setFocusScore(null)

    try {
      const session = await api.startStudySession({
        userId: user.id,
        ...(lessonId ? { lessonId } : {}),
      })
      const landmarker = await loadLandmarker()
      await bindAndStartEngine(null, landmarker, session.id)
      toast.success('Đã bật theo dõi AI', 'Hệ thống đang đo độ tập trung và biểu cảm.')
    } catch (err) {
      engineRef.current?.stop()
      engineRef.current = null
      toast.error('Không thể bật theo dõi AI', errorMessage(err))
    } finally {
      setStarting(false)
    }
  }, [bindAndStartEngine, lessonId, user?.id])

  const stopAllTracks = useCallback(() => {
    const src = cameraVideoRef.current?.srcObject as MediaStream | null
    src?.getTracks().forEach((t) => t.stop())
    if (cameraVideoRef.current) {
      cameraVideoRef.current.srcObject = null
    }
    initialAi?.stream.getTracks().forEach((t) => t.stop())
  }, [initialAi])

  const stopAndOpenFeedback = useCallback(() => {
    const summary = engineRef.current?.stop() ?? null
    engineRef.current = null
    stopAllTracks()
    setTracking(false)
    setAlertBanner(null)
    setLowStreak(0)
    summaryRef.current = summary
    setFbOpen(true)
  }, [stopAllTracks])

  useImperativeHandle(
    ref,
    () => ({
      finishTracking: async () => {
        if (finishedSummaryRef.current) return finishedSummaryRef.current
        if (!engineRef.current && !tracking && !sessionIdRef.current) return null

        const summary = engineRef.current?.stop() ?? summaryRef.current ?? null
        engineRef.current = null
        stopAllTracks()
        setTracking(false)
        setAlertBanner(null)
        setLowStreak(0)
        summaryRef.current = summary

        const ws = summary?.windows ?? []
        const efaceRaw = summary?.eface ?? computeEface(ws)
        const eface = efaceRaw != null ? Number(clamp(efaceRaw, 0, 1).toFixed(4)) : null
        const totalDur = Math.max(summary?.durationSec ?? 0, totalSecRef.current)
        const focusedDur = Math.min(totalDur, focusedSecRef.current)
        const avgFocusRaw = summary?.avgAscore ?? focusScoreRef.current
        const avgFocus =
          avgFocusRaw != null ? Number(clamp(avgFocusRaw, 0, 100).toFixed(2)) : null
        const distCount = distractionsRef.current

        const expressionWindows = ws
          .filter((x) => x.valenceMean != null)
          .map((x) => ({
            valence_mean: x.valenceMean ?? null,
            frames: x.frames ?? 0,
            face_present_ratio: x.facePresentRatio ?? null,
            expression: x.expression ?? null,
          }))

        const focusTimeline = ws.map((x) => ({
          index: x.index,
          started_at: x.startedAt,
          ended_at: x.endedAt,
          ascore: x.ascore,
          level: x.level,
          mode: x.mode,
          s_pose: x.sPose,
          s_eye: x.sEye,
          s_behavior: x.sBehavior,
          valence_mean: x.valenceMean,
        }))

        let savedToDb = false
        let sindex: number | null = null
        let etext: number | null = null
        let sentimentLabel: string | null = null
        let model: string | null = null
        if (sessionIdRef.current) {
          try {
            await api.saveSessionEngagement(sessionIdRef.current, {
              totalDurationSec: totalDur,
              focusedDurationSec: focusedDur,
              focusScore: avgFocus,
              distractionCount: distCount,
              eFaceScore: eface,
              endedAt: toLocalIsoDateTime(new Date()),
              focusTimeline,
              events: eventsRef.current,
            })
            savedToDb = true
            if (eface != null || expressionWindows.length > 0) {
              const fb = await api.submitSessionFeedback(sessionIdRef.current, {
                stars: null,
                comment: null,
                eFaceScore: eface,
                expressionWindows,
              })
              sindex = fb.sindex ?? null
              etext = fb.etext ?? null
              sentimentLabel = fb.sentimentLabel ? fb.sentimentLabel.toUpperCase() : null
              model = fb.model ?? null
            }
          } catch {
            // Ignore network error so submission proceeds
          }
        }

        const out: AiTrackingSummary = {
          focusScore: avgFocus,
          distractions: distCount,
          totalDurationSec: totalDur,
          focusedDurationSec: focusedDur,
          eface,
          sindex,
          level:
            avgFocus == null
              ? focusLevel
              : avgFocus >= 70
                ? 'HIGH'
                : avgFocus >= 40
                  ? 'MEDIUM'
                  : 'DISTRACTED',
          savedToDb,
          sessionId: sessionIdRef.current,
          expressionWindows,
          etext,
          stars: null,
          sentimentLabel,
          model,
        }
        finishedSummaryRef.current = out
        return out
      },
    }),
    [focusLevel, stopAllTracks, tracking],
  )

  const handleAcknowledgeAlert = useCallback(() => {
    setAlertBanner(null)
    lastAlertAtRef.current = Date.now()
    const eng = engineRef.current as unknown as { interventionHandled?: () => void } | null
    eng?.interventionHandled?.()
  }, [])

  const submitFeedback = async () => {
    const summary = summaryRef.current
    const ws = summary?.windows ?? []
    const efaceRaw = summary?.eface ?? computeEface(ws)
    const eface = efaceRaw != null ? Number(clamp(efaceRaw, 0, 1).toFixed(4)) : null
    const expressionWindows = ws
      .filter((w) => w.valenceMean != null)
      .map((w) => ({
        valence_mean: w.valenceMean ?? null,
        frames: w.frames ?? 0,
        face_present_ratio: w.facePresentRatio ?? null,
        expression: w.expression ?? null,
      }))

    if (stars == null && !comment.trim() && eface == null && expressionWindows.length === 0) {
      toast.error('Thiếu thông tin', 'Vui lòng chọn số sao hoặc nhập nhận xét.')
      return
    }

    if (!sessionIdRef.current) {
      toast.error('Thiếu phiên học', 'Không tìm thấy mã phiên học để lưu đánh giá.')
      return
    }

    setSubmitting(true)
    try {
      const totalDur = Math.max(summary?.durationSec ?? 0, totalSecRef.current)
      const focusedDur = Math.min(totalDur, focusedSecRef.current)
      const avgFocus = summary?.avgAscore ?? focusScoreRef.current
      const focusTimeline = ws.map((w) => ({
        index: w.index,
        started_at: w.startedAt,
        ended_at: w.endedAt,
        ascore: w.ascore,
        level: w.level,
        mode: w.mode,
        s_pose: w.sPose,
        s_eye: w.sEye,
        s_behavior: w.sBehavior,
        valence_mean: w.valenceMean,
      }))

      await api.saveSessionEngagement(sessionIdRef.current, {
        totalDurationSec: totalDur,
        focusedDurationSec: focusedDur,
        focusScore: avgFocus != null ? Number(clamp(avgFocus, 0, 100).toFixed(2)) : null,
        distractionCount: distractionsRef.current,
        eFaceScore: eface,
        endedAt: toLocalIsoDateTime(new Date()),
        focusTimeline,
        events: eventsRef.current,
      })

      const fb = await api.submitSessionFeedback(sessionIdRef.current, {
        stars,
        comment: comment.trim() || null,
        eFaceScore: eface,
        expressionWindows,
      })

      setResult({
        sindex: fb.sindex,
        level: fb.level,
        eface: fb.eface,
        etext: fb.etext,
        stars: fb.stars,
        sentimentLabel: fb.sentimentLabel ? fb.sentimentLabel.toUpperCase() : null,
        model: fb.model ?? null,
        savedToDb: true,
      })
      const avgFocusClamped =
        avgFocus != null ? Number(clamp(avgFocus, 0, 100).toFixed(2)) : null
      const manualSummary: AiTrackingSummary = {
        focusScore: avgFocusClamped,
        distractions: distractionsRef.current,
        totalDurationSec: totalDur,
        focusedDurationSec: focusedDur,
        eface: fb.eface ?? eface,
        sindex: fb.sindex ?? null,
        level:
          avgFocusClamped == null
            ? focusLevel
            : avgFocusClamped >= 70
              ? 'HIGH'
              : avgFocusClamped >= 40
                ? 'MEDIUM'
                : 'DISTRACTED',
        savedToDb: true,
        sessionId: sessionIdRef.current,
        expressionWindows,
        etext: fb.etext ?? null,
        stars: fb.stars ?? stars,
        sentimentLabel: fb.sentimentLabel ? fb.sentimentLabel.toUpperCase() : null,
        model: fb.model ?? null,
      }
      finishedSummaryRef.current = manualSummary
      onFeedbackSaved?.(manualSummary)
      toast.success('Đã lưu phân tích AI', `Chỉ số hài lòng: ${fb.sindex.toFixed(1)}/100`)
    } catch (err) {
      toast.error('Lưu kết quả AI thất bại', errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  const effectiveLevel: AttentionLevel =
    tracking && focusScore != null && focusScore < 40 ? 'DISTRACTED' : focusLevel
  const levelTone =
    effectiveLevel === 'HIGH'
      ? 'success-soft'
      : effectiveLevel === 'DISTRACTED'
        ? 'danger'
        : 'warning'
  const isWarningState =
    contentType !== 'TEST' &&
    tracking &&
    (Boolean(alertBanner) ||
      (focusScore != null && focusScore < 40) ||
      (focusLevel === 'DISTRACTED' && lowStreak >= 3))

  return (
    <>
      {alertBanner && tracking && (
        <div
          role="alert"
          className="card fixed inset-x-4 top-4 z-50 mx-auto flex max-w-lg items-center justify-between gap-3 border-danger/50 p-4 shadow-2xl ring-2 ring-danger/30"
        >
          <div className="flex items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-danger-soft text-danger">
              <AlertTriangle className="size-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-danger">Cảnh báo mất tập trung!</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Mức tập trung giảm xuống <b>{Math.round(alertBanner.score)}%</b>. Hãy quay lại nhìn
                thẳng vào màn hình để tiếp tục học tập hiệu quả.
              </p>
            </div>
          </div>
          <Button size="sm" variant="outline" className="shrink-0" onClick={handleAcknowledgeAlert}>
            Tôi đã tập trung lại
          </Button>
        </div>
      )}

      <div
        style={
          variant === 'floating'
            ? { transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)` }
            : undefined
        }
        className={cn(
          'card border shadow-sm transition-colors',
          isWarningState && 'border-danger/60 ring-2 ring-danger/30',
          variant === 'floating'
            ? cn(
                'fixed z-40 shadow-2xl',
                floatingPositionClass,
                expanded ? 'w-[280px] max-w-[calc(100vw-2rem)] p-3' : 'w-auto p-2',
              )
            : 'p-4',
        )}
      >
        <div
          onPointerDown={(e) => {
            if (variant !== 'floating') return
            if ((e.target as HTMLElement).closest('button')) return
            dragRef.current = {
              startX: e.clientX,
              startY: e.clientY,
              origX: dragOffset.x,
              origY: dragOffset.y,
            }
          }}
          className={cn(
            'flex items-center justify-between gap-2',
            variant === 'floating' && 'cursor-grab select-none active:cursor-grabbing',
          )}
        >
          <div className="flex min-w-0 items-center gap-2">
            {variant === 'floating' && (
              <GripHorizontal className="size-4 shrink-0 text-muted-foreground" />
            )}
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <Sparkles className="size-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold leading-tight">
                {!expanded && variant === 'floating'
                  ? `AI · ${focusScore != null ? `${Math.round(focusScore)}%` : 'Chờ'}`
                  : 'AI Giám sát tập trung'}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {tracking
                  ? `Đang đo · ${formatClock(elapsedSec)}`
                  : 'Webcam xử lý cục bộ trên trình duyệt'}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="px-1.5"
              title={soundEnabled ? 'Tắt âm báo mất tập trung' : 'Bật âm báo mất tập trung'}
              onClick={() => setSoundEnabled((v) => !v)}
            >
              {soundEnabled ? (
                <Bell className="size-4" />
              ) : (
                <BellOff className="size-4 text-muted-foreground" />
              )}
            </Button>
            {tracking ? (
              <Button variant="outline" size="sm" onClick={stopAndOpenFeedback}>
                <StopCircle className="size-4 text-danger" /> Dừng & Đánh giá
              </Button>
            ) : (
              <Button size="sm" loading={starting} onClick={startTracking}>
                <Camera className="size-4" /> Bật AI
              </Button>
            )}
            {variant === 'floating' && (
              <Button
                variant="ghost"
                size="sm"
                className="px-1.5"
                title={expanded ? 'Thu gọn khung camera' : 'Mở rộng khung camera'}
                onClick={() => setExpanded((v) => !v)}
              >
                {expanded ? <ChevronDown className="size-4" /> : <ChevronUp className="size-4" />}
              </Button>
            )}
          </div>
        </div>

        <div
          className={cn(
            'mt-3 grid gap-3',
            variant === 'card' && 'sm:grid-cols-[200px_1fr]',
            !expanded && 'pointer-events-none fixed -left-[9999px] top-0 w-40 opacity-0',
          )}
        >
          <div className="relative aspect-video overflow-hidden rounded-xl border bg-slate-950">
            <video
              ref={cameraVideoRef}
              autoPlay
              muted
              playsInline
              className={cn(
                'h-full w-full -scale-x-100 object-cover transition-opacity',
                tracking ? 'opacity-100' : 'opacity-0',
              )}
            />
            {!tracking && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-xs text-slate-400">
                <Activity className="size-5 opacity-70" />
                <span>Camera đang tắt</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-xl border bg-muted/40 px-2.5 py-2">
                <p className="text-[11px] text-muted-foreground">Tập trung</p>
                <p className="text-base font-bold tabular-nums">
                  {focusScore != null ? `${Math.round(focusScore)}%` : '–'}
                </p>
              </div>
              <div className="rounded-xl border bg-muted/40 px-2.5 py-2">
                <p className="text-[11px] text-muted-foreground">Sao nhãng</p>
                <p className="text-base font-bold tabular-nums">{distractions}</p>
              </div>
              <div className="col-span-2 flex items-center justify-between gap-2 rounded-xl border bg-muted/40 px-2.5 py-1.5">
                <p className="text-[11px] text-muted-foreground">Trạng thái</p>
                <Badge tone={levelTone} className="whitespace-nowrap">
                  {tracking ? (LEVEL_LABEL_VI[effectiveLevel] ?? effectiveLevel) : 'Chờ bật'}
                </Badge>
              </div>
            </div>

            {contentType !== 'TEST' &&
              tracking &&
              ((focusScore != null && focusScore < 40) ||
                (focusLevel === 'DISTRACTED' && lowStreak >= 3)) && (
              <div className="flex items-center gap-2 rounded-lg border border-danger/30 bg-danger-soft px-2.5 py-1.5 text-xs font-medium text-danger">
                <AlertTriangle className="size-3.5 shrink-0" />
                <span>
                  Đang mất tập trung (
                  {lowStreak > 0 ? `${lowStreak} giây` : `${Math.round(focusScore ?? 0)}%`}) — hãy
                  nhìn vào màn hình
                </span>
              </div>
            )}

            <p className="pt-1 text-[10px] leading-snug text-muted-foreground">
              MediaPipe xử lý 100% cục bộ trên trình duyệt — không lưu hay tải video khuôn mặt lên máy chủ.{' '}
              <a href="/privacy" target="_blank" rel="noreferrer" className="font-semibold text-primary hover:underline">
                Chính sách bảo mật
              </a>
            </p>
          </div>
        </div>
      </div>

      <Dialog open={fbOpen} onOpenChange={setFbOpen}>
        <DialogContent>
          <DialogTitle className="text-lg font-bold">
            Đánh giá buổi học & Chỉ số hài lòng (S-Index)
          </DialogTitle>

          {!result ? (
            <div className="mt-3 space-y-4">
              <p className="text-sm text-muted-foreground">
                Thời lượng: <b>{formatClock(summaryRef.current?.durationSec ?? elapsedSec)}</b> ·
                Điểm tập trung TB:{' '}
                <b>
                  {summaryRef.current?.avgAscore != null
                    ? `${summaryRef.current.avgAscore.toFixed(1)}%`
                    : '–'}
                </b>
              </p>

              <div>
                <p className="mb-1.5 text-sm font-medium">Mức độ hài lòng của bạn</p>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setStars(n)}
                      className="rounded-lg p-1.5 transition hover:bg-muted"
                    >
                      <Star
                        className={cn(
                          'size-6',
                          stars != null && n <= stars
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-400',
                        )}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium" htmlFor="ai-fb-comment">
                  Nhận xét về bài học (tiếng Việt để PhoBERT phân tích)
                </label>
                <textarea
                  id="ai-fb-comment"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Ví dụ: Bài giảng dễ hiểu, ví dụ rõ ràng..."
                  className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setFbOpen(false)}>
                  Đóng
                </Button>
                <Button loading={submitting} onClick={submitFeedback}>
                  Gửi đánh giá & Lưu LMS
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-3 space-y-3 text-sm">
              <div className="flex items-center justify-between rounded-xl bg-primary-soft/60 p-4">
                <div>
                  <p className="text-xs text-muted-foreground">Chỉ số hài lòng tổng hợp</p>
                  <p className="text-2xl font-bold text-primary">
                    {result.sindex.toFixed(1)} / 100
                  </p>
                </div>
                <Badge tone="primary">
                  {SATISFACTION_LABEL_VI[result.level as SatisfactionLevel] ?? result.level}
                </Badge>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg border bg-muted/40 p-2.5">
                  <p className="text-xs text-muted-foreground">Biểu cảm (E_face)</p>
                  <p className="font-bold">
                    {result.eface != null ? result.eface.toFixed(2) : '–'}
                  </p>
                </div>
                <div className="rounded-lg border bg-muted/40 p-2.5">
                  <p className="text-xs text-muted-foreground">Nhận xét (E_text)</p>
                  <p className="font-bold">
                    {result.etext != null ? result.etext.toFixed(2) : '–'}
                  </p>
                </div>
                <div className="rounded-lg border bg-muted/40 p-2.5">
                  <p className="text-xs text-muted-foreground">Đánh giá sao</p>
                  <p className="font-bold">{result.stars ?? '–'} / 5</p>
                </div>
              </div>

              <p className="text-xs text-muted-foreground">
                {result.savedToDb
                  ? 'Đã đồng bộ dữ liệu phiên học vào cơ sở dữ liệu LMS.'
                  : 'Chưa có ID phiên học để đồng bộ Backend.'}
                {result.model ? ` (Mô hình: ${result.model})` : ''}
              </p>

              <div className="flex justify-end">
                <Button onClick={() => setFbOpen(false)}>Hoàn tất</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
})