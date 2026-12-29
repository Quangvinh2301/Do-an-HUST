import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Activity,
  Camera,
  CameraOff,
  Crosshair,
  Download,
  Eye,
  Gauge,
  Smile,
} from 'lucide-react'
import {
  averageEAR,
  classifyAttention,
  DEFAULT_CONFIG,
  expressionScores,
  headPoseFromLandmarks,
  LEFT_EYE_IDX,
  LEVEL_LABEL_VI,
  personalEarThreshold,
  POSE_LANDMARKS,
  poseScore,
  RIGHT_EYE_IDX,
  subtractBaseline,
  subtractPose,
  toBlendshapeMap,
  valenceOf,
  ZERO_EXPRESSION,
} from '@ai-sdk/core/index.js'
import { loadLandmarker } from '@/components/ai/AiEngagementWidget'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SpotlightCard } from '@/components/ui/MotionReveal'
import { NeuralAuroraCanvas } from '@/components/ui/NeuralAuroraCanvas'
import { cn } from '@/lib/utils'
import { toast } from '@/stores/toast'

interface SignalSample {
  tSec: number
  yaw: number
  pitch: number
  roll: number
  ear: number
  ascore: number
  valence: number
  positMs: number
  facePresent: boolean
  drowsy: boolean
}

const MAX_SAMPLES = 150 // 15 seconds @ 10 FPS

function SignalWaveform({
  title,
  unit,
  samples,
  series,
  minY,
  maxY,
  refLines,
}: {
  title: string
  unit: string
  samples: SignalSample[]
  series: { label: string; color: string; get: (s: SignalSample) => number }[]
  minY: number
  maxY: number
  refLines?: { y: number; color: string; label: string }[]
}) {
  const W = 560
  const H = 148
  const padL = 36
  const padR = 10
  const padT = 12
  const padB = 18
  const plotW = W - padL - padR
  const plotH = H - padT - padB

  const mapX = (idx: number, total: number) =>
    padL + (total <= 1 ? plotW : (idx / (MAX_SAMPLES - 1)) * plotW)
  const mapY = (v: number) => {
    const clamped = Math.max(minY, Math.min(maxY, v))
    return padT + ((maxY - clamped) / (maxY - minY)) * plotH
  }

  return (
    <SpotlightCard className="space-y-2 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-foreground">
          {title} <span className="font-normal text-muted-foreground">({unit})</span>
        </p>
        <div className="flex flex-wrap items-center gap-3 text-[11px]">
          {series.map((sr) => {
            const latest = samples.length ? sr.get(samples[samples.length - 1]) : null
            return (
              <span key={sr.label} className="inline-flex items-center gap-1 font-semibold">
                <span className="size-2 rounded-full" style={{ backgroundColor: sr.color }} />
                {sr.label}:{' '}
                <span className="tabular-nums text-foreground">
                  {latest != null ? latest.toFixed(sr.label === 'EAR' ? 3 : 1) : '—'}
                </span>
              </span>
            )
          })}
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="h-36 w-full overflow-visible">
        {/* Horizontal grid */}
        {[minY, (minY + maxY) / 2, maxY].map((yv) => {
          const y = mapY(yv)
          return (
            <g key={yv}>
              <line
                x1={padL}
                x2={W - padR}
                y1={y}
                y2={y}
                stroke="currentColor"
                strokeOpacity={0.12}
                strokeDasharray="3 3"
              />
              <text
                x={padL - 5}
                y={y + 3}
                textAnchor="end"
                className="fill-muted-foreground text-[9px]"
              >
                {Number.isInteger(yv) ? yv : yv.toFixed(2)}
              </text>
            </g>
          )
        })}

        {/* Threshold reference lines */}
        {refLines?.map((rl) => {
          const y = mapY(rl.y)
          return (
            <g key={rl.label}>
              <line
                x1={padL}
                x2={W - padR}
                y1={y}
                y2={y}
                stroke={rl.color}
                strokeWidth={1.1}
                strokeDasharray="4 3"
                strokeOpacity={0.8}
              />
              <text
                x={W - padR - 2}
                y={y - 3}
                textAnchor="end"
                fill={rl.color}
                className="text-[9px] font-semibold"
              >
                {rl.label}
              </text>
            </g>
          )
        })}

        {/* Polylines */}
        {samples.length > 1 &&
          series.map((sr) => {
            const pts = samples
              .map((s, i) => `${mapX(i, samples.length).toFixed(1)},${mapY(sr.get(s)).toFixed(1)}`)
              .join(' ')
            return (
              <polyline
                key={sr.label}
                fill="none"
                stroke={sr.color}
                strokeWidth={1.9}
                strokeLinejoin="round"
                strokeLinecap="round"
                points={pts}
              />
            )
          })}

        {samples.length === 0 && (
          <text
            x={padL + plotW / 2}
            y={padT + plotH / 2}
            textAnchor="middle"
            className="fill-muted-foreground text-[11px]"
          >
            Bật Camera AI để bắt đầu ghi tín hiệu 10 FPS...
          </text>
        )}
      </svg>
    </SpotlightCard>
  )
}

export function AiTelemetryLabPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const timerRef = useRef<number | null>(null)
  const landmarkerRef = useRef<{
    detectForVideo: (
      video: HTMLVideoElement,
      ts: number,
    ) => {
      faceLandmarks?: { x: number; y: number; z: number }[][]
      faceBlendshapes?: { categories?: { categoryName: string; score: number }[] }[]
    }
  } | null>(null)

  const [running, setRunning] = useState(false)
  const [loading, setLoading] = useState(false)
  const [calibrating, setCalibrating] = useState(false)
  const [samples, setSamples] = useState<SignalSample[]>([])
  const [earThreshold, setEarThreshold] = useState<number>(DEFAULT_CONFIG.eye.defaultEarThreshold)
  const [fps, setFps] = useState(0)
  const [blinkCount, setBlinkCount] = useState(0)

  const startTsRef = useRef<number>(0)
  const poseOffsetRef = useRef({ yaw: 0, pitch: 0, roll: 0 })
  const exprBaseRef = useRef({ ...ZERO_EXPRESSION })
  const earThreshRef = useRef<number>(DEFAULT_CONFIG.eye.defaultEarThreshold)
  const calibBufRef = useRef<{
    active: boolean
    endsAt: number
    poses: { yaw: number; pitch: number; roll: number }[]
    ears: number[]
    exprs: { positive: number; negative: number; confused: number }[]
  }>({ active: false, endsAt: 0, poses: [], ears: [], exprs: [] })
  const closureStartRef = useRef<number | null>(null)
  const fpsCounterRef = useRef<{ count: number; lastTs: number }>({ count: 0, lastTs: 0 })

  const stopCamera = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setRunning(false)
    setCalibrating(false)
  }, [])

  useEffect(() => {
    return () => {
      stopCamera()
    }
  }, [stopCamera])

  const triggerCalibration = () => {
    calibBufRef.current = {
      active: true,
      endsAt: performance.now() + 2000,
      poses: [],
      ears: [],
      exprs: [],
    }
    setCalibrating(true)
    toast.info('Đang hiệu chỉnh gốc 2 giây', 'Vui lòng nhìn thẳng vào màn hình với tư thế tự nhiên.')
  }

  const startCamera = async () => {
    setLoading(true)
    try {
      const [lm, stream] = await Promise.all([
        loadLandmarker(),
        navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        }),
      ])
      landmarkerRef.current = lm as typeof landmarkerRef.current
      streamRef.current = stream
      const video = videoRef.current
      if (!video) throw new Error('Không tìm thấy phần tử video')
      video.srcObject = stream
      await video.play()

      startTsRef.current = performance.now()
      fpsCounterRef.current = { count: 0, lastTs: performance.now() }
      setSamples([])
      setBlinkCount(0)
      setRunning(true)
      triggerCalibration()

      timerRef.current = window.setInterval(() => {
        const v = videoRef.current
        const cv = canvasRef.current
        const detector = landmarkerRef.current
        if (!v || !cv || !detector || v.readyState < 2 || v.videoWidth === 0) return

        const now = Math.floor(performance.now())
        let result
        try {
          result = detector.detectForVideo(v, now)
        } catch {
          return
        }
        const lmList = result.faceLandmarks?.[0]
        const bsCats = result.faceBlendshapes?.[0]?.categories

        const ctx = cv.getContext('2d')
        if (ctx) {
          if (cv.width !== v.videoWidth || cv.height !== v.videoHeight) {
            cv.width = v.videoWidth
            cv.height = v.videoHeight
          }
          ctx.clearRect(0, 0, cv.width, cv.height)
        }

        let yaw = 0
        let pitch = 0
        let roll = 0
        let ear = 0
        let valence = 0.5
        let ascore = 0
        let positMs = 0
        let facePresent = false
        let drowsy = false

        if (lmList && lmList.length >= 468) {
          facePresent = true
          const t0 = performance.now()
          const rawPose = headPoseFromLandmarks(lmList, v.videoWidth, v.videoHeight) ?? {
            yaw: 0,
            pitch: 0,
            roll: 0,
          }
          positMs = performance.now() - t0
          ear = averageEAR(lmList, v.videoWidth, v.videoHeight)
          const rawExpr = bsCats ? expressionScores(toBlendshapeMap(bsCats)) : { ...ZERO_EXPRESSION }

          // Calibration sampling
          const cb = calibBufRef.current
          if (cb.active) {
            cb.poses.push(rawPose)
            cb.ears.push(ear)
            cb.exprs.push(rawExpr)
            if (now >= cb.endsAt && cb.poses.length > 0) {
              const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length
              poseOffsetRef.current = {
                yaw: avg(cb.poses.map((p) => p.yaw)),
                pitch: avg(cb.poses.map((p) => p.pitch)),
                roll: avg(cb.poses.map((p) => p.roll)),
              }
              const baseEar = avg(cb.ears)
              const nextThresh = personalEarThreshold(
                baseEar,
                DEFAULT_CONFIG.eye.calibratedRatio,
                DEFAULT_CONFIG.eye.minThreshold,
                DEFAULT_CONFIG.eye.maxThreshold,
                DEFAULT_CONFIG.eye.defaultEarThreshold,
              )
              earThreshRef.current = nextThresh
              setEarThreshold(nextThresh)
              exprBaseRef.current = {
                positive: avg(cb.exprs.map((e) => e.positive)),
                negative: avg(cb.exprs.map((e) => e.negative)),
                confused: avg(cb.exprs.map((e) => e.confused)),
              }
              cb.active = false
              setCalibrating(false)
              toast.success(
                'Hiệu chỉnh hoàn tất',
                `Ngưỡng EAR cá nhân T_EAR = ${nextThresh.toFixed(3)}`,
              )
            }
          }

          const pose = subtractPose(rawPose, poseOffsetRef.current)
          yaw = pose.yaw
          pitch = pose.pitch
          roll = pose.roll

          const eyesClosed = ear < earThreshRef.current
          if (eyesClosed) {
            if (closureStartRef.current === null) closureStartRef.current = now
            drowsy = now - closureStartRef.current > DEFAULT_CONFIG.eye.blinkMaxMs
          } else {
            if (closureStartRef.current !== null) {
              const dur = now - closureStartRef.current
              if (dur <= DEFAULT_CONFIG.eye.blinkMaxMs) {
                setBlinkCount((b) => b + 1)
              }
            }
            closureStartRef.current = null
          }

          const sPose = poseScore(pose, DEFAULT_CONFIG.pose)
          const open = drowsy ? 0 : 1
          const sEye = sPose > 0 ? open : 0
          const sBehavior = document.visibilityState === 'visible' ? 1 : 0
          const w = DEFAULT_CONFIG.weights
          ascore = 100 * (w.pose * sPose * open + w.eye * sEye + w.behavior * sBehavior)

          const relExpr = subtractBaseline(rawExpr, exprBaseRef.current)
          valence = valenceOf(relExpr, DEFAULT_CONFIG.expression.gain)

          // Draw 6 POSIT keypoints & 12 EAR eye landmarks directly over webcam canvas
          if (ctx) {
            const drawEye = (indices: number[]) => {
              ctx.beginPath()
              indices.forEach((idx, k) => {
                const pt = lmList[idx]
                const x = pt.x * cv.width
                const y = pt.y * cv.height
                if (k === 0) ctx.moveTo(x, y)
                else ctx.lineTo(x, y)
              })
              ctx.closePath()
              ctx.strokeStyle = eyesClosed ? '#EF4444' : '#10B981'
              ctx.lineWidth = 2
              ctx.stroke()
            }
            drawEye(RIGHT_EYE_IDX)
            drawEye(LEFT_EYE_IDX)

            const poseIndices = [
              POSE_LANDMARKS.noseTip,
              POSE_LANDMARKS.chin,
              POSE_LANDMARKS.imageLeftEyeOuter,
              POSE_LANDMARKS.imageRightEyeOuter,
              POSE_LANDMARKS.imageLeftMouth,
              POSE_LANDMARKS.imageRightMouth,
            ]
            ctx.fillStyle = '#38BDF8'
            for (const idx of poseIndices) {
              const pt = lmList[idx]
              ctx.beginPath()
              ctx.arc(pt.x * cv.width, pt.y * cv.height, 4, 0, Math.PI * 2)
              ctx.fill()
            }
          }
        }

        // FPS update every 1s
        fpsCounterRef.current.count += 1
        if (now - fpsCounterRef.current.lastTs >= 1000) {
          setFps(fpsCounterRef.current.count)
          fpsCounterRef.current = { count: 0, lastTs: now }
        }

        const sample: SignalSample = {
          tSec: (now - startTsRef.current) / 1000,
          yaw,
          pitch,
          roll,
          ear,
          ascore,
          valence,
          positMs,
          facePresent,
          drowsy,
        }
        setSamples((prev) => {
          const next = [...prev, sample]
          return next.length > MAX_SAMPLES ? next.slice(next.length - MAX_SAMPLES) : next
        })
      }, 100)
    } catch (err) {
      toast.error(
        'Không thể khởi động Camera AI',
        err instanceof Error ? err.message : 'Vui lòng cấp quyền truy cập webcam.',
      )
      stopCamera()
    } finally {
      setLoading(false)
    }
  }

  const exportCsv = () => {
    if (!samples.length) return
    const header = 'time_sec,yaw_deg,pitch_deg,roll_deg,ear,ear_threshold,ascore,valence,posit_ms,face_present,drowsy\n'
    const body = samples
      .map((s) =>
        [
          s.tSec.toFixed(2),
          s.yaw.toFixed(2),
          s.pitch.toFixed(2),
          s.roll.toFixed(2),
          s.ear.toFixed(4),
          earThreshold.toFixed(4),
          s.ascore.toFixed(2),
          s.valence.toFixed(4),
          s.positMs.toFixed(4),
          s.facePresent ? 1 : 0,
          s.drowsy ? 1 : 0,
        ].join(','),
      )
      .join('\n')
    const blob = new Blob(['\uFEFF' + header + body], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ai-camera-telemetry-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Đã xuất tệp tín hiệu CSV')
  }

  const latest = samples.length ? samples[samples.length - 1] : null
  const level = latest ? classifyAttention(latest.ascore, DEFAULT_CONFIG) : 'HIGH'

  return (
    <div className="space-y-6">
      <section className="bento-hero-blue animate-fade-up p-6 sm:p-7">
        <div className="arch-grid-light pointer-events-none absolute inset-0 opacity-50" />
        <NeuralAuroraCanvas variant="dark" density={20} className="opacity-85" />
        <div className="animate-aurora-a pointer-events-none absolute -right-12 -top-12 size-60 rounded-full bg-emerald-400/25 blur-3xl" />
        <div className="animate-aurora-b pointer-events-none absolute -bottom-16 left-1/3 size-56 rounded-full bg-indigo-400/25 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-0.5 text-[11px] font-bold text-white backdrop-blur-md">
              <span className="relative flex size-2">
                <span className={cn('absolute inline-flex h-full w-full rounded-full bg-emerald-300', running && 'animate-ping')} />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
              </span>
              MediaPipe 478 Landmarks · 10 FPS Local Telemetry
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Phòng thí nghiệm Tín hiệu Camera AI
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-blue-100/90">
              Hiển thị trực tiếp 6 điểm mốc 3D POSIT, đường bao mắt EAR, đồ thị sóng Yaw/Pitch/Roll và điểm tập trung A_score(t) theo thời gian thực ngay trên trình duyệt.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {!running ? (
              <Button
                className="bg-white bg-none text-blue-700 shadow-lg hover:bg-blue-50"
                onClick={startCamera}
                loading={loading}
              >
                <Camera className="size-4" /> Bật Camera AI &amp; Đo tín hiệu
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-white/30 bg-white/[0.12] text-white hover:bg-white/20"
                  onClick={triggerCalibration}
                  disabled={calibrating}
                >
                  <Crosshair className="size-4" /> {calibrating ? 'Đang hiệu chỉnh...' : 'Hiệu chỉnh gốc 2s'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-white/30 bg-white/[0.12] text-white hover:bg-white/20"
                  onClick={exportCsv}
                  disabled={!samples.length}
                >
                  <Download className="size-4" /> Xuất tín hiệu CSV
                </Button>
                <Button variant="danger" size="sm" onClick={stopCamera}>
                  <CameraOff className="size-4" /> Dừng Camera
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Live Webcam + Landmark Canvas + Readout Metrics */}
        <div className="space-y-4 lg:col-span-5">
          <div className="beam-card">
            <div className="beam-card-inner overflow-hidden p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                MediaPipe 478 Landmarks Overlay
              </span>
              <Badge
                tone={
                  !running
                    ? 'muted'
                    : level === 'HIGH'
                      ? 'success-soft'
                      : level === 'DISTRACTED'
                        ? 'danger'
                        : 'warning'
                }
              >
                {running ? LEVEL_LABEL_VI[level] : 'Chưa bật'}
              </Badge>
            </div>

            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-950">
              <video
                ref={videoRef}
                muted
                playsInline
                className={cn(
                  'size-full -scale-x-100 object-cover transition-opacity',
                  running ? 'opacity-100' : 'opacity-0',
                )}
              />
              <canvas
                ref={canvasRef}
                className="pointer-events-none absolute inset-0 size-full -scale-x-100 object-cover"
              />
              {!running && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-slate-400">
                  <Camera className="size-10 opacity-40" />
                  <p className="mt-2 text-xs">
                    Bấm <b>Bật Camera AI</b> để xem lưới điểm mốc khuôn mặt (POSIT + EAR) xử lý 100% cục bộ.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-sky-400" /> 6 điểm 3D POSIT
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-emerald-500" /> Mắt mở (EAR ≥ T)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-red-500" /> Mắt nhắm (EAR &lt; T)
              </span>
            </div>
            </div>
          </div>

          {/* Real-time numeric telemetry cards */}
          <div className="grid grid-cols-2 gap-3">
            <div className="card p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                <Gauge className="size-3.5 text-primary" /> A_score / FPS
              </p>
              <p className="mt-1 text-xl font-extrabold tabular-nums text-primary">
                {latest ? `${latest.ascore.toFixed(1)}%` : '—'}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {fps} FPS · POSIT {latest ? `${latest.positMs.toFixed(3)} ms` : '—'}
              </p>
            </div>

            <div className="card p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                <Eye className="size-3.5 text-emerald-500" /> Chỉ số mắt EAR
              </p>
              <p className="mt-1 text-xl font-extrabold tabular-nums">
                {latest ? latest.ear.toFixed(3) : '—'}
              </p>
              <p className="text-[11px] text-muted-foreground">
                Ngưỡng T_EAR: {earThreshold.toFixed(3)} · Chớp: {blinkCount}
              </p>
            </div>

            <div className="card p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                <Activity className="size-3.5 text-sky-500" /> Tư thế đầu (POSIT)
              </p>
              <p className="mt-1 text-xs font-bold tabular-nums leading-relaxed">
                Yaw: {latest ? `${latest.yaw.toFixed(1)}°` : '—'}
                <br />
                Pitch: {latest ? `${latest.pitch.toFixed(1)}°` : '—'} · Roll:{' '}
                {latest ? `${latest.roll.toFixed(1)}°` : '—'}
              </p>
            </div>

            <div className="card p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                <Smile className="size-3.5 text-amber-500" /> Biểu cảm (Valence)
              </p>
              <p className="mt-1 text-xl font-extrabold tabular-nums">
                {latest ? latest.valence.toFixed(2) : '—'}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {latest?.drowsy ? 'Cảnh báo: Nhắm mắt > 400ms' : 'Thang [0.00 – 1.00]'}
              </p>
            </div>
          </div>
        </div>

        {/* Right: 3 Live Signal Waveforms */}
        <div className="space-y-4 lg:col-span-7">
          <SignalWaveform
            title="1. Tín hiệu Góc tư thế đầu 3 trục (Thuật toán POSIT)"
            unit="Độ ° · 15 giây gần nhất"
            samples={samples}
            minY={-50}
            maxY={50}
            refLines={[
              { y: 20, color: '#F59E0B', label: '+20° (Yaw ok)' },
              { y: -20, color: '#F59E0B', label: '-20°' },
            ]}
            series={[
              { label: 'Yaw', color: '#4F46E5', get: (s) => s.yaw },
              { label: 'Pitch', color: '#0EA5E9', get: (s) => s.pitch },
              { label: 'Roll', color: '#10B981', get: (s) => s.roll },
            ]}
          />

          <SignalWaveform
            title="2. Tín hiệu Tỷ số khung mắt EAR & Ngưỡng cá nhân hóa T_EAR"
            unit="Tỷ lệ hình học"
            samples={samples}
            minY={0.05}
            maxY={0.45}
            refLines={[{ y: earThreshold, color: '#EF4444', label: `T_EAR = ${earThreshold.toFixed(2)}` }]}
            series={[{ label: 'EAR', color: '#10B981', get: (s) => s.ear }]}
          />

          <SignalWaveform
            title="3. Điểm tập trung A_score(t) & Biểu cảm khuôn mặt Valence"
            unit="Thang 0 – 100"
            samples={samples}
            minY={0}
            maxY={100}
            refLines={[
              { y: 75, color: '#10B981', label: 'HIGH ≥ 75' },
              { y: 40, color: '#EF4444', label: 'DISTRACTED < 40' },
            ]}
            series={[
              { label: 'A_score', color: '#4F46E5', get: (s) => s.ascore },
              { label: 'Valence×100', color: '#F59E0B', get: (s) => s.valence * 100 },
            ]}
          />
        </div>
      </div>
    </div>
  )
}
