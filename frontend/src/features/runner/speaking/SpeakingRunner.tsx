import { type ChangeEvent, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  Clock,
  Loader2,
  Mic,
  Moon,
  RotateCcw,
  Square,
  Sun,
  Upload,
  X,
} from 'lucide-react'
import type { AiTrackingSummary } from '@/components/ai/AiEngagementWidget'
import { LogoMark } from '@/components/Logo'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/lib/api'
import { useSubmitSpeaking } from '@/lib/queries'
import type { ExercisePractice } from '@/lib/types'
import { cn, formatClock } from '@/lib/utils'
import { useSettingsStore } from '@/stores/settings'
import { useRunnerTimer } from '../test/useRunnerTimer'

export function SpeakingRunner({
  exercise,
  onExit,
  onBeforeSubmit,
}: {
  exercise: ExercisePractice
  onExit: () => void
  onBeforeSubmit?: () => Promise<AiTrackingSummary | null>
}) {
  const navigate = useNavigate()
  const { dark, toggleDark } = useSettingsStore()
  const submit = useSubmitSpeaking()

  const [recording, setRecording] = useState(false)
  const [recordSec, setRecordSec] = useState(0)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [micError, setMicError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const recorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<BlobPart[]>([])
  const timerRef = useRef<number | null>(null)

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop()
    }
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    setRecording(false)
  }

  const { remaining } = useRunnerTimer(exercise.id, exercise.timeLimit, {
    running: !submit.isPending && !submitting,
    onExpire: () => {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        stopRecording()
      }
    },
  })

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl)
    }
  }, [audioUrl])

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current)
        timerRef.current = null
      }
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.onstop = null
        recorderRef.current.stop()
      }
      streamRef.current?.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
  }, [])

  const startRecording = async () => {
    setMicError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const rec = new MediaRecorder(stream)
      chunksRef.current = []
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        if (streamRef.current === stream) streamRef.current = null
        const mimeType = rec.mimeType || 'audio/webm'
        const blob = new Blob(chunksRef.current, { type: mimeType })
        setAudioBlob(blob)
        setAudioUrl(URL.createObjectURL(blob))
      }
      recorderRef.current = rec
      rec.start()
      setRecording(true)
      setRecordSec(0)
      timerRef.current = window.setInterval(() => {
        setRecordSec((s) => s + 1)
      }, 1000)
    } catch {
      setMicError(
        'Không truy cập được micro trên thiết bị này. Bạn có thể chọn tải lên file âm thanh bên cạnh.',
      )
    }
  }

  const onFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setMicError(null)
    setAudioBlob(file)
    const objectUrl = URL.createObjectURL(file)
    setAudioUrl(objectUrl)
    const probe = new Audio(objectUrl)
    probe.onloadedmetadata = () => {
      if (Number.isFinite(probe.duration) && probe.duration > 0) {
        setRecordSec(Math.round(probe.duration))
      }
    }
  }

  const handleSubmit = async () => {
    if (submitting || submit.isPending || !audioBlob) return
    setSubmitting(true)
    const aiReport = onBeforeSubmit ? await onBeforeSubmit() : null
    submit.mutate(
      {
        exerciseId: exercise.id,
        audio: audioBlob,
        durationSec: Math.max(1, recordSec),
      },
      {
        onSuccess: ({ submissionId }) => {
          if (aiReport) {
            try {
              sessionStorage.setItem(`ai_report_${submissionId}`, JSON.stringify(aiReport))
            } catch {
              // ignore
            }
          }
          navigate(`/submissions/${submissionId}`, { replace: true, state: { aiReport } })
        },
        onError: () => {
          setSubmitting(false)
        },
      },
    )
  }

  const content = exercise.content?.kind === 'SPEAKING' ? exercise.content : null

  return (
    <div className="flex h-screen flex-col bg-surface">
      <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <Button variant="outline" size="icon" onClick={onExit} aria-label="Thoát">
            <X />
          </Button>
          <LogoMark className="hidden size-8 sm:block" />
          <p className="truncate text-sm font-bold">{exercise.title}</p>
        </div>
        <div className="flex items-center gap-2.5">
          {remaining !== null && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-sm font-bold tabular-nums text-primary">
              <Clock className="size-4" /> {formatClock(remaining)}
            </span>
          )}
          <Button variant="outline" size="icon" onClick={toggleDark} aria-label="Đổi giao diện">
            {dark ? <Sun /> : <Moon />}
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 overflow-y-auto p-6">
        <div className="card p-6">
          <Badge tone="lavender">IELTS Speaking {content?.part?.replace('_', ' ') ?? ''}</Badge>
          <h1 className="mt-2 text-2xl font-bold">
            {content?.prompt ?? exercise.instruction ?? exercise.title}
          </h1>
          {content?.cueCardBullets && (
            <div className="mt-4 rounded-2xl bg-muted/40 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Gợi ý nội dung (Cue Card)
              </p>
              <ul className="mt-2 space-y-1.5 text-sm">
                {content.cueCardBullets.map((b, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="font-bold text-primary">•</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="card space-y-5 p-6 text-center">
          <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-primary-soft text-primary">
            <Mic className={cn('size-9', recording && 'animate-pulse text-danger')} />
          </div>

          <div>
            <p className="text-3xl font-extrabold tabular-nums">{formatClock(recordSec)}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {recording
                ? 'Đang ghi âm câu trả lời của bạn...'
                : audioUrl
                  ? 'Đã có bản ghi âm — bạn có thể nghe lại hoặc nộp bài ngay.'
                  : 'Nhấn Bắt đầu ghi âm hoặc tải lên file âm thanh có sẵn.'}
            </p>
          </div>

          {audioUrl && (
            <audio controls src={audioUrl} className="mx-auto w-full max-w-md" />
          )}

          {micError && (
            <p className="mx-auto flex max-w-md items-center gap-2 rounded-xl bg-warning-soft px-3.5 py-2 text-left text-xs text-warning">
              <AlertTriangle className="size-4 shrink-0" /> {micError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3">
            {!recording ? (
              <Button onClick={startRecording}>
                <Mic /> {audioUrl ? 'Ghi âm lại' : 'Bắt đầu ghi âm'}
              </Button>
            ) : (
              <Button variant="danger" onClick={stopRecording}>
                <Square /> Dừng ghi âm
              </Button>
            )}

            <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border bg-surface px-4 text-sm font-semibold hover:bg-muted/70">
              <Upload className="size-4" /> Tải lên file âm thanh
              <input
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={onFileUpload}
              />
            </label>

            {audioUrl && (
              <Button
                variant="ghost"
                onClick={() => {
                  setAudioBlob(null)
                  setAudioUrl(null)
                  setRecordSec(0)
                }}
              >
                <RotateCcw /> Xóa bản thu
              </Button>
            )}
          </div>

          {submit.error && (
            <p className="text-sm text-danger">{errorMessage(submit.error)}</p>
          )}

          <div className="border-t pt-4">
            <Button
              size="lg"
              variant="success"
              loading={submitting || submit.isPending}
              disabled={recording || !audioBlob || submitting}
              onClick={handleSubmit}
            >
              Nộp bài Speaking cho AI chấm điểm
            </Button>
          </div>
        </div>
      </main>

      {submit.isPending && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4">
          <div className="w-full max-w-sm rounded-2xl border bg-surface p-6 text-center shadow-2xl">
            <Loader2 className="mx-auto size-9 animate-spin text-primary" />
            <p className="mt-4 font-bold">AI đang phân tích giọng nói...</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Đang chuyển đổi giọng nói sang văn bản và chấm 4 tiêu chí Speaking.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
