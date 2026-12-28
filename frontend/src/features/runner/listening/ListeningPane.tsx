import { useEffect, useMemo, useRef, useState } from 'react'
import { Headphones, Pause, Play, Square, Volume2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { ListeningContent, TranscriptTurn } from '@/lib/types'
import { cn } from '@/lib/utils'

const RATES = [0.85, 1, 1.15, 1.3]

function resolveFallbackTranscript(title: string, audioUrl: string | null): TranscriptTurn[] {
  const key = `${title} ${audioUrl ?? ''}`.toLowerCase()
  if (key.includes('museum')) {
    return [
      {
        speaker: 'Museum Curator',
        timestamp: '00:00',
        text: 'Good morning everyone and welcome to the newly renovated City Museum. Please look at the floor map in your brochure before we set off.',
      },
      {
        speaker: 'Museum Curator',
        timestamp: '00:11',
        text: 'Immediately to the right of the main entrance hall you will find our audio headsets and free lockers. To the left past the ticket desk is our lecture theatre, while the rooftop cafe and bookshop remain on the top floor.',
      },
      {
        speaker: 'Museum Curator',
        timestamp: '00:28',
        text: 'Please note one big change after this year’s renovation: the Ancient Ceramics Gallery used to sit in the West Wing, but we relocated it to the North Wing directly opposite the sculpture courtyard.',
      },
      {
        speaker: 'Museum Curator',
        timestamp: '00:44',
        text: 'If you would like to join a free guided tour, our winter timetable departed at two o’clock, whereas our current afternoon tours depart promptly at three p.m. from the central atrium.',
      },
      {
        speaker: 'Museum Curator',
        timestamp: '00:59',
        text: 'Finally, our Modern Sculpture Courtyard and Natural Textiles Hall are fully open today, though the Maritime History Room is temporarily closed until next Friday for LED lighting upgrades.',
      },
    ]
  }
  if (key.includes('marine') && key.includes('volunteer')) {
    return [
      {
        speaker: 'Coordinator',
        timestamp: '00:00',
        text: 'Good afternoon, Coastal Marine Conservation Volunteer Desk. Let me take your registration details. Could you spell your surname for me, please?',
      },
      {
        speaker: 'Applicant',
        timestamp: '00:10',
        text: 'Of course. It is Hargreaves — that is H-A-R-G-R-E-A-V-E-S.',
      },
      {
        speaker: 'Coordinator',
        timestamp: '00:19',
        text: 'Thank you, Ms. Hargreaves. Which July departure group were you hoping to join?',
      },
      {
        speaker: 'Applicant',
        timestamp: '00:25',
        text: 'I initially wrote down the twelfth of July on my enquiry form, oh wait—my final university lab exam falls on the fourteenth, so could you switch me to the nineteenth of July instead?',
      },
      {
        speaker: 'Coordinator',
        timestamp: '00:40',
        text: 'No problem, nineteenth of July is confirmed. Because you are a full-time student, instead of our standard hundred and eighty-five pounds per week, your weekly contribution fee is reduced to one hundred and sixty pounds.',
      },
      {
        speaker: 'Coordinator',
        timestamp: '00:56',
        text: 'As for equipment, we supply wetsuits, diving masks, and waterproof survey clipboards on site, so the only essential item you must bring yourself is a sturdy pair of waterproof hiking boots for rocky shorelines.',
      },
    ]
  }
  if (key.includes('sports club')) {
    return [
      {
        speaker: 'Receptionist',
        timestamp: '00:00',
        text: 'Hello, Riverside Sports Club! How can I help you today?',
      },
      {
        speaker: 'Student',
        timestamp: '00:05',
        text: 'Hi, I am a first-year university student and I would like to ask about monthly membership rates and badminton classes.',
      },
      {
        speaker: 'Receptionist',
        timestamp: '00:13',
        text: 'Certainly. Our full adult membership is forty-five pounds a month, whereas our off-peak student plan is just twenty-eight pounds per month and includes gym and pool access.',
      },
      {
        speaker: 'Student',
        timestamp: '00:27',
        text: 'Great! Is the beginner badminton clinic still running on Tuesday evenings?',
      },
      {
        speaker: 'Receptionist',
        timestamp: '00:33',
        text: 'It was on Tuesdays last term, actually, but we moved it to Thursday evenings at six thirty p.m. so more students can attend.',
      },
      {
        speaker: 'Receptionist',
        timestamp: '00:44',
        text: 'You can drop by to pick up your access card at fourteen Oakridge Road — that is spelled O-A-K-R-I-D-G-E.',
      },
    ]
  }
  if (key.includes('microplastics')) {
    return [
      {
        speaker: 'Dr. Patel',
        timestamp: '00:00',
        text: 'Welcome back, Daniel and Priya. Walk me through your preliminary findings from the coastal microplastics water survey.',
      },
      {
        speaker: 'Daniel',
        timestamp: '00:10',
        text: 'Honestly, the biggest surprise for me was the source breakdown. We expected single-use plastic bags to dominate, yet over seventy percent of our fibres originated from synthetic clothing laundry runoff.',
      },
      {
        speaker: 'Dr. Patel',
        timestamp: '00:25',
        text: 'That matches recent European coastal studies. However, looking at your sampling log, I spotted a serious methodological flaw: you only collected surface water at low tide, completely missing heavier fibres trapped in sediment layers.',
      },
      {
        speaker: 'Priya',
        timestamp: '00:42',
        text: 'Good catch, Dr. Patel. How should we verify the exact polymer composition once we collect sediment cores next week?',
      },
      {
        speaker: 'Dr. Patel',
        timestamp: '00:50',
        text: 'Book two hours on the department’s infrared spectrometer rather than relying solely on optical microscopes.',
      },
      {
        speaker: 'Priya',
        timestamp: '00:59',
        text: 'Daniel, since you are already trained on the spectrometer, why don’t you run the lab tests while I rewrite the literature review section before Friday? I was going to fix the charts first, but the literature review is higher priority.',
      },
    ]
  }
  if (key.includes('acoustics')) {
    return [
      {
        speaker: 'Lecturer',
        timestamp: '00:00',
        text: 'In today’s urban design lecture, we examine the history of urban acoustics — how societies have measured and shaped city soundscapes across two millennia.',
      },
      {
        speaker: 'Lecturer',
        timestamp: '00:13',
        text: 'As early as ancient Rome, Julius Caesar prohibited iron-rimmed supply carts from entering cobbled city streets during daylight hours primarily to reduce daytime noise pollution for residents.',
      },
      {
        speaker: 'Lecturer',
        timestamp: '00:28',
        text: 'Now consider classical acoustic engineering. The ancient Greek theatre at Epidaurus allows spectators sixty metres away to hear a whispered coin drop because its stepped limestone seating rows act as a natural acoustic filter suppressing low-frequency background wind.',
      },
      {
        speaker: 'Lecturer',
        timestamp: '00:48',
        text: 'Fast-forwarding to modern cities, engines have grown quieter, yet above fifty kilometres per hour rolling vehicle tyres dominate highway noise. Engineers now pave urban ring roads with porous quiet-pavement asphalt to absorb tyre sound waves.',
      },
      {
        speaker: 'Lecturer',
        timestamp: '01:07',
        text: 'Finally, rather than trying to build impossible silent zones, contemporary soundscape architects install cascading water fountains near busy plazas to provide acoustic masking, making residual traffic hum feel far less intrusive.',
      },
    ]
  }
  if (key.includes('listening 7.5') || key.includes('academic sections')) {
    return [
      {
        speaker: 'Sam (Section 3)',
        timestamp: '00:00',
        text: 'Part One — Tutorial review. Initially our fieldwork team planned to map coastal nesting seabirds using high-resolution drone photography, but we abandoned drones after two days because rotor noise startled nesting birds and distorted behavioural counts.',
      },
      {
        speaker: 'Tutor (Section 3)',
        timestamp: '00:19',
        text: 'A sensible ethical adjustment. What passive monitoring equipment did you deploy instead?',
      },
      {
        speaker: 'Sam (Section 3)',
        timestamp: '00:26',
        text: 'We mounted weatherproof acoustic sensors along the cliff edge to record bird calls automatically without human disturbance.',
      },
      {
        speaker: 'Professor (Section 4)',
        timestamp: '00:37',
        text: 'Part Two — University lecture on human circadian rhythms. Photoreceptors in the retina are uniquely sensitive to short-wavelength blue light emitted by evening digital screens, which strongly suppresses and delays melatonin release.',
      },
      {
        speaker: 'Professor (Section 4)',
        timestamp: '00:55',
        text: 'To counter sleep disruption among recovering patients, a landmark clinical study in Denmark piloted warm-amber hospital night lighting in neurology wards, reporting faster patient recovery and calmer night shifts.',
      },
    ]
  }
  if (key.includes('geothermal')) {
    return [
      {
        speaker: 'Keynote Engineer',
        timestamp: '00:00',
        text: 'Good morning delegates. As national electricity grids integrate more intermittent wind and solar capacity, geothermal engineering offers a crucial advantage: continuous twenty-four-seven baseload electricity completely independent of weather or daylight.',
      },
      {
        speaker: 'Keynote Engineer',
        timestamp: '00:19',
        text: 'Traditional plants only worked near volcanic hot springs, but Enhanced Geothermal Systems now drill several kilometres underground to circulate fluid through deep fractured granite, extracting clean thermal energy almost anywhere.',
      },
      {
        speaker: 'Keynote Engineer',
        timestamp: '00:36',
        text: 'While drilling costs are falling thanks to oil-field directional rigs, engineers must strictly monitor one primary technical risk: induced micro-seismicity during deep fluid injection, managed via real-time seismic arrays and pressure valves.',
      },
      {
        speaker: 'Keynote Engineer',
        timestamp: '00:55',
        text: 'Globally, Iceland is famous for geothermal heating, yet an equally remarkable success story is Kenya in East Africa, which already generates nearly half of its national electricity supply from Rift Valley geothermal plants.',
      },
    ]
  }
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
