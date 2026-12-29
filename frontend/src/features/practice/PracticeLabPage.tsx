import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/input'
import { SpotlightCard } from '@/components/ui/MotionReveal'
import { NeuralAuroraCanvas } from '@/components/ui/NeuralAuroraCanvas'
import { ProgressBar } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { toast } from '@/stores/toast'

type DictationTier = 'FOUNDATION' | 'INTERMEDIATE' | 'ADVANCED'

interface DictationItem {
  id: string
  tier: DictationTier
  bandLabel: string
  topic: string
  title: string
  transcript: string
  keyVocab: string[]
}

interface ShadowingItem {
  id: string
  part: 'PART 1' | 'PART 2' | 'PART 3'
  topic: string
  question: string
  modelText: string
  pronunciationTip: string
}

const DICTATION_ITEMS: DictationItem[] = [
  {
    id: 'd1',
    tier: 'FOUNDATION',
    bandLabel: 'Band 4.0 – 5.0',
    topic: 'Campus Life',
    title: 'Library Opening Hours',
    transcript:
      'The university library opens at eight oclock every weekday morning and closes at ten in the evening. Students must bring their identity cards to borrow books.',
    keyVocab: ['weekday morning', 'identity cards', 'borrow books'],
  },
  {
    id: 'd2',
    tier: 'FOUNDATION',
    bandLabel: 'Band 4.0 – 5.0',
    topic: 'Daily Travel',
    title: 'Commuting by Train',
    transcript:
      'Taking the commuter train saves me nearly forty minutes each morning compared to driving through heavy city traffic.',
    keyVocab: ['commuter train', 'nearly forty minutes', 'heavy city traffic'],
  },
  {
    id: 'd3',
    tier: 'INTERMEDIATE',
    bandLabel: 'Band 5.5 – 6.5',
    topic: 'Environment',
    title: 'Urban Green Corridors',
    transcript:
      'Planting native trees along major roadways significantly lowers summer temperatures and filters harmful air pollutants in densely populated neighborhoods.',
    keyVocab: ['native trees', 'air pollutants', 'densely populated'],
  },
  {
    id: 'd4',
    tier: 'INTERMEDIATE',
    bandLabel: 'Band 5.5 – 6.5',
    topic: 'Education',
    title: 'Peer Feedback in Classrooms',
    transcript:
      'Research indicates that students who regularly review their classmates essays develop stronger critical thinking skills and make fewer structural mistakes.',
    keyVocab: ['regularly review', 'critical thinking', 'structural mistakes'],
  },
  {
    id: 'd5',
    tier: 'ADVANCED',
    bandLabel: 'Band 7.0 – 8.0+',
    topic: 'Science & Policy',
    title: 'Renewable Grid Storage',
    transcript:
      'Although solar generation costs have plummeted over the past decade, large scale battery storage remains indispensable for stabilizing national electricity grids during prolonged cloudy spells.',
    keyVocab: ['plummeted', 'indispensable', 'prolonged cloudy spells'],
  },
]

const SHADOWING_ITEMS: ShadowingItem[] = [
  {
    id: 's1',
    part: 'PART 1',
    topic: 'Hometown',
    question: 'What do you like most about living in your hometown?',
    modelText:
      'What I appreciate most about my hometown is its vibrant street food culture and the strong sense of community among neighbors.',
    pronunciationTip:
      'Nhấn trọng âm vào "appreciate", "vibrant", "community"; nối âm mượt ở "most about" và "sense of".',
  },
  {
    id: 's2',
    part: 'PART 2',
    topic: 'Memorable Skill',
    question: 'Describe a practical skill you learned recently.',
    modelText:
      'Over the past few months I taught myself how to edit short documentary videos, which not only sharpened my storytelling abilities but also boosted my creative confidence.',
    pronunciationTip:
      'Ngắt nhịp tự nhiên sau "months" và "videos"; lên giọng nhẹ ở "not only" và hạ giọng dứt khoát ở cuối câu.',
  },
  {
    id: 's3',
    part: 'PART 3',
    topic: 'Technology & Work',
    question: 'How is artificial intelligence changing the way young people prepare for careers?',
    modelText:
      'Artificial intelligence is rapidly automating routine tasks, so university graduates increasingly need adaptable problem solving skills rather than purely memorizing textbook facts.',
    pronunciationTip:
      'Phát âm rõ đuôi "-ing" ở "automating", "solving", "memorizing" và nhấn mạnh cặp tương phản "adaptable" vs "purely".',
  },
]

function normalizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
}

function diffWords(targetText: string, userText: string) {
  const target = normalizeWords(targetText)
  const typed = normalizeWords(userText)
  const typedFreq = new Map<string, number>()
  for (const w of typed) {
    typedFreq.set(w, (typedFreq.get(w) ?? 0) + 1)
  }

  let matched = 0
  const tokens = target.map((word, idx) => {
    const exactAtIdx = typed[idx] === word
    const count = typedFreq.get(word) ?? 0
    const hit = exactAtIdx || count > 0
    if (hit) {
      matched += 1
      if (count > 0) typedFreq.set(word, count - 1)
    }
    return { word, hit }
  })

  const accuracy = target.length > 0 ? Math.round((matched / target.length) * 100) : 0
  return { tokens, matched, total: target.length, accuracy }
}

function maskTranscript(text: string): string {
  return text
    .split(' ')
    .map((w) => (w.length <= 2 ? w : `${w[0]}${'•'.repeat(Math.min(w.length - 1, 5))}`))
    .join(' ')
}

type SpeechRecognitionCtor = new () => {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor
    webkitSpeechRecognition?: SpeechRecognitionCtor
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export function PracticeLabPage() {
  const [tab, setTab] = useState<'dictation' | 'shadowing'>('dictation')

  // Dictation state
  const [selectedDictId, setSelectedDictId] = useState(DICTATION_ITEMS[0].id)
  const [speed, setSpeed] = useState<number>(1)
  const [dictInput, setDictInput] = useState('')
  const [dictChecked, setDictChecked] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [speaking, setSpeaking] = useState(false)

  // Shadowing state
  const [selectedShadowId, setSelectedShadowId] = useState(SHADOWING_ITEMS[0].id)
  const [shadowRate, setShadowRate] = useState<number>(0.9)
  const [shadowTranscript, setShadowTranscript] = useState('')
  const [listeningMic, setListeningMic] = useState(false)
  const [recordedBlobUrl, setRecordedBlobUrl] = useState<string | null>(null)
  const recognitionRef = useRef<InstanceType<SpeechRecognitionCtor> | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)

  const currentDict =
    DICTATION_ITEMS.find((d) => d.id === selectedDictId) ?? DICTATION_ITEMS[0]
  const currentShadow =
    SHADOWING_ITEMS.find((s) => s.id === selectedShadowId) ?? SHADOWING_ITEMS[0]

  const dictResult = useMemo(
    () => diffWords(currentDict.transcript, dictInput),
    [currentDict.transcript, dictInput],
  )
  const shadowResult = useMemo(
    () => diffWords(currentShadow.modelText, shadowTranscript),
    [currentShadow.modelText, shadowTranscript],
  )

  useEffect(() => {
    return () => {
      if (recordedBlobUrl) URL.revokeObjectURL(recordedBlobUrl)
    }
  }, [recordedBlobUrl])

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
      recognitionRef.current?.stop()
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop()
      }
      mediaRecorderRef.current?.stream?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  const speakText = (text: string, rate: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      toast.error('Trình duyệt của bạn không hỗ trợ phát giọng nói Web Speech.')
      return
    }
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = 'en-GB'
    utter.rate = rate
    utter.onstart = () => setSpeaking(true)
    utter.onend = () => setSpeaking(false)
    utter.onerror = () => setSpeaking(false)
    window.speechSynthesis.speak(utter)
  }

  const stopAudio = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    setSpeaking(false)
  }

  const selectDictation = (id: string) => {
    stopAudio()
    setSelectedDictId(id)
    setDictInput('')
    setDictChecked(false)
    setShowHint(false)
  }

  const selectShadowing = (id: string) => {
    stopAudio()
    stopShadowMic()
    setSelectedShadowId(id)
    setShadowTranscript('')
    if (recordedBlobUrl) {
      URL.revokeObjectURL(recordedBlobUrl)
      setRecordedBlobUrl(null)
    }
  }

  const startShadowMic = async () => {
    stopAudio()
    setShadowTranscript('')
    const Ctor = getSpeechRecognitionCtor()
    if (Ctor) {
      try {
        const rec = new Ctor()
        rec.lang = 'en-US'
        rec.continuous = true
        rec.interimResults = true
        rec.onresult = (event) => {
          const chunks: string[] = []
          for (let i = 0; i < event.results.length; i += 1) {
            chunks.push(event.results[i][0].transcript)
          }
          setShadowTranscript(chunks.join(' ').trim())
        }
        rec.onerror = (e) => {
          setListeningMic(false)
          if (e.error !== 'no-speech' && e.error !== 'aborted') {
            toast.error('Không thể nhận diện giọng nói', `Mã lỗi trình duyệt: ${e.error}`)
          }
        }
        rec.onend = () => setListeningMic(false)
        recognitionRef.current = rec
        rec.start()
        setListeningMic(true)
        return
      } catch {
        // Fallback to MediaRecorder below
      }
    }

    // Fallback: record audio so user can self-compare
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const chunks: BlobPart[] = []
      const mr = new MediaRecorder(stream)
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data)
      }
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' })
        const url = URL.createObjectURL(blob)
        setRecordedBlobUrl((old) => {
          if (old) URL.revokeObjectURL(old)
          return url
        })
      }
      mediaRecorderRef.current = mr
      mr.start()
      setListeningMic(true)
      toast.info(
        'Chế độ thu âm đối chiếu',
        'Trình duyệt này chưa hỗ trợ SpeechRecognition trực tiếp; bản ghi âm của bạn sẽ phát lại sau khi bấm Dừng.',
      )
    } catch {
      toast.error('Không thể truy cập micro. Vui lòng cấp quyền microphone trên trình duyệt.')
    }
  }

  const stopShadowMic = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      recognitionRef.current = null
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
      mediaRecorderRef.current = null
    }
    setListeningMic(false)
  }

  return (
    <div className="space-y-6">
      <section className="bento-hero-blue animate-fade-up p-6 sm:p-7">
        <div className="arch-grid-light pointer-events-none absolute inset-0 opacity-50" />
        <NeuralAuroraCanvas variant="dark" density={18} className="opacity-85" />
        <div className="animate-aurora-a pointer-events-none absolute -right-12 -top-12 size-56 rounded-full bg-sky-300/25 blur-3xl" />
        <div className="animate-aurora-b pointer-events-none absolute -bottom-16 left-1/3 size-52 rounded-full bg-emerald-300/20 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-0.5 text-[11px] font-bold text-white backdrop-blur-md">
              <Sparkles className="size-3 text-amber-300" />
              Phòng Lab Nghe &amp; Nói AI · Chấm sai từng từ
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Phòng luyện Dictation &amp; Shadowing
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-blue-100/90">
              Rèn phản xạ Nghe chép chính tả (chấm sai từng từ) và Nói đuổi ngữ điệu chuẩn IELTS mỗi ngày.
            </p>
          </div>
          <div className="inline-flex shrink-0 rounded-2xl border border-white/25 bg-white/10 p-1 backdrop-blur-xl">
            <button
              type="button"
              onClick={() => {
                stopAudio()
                stopShadowMic()
                setTab('dictation')
              }}
              className={cn(
                'flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all',
                tab === 'dictation'
                  ? 'bg-white text-blue-700 shadow-md'
                  : 'text-white/85 hover:bg-white/10 hover:text-white',
              )}
            >
              <Headphones className="size-3.5" /> Nghe chép chính tả
            </button>
            <button
              type="button"
              onClick={() => {
                stopAudio()
                setTab('shadowing')
              }}
              className={cn(
                'flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all',
                tab === 'shadowing'
                  ? 'bg-white text-blue-700 shadow-md'
                  : 'text-white/85 hover:bg-white/10 hover:text-white',
              )}
            >
              <Mic className="size-3.5" /> Nói đuổi (Shadowing)
            </button>
          </div>
        </div>
      </section>

      {tab === 'dictation' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left list of passages */}
          <aside className="space-y-2.5 lg:col-span-4">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Chọn bài luyện theo Band ({DICTATION_ITEMS.length} bài)
            </p>
            {DICTATION_ITEMS.map((item) => {
              const active = item.id === currentDict.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectDictation(item.id)}
                  className={cn(
                    'w-full rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5',
                    active
                      ? 'border-primary bg-primary-soft/45 shadow-md'
                      : 'bg-surface/95 hover:border-primary/40 hover:shadow-sm',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={active ? 'primary' : 'lavender'}>{item.bandLabel}</Badge>
                    <span className="text-[11px] text-muted-foreground">{item.topic}</span>
                  </div>
                  <p className="mt-2 text-sm font-bold text-foreground">{item.title}</p>
                </button>
              )
            })}
          </aside>

          {/* Right workspace */}
          <SpotlightCard className="space-y-5 p-6 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Badge tone="lavender">
                  {currentDict.bandLabel} · {currentDict.topic}
                </Badge>
                <h2 className="mt-1.5 text-xl font-bold">{currentDict.title}</h2>
              </div>
              <div className="flex items-center gap-1">
                {[0.75, 0.9, 1, 1.15].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSpeed(r)}
                    className={cn(
                      'rounded-lg border px-2.5 py-1 text-xs font-bold',
                      speed === r
                        ? 'border-primary bg-primary text-white'
                        : 'bg-surface text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {r}x
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 rounded-2xl border bg-primary-soft/20 p-4">
              <Button
                type="button"
                onClick={() => speakText(currentDict.transcript, speed)}
              >
                <Volume2 className="size-4" />
                {speaking ? 'Đang phát...' : 'Nghe đoạn audio'}
              </Button>
              {speaking && (
                <Button type="button" variant="outline" size="sm" onClick={stopAudio}>
                  <Square className="size-3.5" /> Dừng
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowHint((h) => !h)}
              >
                {showHint ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                {showHint ? 'Ẩn gợi ý chữ cái đầu' : 'Gợi ý chữ cái đầu'}
              </Button>
            </div>

            {showHint && (
              <div className="rounded-xl border border-dashed bg-muted/40 p-3.5 font-mono text-xs leading-relaxed text-muted-foreground">
                {maskTranscript(currentDict.transcript)}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Chép lại chính xác những gì bạn nghe được
              </label>
              <Textarea
                rows={4}
                value={dictInput}
                onChange={(e) => {
                  setDictInput(e.target.value)
                  if (dictChecked) setDictChecked(false)
                }}
                placeholder="Gõ đoạn tiếng Anh bạn vừa nghe (không phân biệt hoa/thường hay dấu câu)..."
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {currentDict.keyVocab.map((v) => (
                  <Badge key={v} tone="muted">
                    {v}
                  </Badge>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setDictInput('')
                    setDictChecked(false)
                  }}
                >
                  <RotateCcw className="size-3.5" /> Xóa làm lại
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={!dictInput.trim()}
                  onClick={() => setDictChecked(true)}
                >
                  <CheckCircle2 className="size-4" /> Kiểm tra từng từ
                </Button>
              </div>
            </div>

            {dictChecked && (
              <div className="space-y-3 rounded-2xl border bg-muted/30 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold">
                    Độ chính xác:{' '}
                    <span className="text-primary">
                      {dictResult.accuracy}% ({dictResult.matched}/{dictResult.total} từ)
                    </span>
                  </p>
                  <Badge
                    tone={
                      dictResult.accuracy >= 85
                        ? 'success-soft'
                        : dictResult.accuracy >= 60
                          ? 'warning'
                          : 'danger'
                    }
                  >
                    {dictResult.accuracy >= 85
                      ? 'Xuất sắc!'
                      : dictResult.accuracy >= 60
                        ? 'Khá tốt – nghe lại các từ màu đỏ'
                        : 'Cần nghe chậm lại 0.75x'}
                  </Badge>
                </div>
                <ProgressBar value={dictResult.accuracy} max={100} />
                <div className="flex flex-wrap gap-1.5 pt-2 text-sm leading-relaxed">
                  {dictResult.tokens.map((tk, idx) => (
                    <span
                      key={idx}
                      className={cn(
                        'rounded-md px-1.5 py-0.5 font-medium',
                        tk.hit
                          ? 'bg-success-soft/50 text-success'
                          : 'bg-danger/15 text-danger underline decoration-danger/60',
                      )}
                    >
                      {tk.word}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </SpotlightCard>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left shadowing prompts */}
          <aside className="space-y-2.5 lg:col-span-4">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Câu mẫu Speaking Part 1–3 ({SHADOWING_ITEMS.length} bài)
            </p>
            {SHADOWING_ITEMS.map((item) => {
              const active = item.id === currentShadow.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectShadowing(item.id)}
                  className={cn(
                    'w-full rounded-2xl border p-4 text-left transition-all',
                    active
                      ? 'border-primary bg-primary-soft/35 shadow-sm'
                      : 'bg-surface hover:border-primary/35',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={active ? 'primary' : 'lavender'}>{item.part}</Badge>
                    <span className="text-[11px] text-muted-foreground">{item.topic}</span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm font-bold text-foreground">
                    {item.question}
                  </p>
                </button>
              )
            })}
          </aside>

          {/* Right shadowing workspace */}
          <section className="card space-y-5 p-6 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Badge tone="lavender">
                  IELTS Speaking {currentShadow.part} · {currentShadow.topic}
                </Badge>
                <h2 className="mt-1.5 text-lg font-bold">{currentShadow.question}</h2>
              </div>
              <div className="flex items-center gap-1">
                {[0.8, 0.9, 1].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setShadowRate(r)}
                    className={cn(
                      'rounded-lg border px-2.5 py-1 text-xs font-bold',
                      shadowRate === r
                        ? 'border-primary bg-primary text-white'
                        : 'bg-surface text-muted-foreground',
                    )}
                  >
                    {r}x
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border bg-muted/35 p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                Câu mẫu Band 8.0+ (Nghe và nhại theo ngay sau giọng đọc)
              </p>
              <p className="mt-2 text-base font-medium leading-relaxed text-foreground">
                “{currentShadow.modelText}”
              </p>
              <p className="mt-3 flex items-start gap-2 rounded-xl bg-primary-soft/30 p-3 text-xs text-foreground/85">
                <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  <b>Mẹo ngữ điệu & nối âm:</b> {currentShadow.pronunciationTip}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => speakText(currentShadow.modelText, shadowRate)}
              >
                <Volume2 className="size-4" />
                {speaking ? 'Đang đọc mẫu...' : 'Nghe giọng mẫu'}
              </Button>

              {!listeningMic ? (
                <Button type="button" onClick={startShadowMic}>
                  <Mic className="size-4" /> Bắt đầu nói đuổi
                </Button>
              ) : (
                <Button type="button" variant="danger" onClick={stopShadowMic}>
                  <MicOff className="size-4" /> Dừng nói
                </Button>
              )}
            </div>

            {recordedBlobUrl && (
              <div className="rounded-2xl border bg-muted/30 p-4">
                <p className="mb-2 text-xs font-bold text-primary">Bản thu âm của bạn</p>
                <audio controls src={recordedBlobUrl} className="w-full" />
              </div>
            )}

            {shadowTranscript && (
              <div className="space-y-3 rounded-2xl border bg-muted/30 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold">
                    Độ khớp phát âm & từ vựng:{' '}
                    <span className="text-primary">{shadowResult.accuracy}%</span>
                  </p>
                  <Badge
                    tone={
                      shadowResult.accuracy >= 80
                        ? 'success-soft'
                        : shadowResult.accuracy >= 55
                          ? 'warning'
                          : 'danger'
                    }
                  >
                    {shadowResult.matched}/{shadowResult.total} từ khớp
                  </Badge>
                </div>
                <ProgressBar value={shadowResult.accuracy} max={100} />
                <p className="text-xs text-muted-foreground">
                  Hệ thống nhận diện bạn nói: <i className="text-foreground">“{shadowTranscript}”</i>
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1 text-sm">
                  {shadowResult.tokens.map((tk, i) => (
                    <span
                      key={i}
                      className={cn(
                        'rounded-md px-1.5 py-0.5 font-medium',
                        tk.hit
                          ? 'bg-success-soft/50 text-success'
                          : 'bg-warning-soft/50 text-warning',
                      )}
                    >
                      {tk.word}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
