import { useEffect, useMemo, useRef, useState } from 'react'
import { Headphones, Pause, Play, Square, Volume2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { ListeningContent, TranscriptTurn } from '@/lib/types'
import { cn } from '@/lib/utils'

const RATES = [0.85, 1, 1.15, 1.3]

function resolveFallbackTranscript(title: string, audioUrl: string | null): TranscriptTurn[] {
  const key = `${title} ${audioUrl ?? ''}`.toLowerCase()
  if (key.includes('library')) {
    return [
      {
        speaker: 'Librarian',
        timestamp: '00:00',
        text: 'Welcome to the University Main Library orientation tour. On the first floor right behind us is the reception desk and self-checkout kiosks, while the basement holds our archive journals.',
      },
      {
        speaker: 'Student',
        timestamp: '00:14',
        text: 'Excuse me, where is the quiet study zone located this semester?',
      },
      {
        speaker: 'Librarian',
        timestamp: '00:19',
        text: 'Good question. We recently renovated the building, so the quiet study zone was moved to the third floor where individual study carrels are available.',
      },
      {
        speaker: 'Student',
        timestamp: '00:31',
        text: 'And how many books can an undergraduate student borrow at one time?',
      },
      {
        speaker: 'Librarian',
        timestamp: '00:36',
        text: 'Standard student membership allows you to borrow up to twelve books at once for a two-week loan period, with free online renewals.',
      },
    ]
  }
  if (key.includes('accommodation') || key.includes('intensive')) {
    return [
      {
        speaker: 'Housing Officer',
        timestamp: '00:00',
        text: 'Hello and welcome to the Campus Accommodation briefing. Our standard dormitory fee covers your furnished room, high-speed internet, and a weekday and weekend breakfast plan.',
      },
      {
        speaker: 'Student',
        timestamp: '00:15',
        text: 'Does the standard fee include lunch and dinner as well?',
      },
      {
        speaker: 'Housing Officer',
        timestamp: '00:20',
        text: 'No, breakfast only is included in the standard fee. Lunch and dinner are optional and can be paid per meal at the student dining hall.',
      },
      {
        speaker: 'Student',
        timestamp: '00:31',
        text: 'What facilities are inside Hall B? Is the indoor swimming pool located there?',
      },
      {
        speaker: 'Housing Officer',
        timestamp: '00:38',
        text: 'The indoor swimming pool is over in the Sports Complex. Hall B houses our 24-hour computer lab, which is especially convenient before exam deadlines.',
      },
    ]
  }
  if (key.includes('architecture') || key.includes('timber')) {
    return [
      {
        speaker: 'Liam',
        timestamp: '00:00',
        text: 'For our sustainable architecture research project, I think we should compare cross-laminated timber directly against reinforced concrete.',
      },
      {
        speaker: 'Maya',
        timestamp: '00:10',
        text: 'Agreed. Even though concrete is familiar, cross-laminated timber gives us a far lower carbon footprint and much faster on-site assembly using prefabricated panels.',
      },
      {
        speaker: 'Liam',
        timestamp: '00:24',
        text: 'Which international case study should we highlight for high-rise timber engineering?',
      },
      {
        speaker: 'Maya',
        timestamp: '00:30',
        text: 'Definitely Norway. The Mjostarnet tower in Norway stands over eighty-five metres tall and proves engineered timber can safely support multi-storey mixed-use buildings.',
      },
    ]
  }
  return [
    {
      speaker: 'Examiner',
      timestamp: '00:00',
      text: `You are now listening to ${title}. Listen carefully to the recording and answer all questions in the right-hand panel.`,
    },
  ]
}

function RatePicker({ rate, onChange }: { rate: number; onChange: (r: number) => void }) {
  return (
    <div className="inline-flex rounded-xl bg-muted p-1">
      {RATES.map((r) => (
        <button
          key={r}
          type="button"
          onClick={() => onChange(r)}
          className={cn(
            'rounded-lg px-2 py-1 text-xs font-semibold transition-colors',
            rate === r ? 'bg-surface text-primary shadow-sm' : 'text-muted-foreground',
          )}
        >
          {r}x
        </button>
      ))}
    </div>
  )
}

function SpeechPlayer({ transcript }: { transcript: ListeningContent['transcript'] }) {
  const [index, setIndex] = useState(-1)
  const [paused, setPaused] = useState(false)
  const [rate, setRate] = useState(1)
  const stopped = useRef(true)
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

  useEffect(() => () => window.speechSynthesis?.cancel(), [])

  const speakFrom = (i: number) => {
    if (i >= transcript.length) {
      stopped.current = true
      setIndex(-1)
      return
    }
    const u = new SpeechSynthesisUtterance(transcript[i].text)
    u.lang = 'en-GB'
    u.rate = rate
    const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'))
    const speakers = [...new Set(transcript.map((t) => t.speaker))]
    if (voices.length) u.voice = voices[speakers.indexOf(transcript[i].speaker) % voices.length]
    u.onend = () => {
      if (!stopped.current) speakFrom(i + 1)
    }
    setIndex(i)
    window.speechSynthesis.speak(u)
  }

  const play = () => {
    if (paused) {
      window.speechSynthesis.resume()
      setPaused(false)
      return
    }
    window.speechSynthesis.cancel()
    stopped.current = false
    speakFrom(0)
  }

  const pause = () => {
    window.speechSynthesis.pause()
    setPaused(true)
  }

  const stop = () => {
    stopped.current = true
    window.speechSynthesis.cancel()
    setPaused(false)
    setIndex(-1)
  }

  if (!supported) {
    return (
      <p className="text-sm text-muted-foreground">
        Trình duyệt không hỗ trợ phát giọng nói tự động cho bài nghe này.
      </p>
    )
  }

  const playing = index >= 0 && !paused
  const progressPct = transcript.length
    ? Math.round((Math.max(0, index + 1) / transcript.length) * 100)
    : 0

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          size="icon"
          className="rounded-full"
          onClick={playing ? pause : play}
          aria-label={playing ? 'Tạm dừng' : 'Phát'}
        >
          {playing ? <Pause /> : <Play />}
        </Button>
        <Button
          size="icon"
          variant="outline"
          className="rounded-full"
          onClick={stop}
          disabled={index < 0}
          aria-label="Dừng"
        >
          <Square />
        </Button>
        <div className="min-w-0 flex-1">
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${index < 0 ? 0 : progressPct}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {index >= 0
              ? `Đang phát lượt ${index + 1}/${transcript.length} — ${transcript[index].speaker}`
              : 'Bấm phát để nghe hội thoại chuẩn Anh-Anh (Web Speech Audio)'}
          </p>
        </div>
        <RatePicker rate={rate} onChange={setRate} />
      </div>
    </div>
  )
}

export function ListeningPane({
  content,
  audioUrl,
  instruction,
  showTranscript,
}: {
  content: ListeningContent
  audioUrl: string | null
  instruction?: string
  showTranscript?: boolean
}) {
  const isPlaceholderAudio = Boolean(audioUrl && audioUrl.includes('.local'))
  const [audioFailed, setAudioFailed] = useState(false)
  const useSpeechFallback = !audioUrl || isPlaceholderAudio || audioFailed

  const effectiveTranscript = useMemo(() => {
    if (content.transcript && content.transcript.length > 0) return content.transcript
    return resolveFallbackTranscript(content.title, audioUrl)
  }, [content.transcript, content.title, audioUrl])

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="card p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <Headphones className="size-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                Audio Listening
              </p>
              <h2 className="text-lg font-bold">{content.title}</h2>
            </div>
          </div>
          {useSpeechFallback && (
            <Badge tone="lavender">Giọng đọc AI (en-GB)</Badge>
          )}
        </div>

        {instruction && <p className="mb-4 text-sm text-muted-foreground">{instruction}</p>}

        {!useSpeechFallback && audioUrl ? (
          <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
            <Volume2 className="size-5 shrink-0 text-primary" />
            <audio
              controls
              src={audioUrl}
              className="w-full"
              onError={() => setAudioFailed(true)}
            />
          </div>
        ) : (
          <SpeechPlayer transcript={effectiveTranscript} />
        )}
      </div>

      {showTranscript && effectiveTranscript.length > 0 && (
        <div className="card space-y-3 p-6">
          <h3 className="text-base font-bold">Transcript bài nghe</h3>
          <div className="space-y-3 text-sm">
            {effectiveTranscript.map((t, idx) => (
              <div key={idx} className="rounded-xl bg-muted/40 p-3">
                <p className="text-xs font-bold text-primary">
                  {t.speaker} {t.timestamp ? `· ${t.timestamp}` : ''}
                </p>
                <p className="mt-1 leading-relaxed">{t.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
