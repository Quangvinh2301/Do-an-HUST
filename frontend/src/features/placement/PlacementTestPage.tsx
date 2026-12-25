import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Headphones,
  RotateCcw,
  Save,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { NeuralAuroraCanvas } from '@/components/ui/NeuralAuroraCanvas'
import { ProgressBar } from '@/components/ui/progress'
import { useQueryClient } from '@tanstack/react-query'
import { api, errorMessage } from '@/lib/api'
import { formatBand } from '@/lib/band'
import { useCourses, useMyPlacementAttempts } from '@/lib/queries'
import type { DifficultyLevel } from '@/lib/types'
import { cn, DIFFICULTY_LABEL, formatClock, formatDateTime } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/stores/toast'

type PlacementCategory = 'GRAMMAR' | 'VOCAB' | 'READING' | 'LISTENING'

interface PlacementQuestion {
  id: string
  category: PlacementCategory
  weight: number
  prompt: string
  passage?: string
  audioScript?: string
  options: string[]
  correctIndex: number
  explanation: string
}

const CATEGORY_LABEL: Record<PlacementCategory, string> = {
  GRAMMAR: 'Ngữ pháp học thuật',
  VOCAB: 'Từ vựng IELTS',
  READING: 'Đọc hiểu (Reading)',
  LISTENING: 'Nghe hiểu (Listening)',
}

const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'g1',
    category: 'GRAMMAR',
    weight: 1,
    prompt: 'Hardly _____ the lecture begun when the projector suddenly stopped working.',
    options: ['had', 'has', 'did', 'was'],
    correctIndex: 0,
    explanation: 'Cấu trúc đảo ngữ với "Hardly": Hardly + had + S + V3/ed + when + S + V2/ed.',
  },
  {
    id: 'g2',
    category: 'GRAMMAR',
    weight: 1.2,
    prompt:
      'Had the municipality invested earlier in public rail, urban congestion _____ dramatically today.',
    options: [
      'would have reduced',
      'would be lower',
      'will have been lower',
      'had been reduced',
    ],
    correctIndex: 1,
    explanation:
      'Câu điều kiện hỗn hợp (Mixed Conditional 3-2): giả thiết quá khứ ("Had... invested") ảnh hưởng tới hiện tại ("today" -> would + V nguyên mẫu).',
  },
  {
    id: 'g3',
    category: 'GRAMMAR',
    weight: 1.3,
    prompt:
      'The report highlights several policy gaps, _____ requires immediate legislative reform.',
    options: ['most of which', 'the most serious of which', 'many of them', 'which most'],
    correctIndex: 1,
    explanation:
      'Động từ "requires" ở ngôi thứ ba số ít -> chủ ngữ phải là số ít ("the most serious of which").',
  },
  {
    id: 'v1',
    category: 'VOCAB',
    weight: 1,
    prompt:
      'Governments must implement stringent measures to _____ the adverse effects of rapid urbanisation.',
    options: ['mitigate', 'aggravate', 'proliferate', 'exacerbate'],
    correctIndex: 0,
    explanation:
      '"Mitigate" (giảm nhẹ) kết hợp chuẩn collocation IELTS với "adverse effects"; các từ còn lại mang nghĩa làm trầm trọng thêm hoặc gia tăng.',
  },
  {
    id: 'v2',
    category: 'VOCAB',
    weight: 1.2,
    prompt:
      'Although the initial findings appeared promising, subsequent trials revealed that the benefits were merely _____.',
    options: ['perpetual', 'ephemeral', 'ubiquitous', 'indispensable'],
    correctIndex: 1,
    explanation:
      'Ngữ cảnh tương phản ("Although... promising"): "ephemeral" = ngắn ngủi, chóng tàn (C1/C2).',
  },
  {
    id: 'v3',
    category: 'VOCAB',
    weight: 1.3,
    prompt:
      'Choose the closest academic paraphrase for "a sharp decline in biodiversity":',
    options: [
      'a gradual stabilisation of ecosystems',
      'a precipitous drop in species richness',
      'a modest fluctuation in wildlife numbers',
      'a negligible shift in marine habitats',
    ],
    correctIndex: 1,
    explanation:
      '"Precipitous drop" = sự sụt giảm mạnh đột ngột; "species richness" tương đương "biodiversity".',
  },
  {
    id: 'r1',
    category: 'READING',
    weight: 1,
    passage:
      'Vertical farms cultivate crops in stacked indoor layers using hydroponics and LED lighting. While they use up to 95% less water than conventional agriculture and eliminate pesticide runoff, their reliance on continuous artificial lighting currently keeps operating electricity costs high, restricting commercial viability mostly to leafy greens and herbs rather than staple grains.',
    prompt:
      'According to the passage, why are staple grains rarely grown in vertical farms today?',
    options: [
      'They require pesticides that cannot be used indoors.',
      'High electricity expenses limit profitable crops to leafy greens and herbs.',
      'Hydroponic systems consume more water than open fields.',
      'Consumers prefer herbs grown in traditional soil.',
    ],
    correctIndex: 1,
    explanation:
      'Đoạn văn nêu rõ chi phí điện chiếu sáng nhân tạo cao khiến tính khả thi thương mại chủ yếu giới hạn ở rau ăn lá và thảo mộc.',
  },
  {
    id: 'r2',
    category: 'READING',
    weight: 1.2,
    passage:
      'Historians once attributed the sudden abandonment of the ancient city solely to foreign invasion. However, recent sediment cores extracted from nearby lakebeds reveal a three-decade megadrought coinciding precisely with the population collapse. Even so, scholars caution that climate stress likely acted as a catalyst rather than the single cause, interacting with fragile trade networks.',
    prompt: 'What is the scholars’ current view regarding the megadrought?',
    options: [
      'It was definitely the sole reason the city collapsed.',
      'It happened several centuries after the city was abandoned.',
      'It triggered collapse alongside existing economic vulnerabilities.',
      'It disproves the existence of ancient lakebeds.',
    ],
    correctIndex: 2,
    explanation:
      '"Acted as a catalyst rather than the single cause, interacting with fragile trade networks" = là chất xúc tác kết hợp với hệ thống thương mại mong manh.',
  },
  {
    id: 'r3',
    category: 'READING',
    weight: 1.3,
    passage:
      'Sleep researchers found that students who reviewed vocabulary right before sleeping retained 24% more words than those who studied in the morning, provided they slept at least seven hours. Surprisingly, extending total study time by an extra hour at the expense of sleep actually reduced recall scores the following afternoon.',
    prompt: 'Which statement is TRUE based on the passage (TRUE / FALSE / NOT GIVEN style)?',
    options: [
      'Sacrificing sleep to study longer improved afternoon recall.',
      'Morning study sessions always guarantee seven hours of sleep.',
      'Sleeping sufficiently after evening revision enhances vocabulary retention.',
      'Students who drank caffeine retained 24% fewer words.',
    ],
    correctIndex: 2,
    explanation:
      'Ôn tập ngay trước khi ngủ và ngủ đủ ít nhất 7 tiếng giúp nhớ nhiều hơn 24% từ vựng.',
  },
  {
    id: 'l1',
    category: 'LISTENING',
    weight: 1,
    audioScript:
      'Good morning, welcome to the University Sports Centre. Standard student membership is forty-five pounds per semester, which includes full gym access. Swimming pool entry is free on weekday mornings before nine, though evening lane sessions require a small booking fee of three pounds.',
    prompt: 'When can student members use the swimming pool without paying an extra fee?',
    options: [
      'Every evening after 6 p.m.',
      'On weekday mornings before 9 a.m.',
      'Only during weekends and holidays.',
      'Never — a 3-pound fee applies at all times.',
    ],
    correctIndex: 1,
    explanation: 'Audio nêu: "Swimming pool entry is free on weekday mornings before nine."',
  },
  {
    id: 'l2',
    category: 'LISTENING',
    weight: 1.2,
    audioScript:
      'Before submitting your dissertation proposal next Friday, remember that the library seminar on citation software has been moved from Room 204 to the Digital Media Lab on the third floor. Attendance is optional for final-year students, but strongly recommended if you are switching to Zotero.',
    prompt: 'What changed about the citation software seminar?',
    options: [
      'It was cancelled until next semester.',
      'It became mandatory for all final-year students.',
      'Its venue moved to the Digital Media Lab on the 3rd floor.',
      'Its deadline was brought forward to Tuesday.',
    ],
    correctIndex: 2,
    explanation:
      'Audio nêu: "has been moved from Room 204 to the Digital Media Lab on the third floor."',
  },
  {
    id: 'l3',
    category: 'LISTENING',
    weight: 1.3,
    audioScript:
      'In our marine biology field study, we initially expected coral bleaching to correlate most closely with tourist boat traffic. Yet when we analysed five years of sensor logs, anomalous sea-surface temperature spikes accounted for nearly eighty percent of bleached sites, whereas boat anchors mainly caused localized physical breakage.',
    prompt: 'What surprised the researchers in the marine biology study?',
    options: [
      'Boat traffic had zero physical impact on reefs.',
      'Sea-surface temperature spikes explained most coral bleaching rather than boat traffic.',
      'Sensor logs failed to record data for five years.',
      'Coral reefs recovered completely within one week.',
    ],
    correctIndex: 1,
    explanation:
      'Ban đầu nhóm nghiên cứu dự đoán do tàu du lịch, nhưng dữ liệu cho thấy gần 80% tẩy trắng san hô đến từ nhiệt độ mặt biển tăng bất thường.',
  },
]

const TOTAL_SECONDS = 12 * 60

function computePlacementOutcome(answers: Record<string, number>) {
  let earnedWeight = 0
  let maxWeight = 0
  let correctCount = 0

  const byCategory: Record<PlacementCategory, { correct: number; total: number }> = {
    GRAMMAR: { correct: 0, total: 0 },
    VOCAB: { correct: 0, total: 0 },
    READING: { correct: 0, total: 0 },
    LISTENING: { correct: 0, total: 0 },
  }

  for (const q of PLACEMENT_QUESTIONS) {
    maxWeight += q.weight
    byCategory[q.category].total += 1
    if (answers[q.id] === q.correctIndex) {
      earnedWeight += q.weight
      correctCount += 1
      byCategory[q.category].correct += 1
    }
  }

  const ratio = maxWeight > 0 ? earnedWeight / maxWeight : 0
  const rawBand = 3.5 + ratio * 4.5
  const estimatedBand = Math.round(rawBand * 2) / 2

  let cefr = 'A2'
  let recommendedLevel: DifficultyLevel = 'BEGINNER'
  let summary =
    'Bạn cần củng cố nền tảng ngữ pháp cốt lõi, từ vựng học thuật cơ bản và kỹ năng nghe chép chính tả.'

  if (estimatedBand >= 7.0) {
    cefr = 'C1'
    recommendedLevel = 'ADVANCED'
    summary =
      'Nền tảng học thuật của bạn rất vững! Hãy tập trung luyện đề Full Test áp lực thời gian và nâng cấp Writing/Speaking lên 7.5–8.0+.'
  } else if (estimatedBand >= 5.5) {
    cefr = 'B2'
    recommendedLevel = 'INTERMEDIATE'
    summary =
      'Bạn đã có nền tảng trung cấp tốt. Lộ trình tối ưu là luyện chuyên sâu các dạng câu hỏi dễ mất điểm và chấm AI Writing/Speaking đều đặn.'
  } else if (estimatedBand >= 4.5) {
    cefr = 'B1'
    recommendedLevel = 'BEGINNER'
    summary =
      'Bạn nắm được ý chính cơ bản nhưng cần mở rộng từ vựng paraphrase và cấu trúc câu phức để vượt ngưỡng Band 5.5–6.0.'
  }

  return {
    correctCount,
    totalCount: PLACEMENT_QUESTIONS.length,
    pct: Math.round((correctCount / PLACEMENT_QUESTIONS.length) * 100),
    estimatedBand,
    cefr,
    recommendedLevel,
    summary,
    byCategory,
  }
}

export function PlacementTestPage() {
  const user = useAuthStore((s) => s.user)
  const updateUser = useAuthStore((s) => s.updateUser)
  const qc = useQueryClient()
  const coursesQuery = useCourses()
  const attemptsQuery = useMyPlacementAttempts()

  const [phase, setPhase] = useState<'intro' | 'running' | 'result'>('intro')
  const [currentIdx, setCurrentIdx] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS)
  const [speakingAudio, setSpeakingAudio] = useState(false)
  const [audioRate, setAudioRate] = useState<0.85 | 1>(1)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savedProfile, setSavedProfile] = useState(false)

  useEffect(() => {
    if (phase !== 'running') return
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer)
          setPhase('result')
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [phase])

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [currentIdx, phase])

  const currentQuestion = PLACEMENT_QUESTIONS[currentIdx]
  const answeredTotal = Object.keys(answers).length
  const outcome = useMemo(() => computePlacementOutcome(answers), [answers])

  const recommendedCourses = useMemo(() => {
    const all = coursesQuery.data ?? []
    const matched = all.filter((c) => c.difficultyLevel === outcome.recommendedLevel)
    return (matched.length > 0 ? matched : all).slice(0, 3)
  }, [coursesQuery.data, outcome.recommendedLevel])

  const playListeningAudio = (script: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      toast.error('Trình duyệt không hỗ trợ Web Speech Audio.')
      return
    }
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(script)
    utter.lang = 'en-GB'
    utter.rate = audioRate
    utter.onstart = () => setSpeakingAudio(true)
    utter.onend = () => setSpeakingAudio(false)
    utter.onerror = () => setSpeakingAudio(false)
    window.speechSynthesis.speak(utter)
  }

  const startTest = () => {
    setAnswers({})
    setCurrentIdx(0)
    setSecondsLeft(TOTAL_SECONDS)
    setSavedProfile(false)
    setPhase('running')
  }

  const handleSaveToProfile = async () => {
    if (!user) return
    setSavingProfile(true)
    try {
      await api.savePlacementAttempt({
        grammarScore: outcome.byCategory.GRAMMAR.correct,
        vocabScore: outcome.byCategory.VOCAB.correct,
        readingScore: outcome.byCategory.READING.correct,
        listeningScore: outcome.byCategory.LISTENING.correct,
        totalCorrect: outcome.correctCount,
        totalQuestions: outcome.totalCount,
        estimatedBand: outcome.estimatedBand,
        recommendedLevel: outcome.recommendedLevel,
      })
      const updated = await api.updateProfile({
        fullName: user.fullName,
        avatarUrl: user.avatarUrl ?? null,
        phone: user.phone ?? null,
        targetBand: Math.max(user.targetBand ?? 6.5, Math.min(9.0, outcome.estimatedBand + 1.0)),
        currentLevel: outcome.recommendedLevel,
        qualification: `Placement Test: Band ${formatBand(outcome.estimatedBand)} (${outcome.cefr})`,
        bio: user.bio ?? null,
      })
      updateUser(updated)
      qc.invalidateQueries({ queryKey: ['my-placement-attempts'] })
      setSavedProfile(true)
      toast.success(
        'Đã lưu lịch sử Placement Test & Hồ sơ',
        `Trình độ hiện tại: ${DIFFICULTY_LABEL[outcome.recommendedLevel]} · Band ${formatBand(outcome.estimatedBand)}`,
      )
    } catch (err) {
      toast.error('Không thể cập nhật hồ sơ', errorMessage(err))
    } finally {
      setSavingProfile(false)
    }
  }

  return (
    <div className="space-y-6">
      <section className="bento-hero-blue animate-fade-up p-6 sm:p-7">
        <div className="arch-grid-light pointer-events-none absolute inset-0 opacity-50" />
        <NeuralAuroraCanvas variant="dark" density={18} className="opacity-85" />
        <div className="animate-aurora-a pointer-events-none absolute -right-12 -top-12 size-56 rounded-full bg-indigo-400/25 blur-3xl" />
        <div className="animate-aurora-b pointer-events-none absolute -bottom-16 left-1/3 size-52 rounded-full bg-teal-300/20 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-0.5 text-[11px] font-bold text-white backdrop-blur-md">
              <Compass className="size-3 text-amber-300" />
              IELTS Diagnostic Placement Test · 12 phút
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Kiểm tra đầu vào IELTS (12 phút)
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-blue-100/90">
              Đánh giá nhanh năng lực Ngữ pháp, Từ vựng, Reading &amp; Listening để ước lượng Band điểm, quy đổi CEFR và gợi ý lộ trình khóa học phù hợp.
            </p>
          </div>
          {phase === 'intro' && (
            <Button
              size="sm"
              className="shrink-0 bg-white bg-none text-blue-700 shadow-lg hover:bg-blue-50"
              onClick={startTest}
            >
              <Sparkles className="size-4" /> Bắt đầu làm bài ngay
            </Button>
          )}
        </div>
      </section>

      {phase === 'intro' && (
        <div className="beam-card animate-fade-up stagger-1">
          <div className="beam-card-inner space-y-6 p-6 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2">
              <Badge tone="lavender" className="gap-1.5">
                <Compass className="size-3.5" /> IELTS Diagnostic Placement Test
              </Badge>
              <h2 className="text-xl font-bold text-foreground">
                Xác định đúng Band điểm hiện tại trước khi bắt đầu lộ trình
              </h2>
              <p className="max-w-2xl text-sm text-muted-foreground">
                Bài kiểm tra gồm <b>12 câu hỏi có trọng số tăng dần</b> theo 4 mảng năng lực cốt lõi
                (Ngữ pháp, Từ vựng học thuật, Reading Inference và Listening Comprehension). Sau khi
                hoàn thành, hệ thống tự động đề xuất khóa học phù hợp trong danh mục của bạn.
              </p>
            </div>
            <Button size="lg" onClick={startTest}>
              <Sparkles className="size-4" /> Bắt đầu kiểm tra (12 phút)
            </Button>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {(['GRAMMAR', 'VOCAB', 'READING', 'LISTENING'] as PlacementCategory[]).map((cat) => (
              <div key={cat} className="rounded-2xl border bg-muted/35 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  {CATEGORY_LABEL[cat]}
                </p>
                <p className="mt-1 text-lg font-extrabold">3 câu hỏi</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {cat === 'LISTENING'
                    ? 'Nghe trực tiếp bằng giọng chuẩn Anh-Anh (có chỉnh tốc độ).'
                    : cat === 'READING'
                      ? 'Đọc hiểu suy luận & dạng True/False/Not Given.'
                      : 'Phân loại từ Band 4.0 đến Band 7.5+.'}
                </p>
              </div>
            ))}
          </div>
          </div>
        </div>
      )}

      {phase === 'intro' && (attemptsQuery.data ?? []).length > 0 && (
        <div className="card space-y-3 p-5">
          <h3 className="text-sm font-bold">Lịch sử đánh giá đầu vào đã lưu</h3>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {(attemptsQuery.data ?? []).slice(0, 4).map((att) => (
              <div
                key={att.id}
                className="flex items-center justify-between rounded-xl border bg-muted/30 px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-bold text-primary">Band {formatBand(att.estimatedBand)}</p>
                  <p className="text-muted-foreground">
                    Đúng {att.totalCorrect}/{att.totalQuestions} · {formatDateTime(att.createdAt)}
                  </p>
                </div>
                <Badge tone="lavender">{DIFFICULTY_LABEL[att.recommendedLevel]}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {phase === 'running' && currentQuestion && (
        <div className="space-y-5">
          {/* Top progress bar & timer */}
          <div className="card flex flex-wrap items-center justify-between gap-4 p-4">
            <div className="flex items-center gap-3">
              <Badge tone="lavender">{CATEGORY_LABEL[currentQuestion.category]}</Badge>
              <span className="text-sm font-bold">
                Câu {currentIdx + 1} / {PLACEMENT_QUESTIONS.length}
              </span>
              <span className="text-xs text-muted-foreground">
                (Đã chọn {answeredTotal}/{PLACEMENT_QUESTIONS.length})
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-bold tabular-nums',
                  secondsLeft < 120
                    ? 'bg-danger/15 text-danger'
                    : 'bg-primary-soft text-primary',
                )}
              >
                <Clock className="size-4" /> {formatClock(secondsLeft)}
              </div>
              <Button size="sm" onClick={() => setPhase('result')}>
                Nộp bài ngay
              </Button>
            </div>
          </div>

          <ProgressBar value={answeredTotal} max={PLACEMENT_QUESTIONS.length} />

          {/* Question Navigator Pills */}
          <div className="flex flex-wrap gap-1.5">
            {PLACEMENT_QUESTIONS.map((q, idx) => {
              const answered = answers[q.id] !== undefined
              const isCur = idx === currentIdx
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={cn(
                    'flex size-9 items-center justify-center rounded-xl border text-xs font-bold transition-colors',
                    isCur
                      ? 'border-primary bg-primary text-white shadow-sm'
                      : answered
                        ? 'border-success/40 bg-success-soft/40 text-success'
                        : 'bg-surface text-muted-foreground hover:border-primary/40',
                  )}
                >
                  {idx + 1}
                </button>
              )
            })}
          </div>

          {/* Question Card */}
          <div className="card space-y-5 p-6">
            {currentQuestion.passage && (
              <div className="rounded-2xl border bg-muted/35 p-4 text-sm leading-relaxed text-foreground/90">
                <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                  <BookOpen className="size-3.5" /> Đoạn đọc học thuật
                </p>
                {currentQuestion.passage}
              </div>
            )}

            {currentQuestion.audioScript && (
              <div className="rounded-2xl border border-primary/25 bg-primary-soft/20 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-primary">
                    <Headphones className="size-4" />
                    Bấm phát để nghe đoạn hội thoại / thông báo IELTS Listening
                  </div>
                  <div className="flex items-center gap-1.5">
                    {([0.85, 1] as const).map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => setAudioRate(rate)}
                        className={cn(
                          'rounded-lg border px-2.5 py-1 text-xs font-bold',
                          audioRate === rate
                            ? 'border-primary bg-primary text-white'
                            : 'bg-surface text-muted-foreground',
                        )}
                      >
                        {rate}x
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => playListeningAudio(currentQuestion.audioScript!)}
                  >
                    <Volume2 className="size-4" />
                    {speakingAudio ? 'Đang phát audio...' : 'Phát audio câu hỏi'}
                  </Button>
                </div>
              </div>
            )}

            <h3 className="text-base font-bold leading-snug text-foreground">
              {currentQuestion.prompt}
            </h3>

            <div className="grid gap-2.5">
              {currentQuestion.options.map((opt, optIdx) => {
                const selected = answers[currentQuestion.id] === optIdx
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optIdx }))
                    }
                    className={cn(
                      'flex items-center gap-3 rounded-2xl border p-3.5 text-left text-sm transition-all',
                      selected
                        ? 'border-primary bg-primary-soft/45 font-semibold text-foreground shadow-sm'
                        : 'bg-surface hover:border-primary/40 hover:bg-muted/30',
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold',
                        selected ? 'bg-primary text-white' : 'bg-muted text-muted-foreground',
                      )}
                    >
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span>{opt}</span>
                  </button>
                )
              })}
            </div>

            <div className="flex items-center justify-between border-t pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              >
                <ChevronLeft className="size-4" /> Câu trước
              </Button>

              {currentIdx < PLACEMENT_QUESTIONS.length - 1 ? (
                <Button
                  size="sm"
                  onClick={() =>
                    setCurrentIdx((i) => Math.min(PLACEMENT_QUESTIONS.length - 1, i + 1))
                  }
                >
                  Câu tiếp theo <ChevronRight className="size-4" />
                </Button>
              ) : (
                <Button size="sm" onClick={() => setPhase('result')}>
                  Hoàn thành & Xem Band điểm
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {phase === 'result' && (
        <div className="space-y-6">
          {/* Result Summary Banner */}
          <div className="card grid gap-6 p-6 lg:grid-cols-12 lg:p-8">
            <div className="space-y-3 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="success-soft">Hoàn thành Placement Test</Badge>
                <Badge tone="lavender">CEFR {outcome.cefr}</Badge>
                <Badge tone="info">Đề xuất: {DIFFICULTY_LABEL[outcome.recommendedLevel]}</Badge>
              </div>
              <h2 className="text-2xl font-bold tracking-tight">
                Trình độ ước lượng của bạn: Band {formatBand(outcome.estimatedBand)} ({outcome.cefr})
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{outcome.summary}</p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <Button onClick={handleSaveToProfile} disabled={savingProfile || savedProfile}>
                  <Save className="size-4" />
                  {savedProfile
                    ? 'Đã lưu vào Hồ sơ cá nhân'
                    : savingProfile
                      ? 'Đang lưu...'
                      : 'Lưu trình độ vào Hồ sơ'}
                </Button>
                <Button variant="outline" onClick={startTest}>
                  <RotateCcw className="size-4" /> Làm lại bài test
                </Button>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center rounded-2xl bg-primary-soft p-6 text-center lg:col-span-4">
              <Award className="size-8 text-primary" />
              <p className="mt-2 text-xs font-bold uppercase tracking-wider text-primary">
                Estimated IELTS Band
              </p>
              <p className="mt-1 text-5xl font-extrabold text-primary">
                {formatBand(outcome.estimatedBand)}
              </p>
              <p className="mt-2 text-xs font-semibold text-muted-foreground">
                Đúng {outcome.correctCount}/{outcome.totalCount} câu ({outcome.pct}%)
              </p>
            </div>
          </div>

          {/* 4 Category Breakdown */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(['GRAMMAR', 'VOCAB', 'READING', 'LISTENING'] as PlacementCategory[]).map((cat) => {
              const st = outcome.byCategory[cat]
              const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0
              return (
                <div key={cat} className="card space-y-2.5 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    {CATEGORY_LABEL[cat]}
                  </p>
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-extrabold text-primary">{pct}%</span>
                    <span className="text-xs text-muted-foreground">
                      {st.correct}/{st.total} đúng
                    </span>
                  </div>
                  <ProgressBar value={st.correct} max={st.total} />
                </div>
              )
            })}
          </div>

          {/* Recommended Courses from Backend */}
          <section className="card space-y-4 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold">
                  Khóa học IELTS phù hợp với trình độ {DIFFICULTY_LABEL[outcome.recommendedLevel]}
                </h3>
                <p className="text-xs text-muted-foreground">
                  Gợi ý trực tiếp từ danh mục khóa học hiện có trên hệ thống.
                </p>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/courses">Xem tất cả khóa học</Link>
              </Button>
            </div>
            {recommendedCourses.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Hiện chưa có khóa học nào trong hệ thống. Hãy truy cập trang Khóa học sau!
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-3">
                {recommendedCourses.map((c) => (
                  <Link
                    key={c.id}
                    to={`/courses/${c.id}`}
                    className="rounded-2xl border p-4 transition-colors hover:border-primary hover:bg-primary-soft/20"
                  >
                    <Badge tone="lavender">{DIFFICULTY_LABEL[c.difficultyLevel]}</Badge>
                    <h4 className="mt-2 font-bold text-foreground">{c.title}</h4>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {c.description}
                    </p>
                    <p className="mt-3 text-xs font-semibold text-primary">
                      Mục tiêu vượt qua: Band {formatBand(c.passThreshold)} →
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Detailed Explanations */}
          <section className="card overflow-hidden">
            <div className="border-b px-5 py-4">
              <h3 className="text-base font-bold">Đáp án & Giải thích chi tiết</h3>
            </div>
            <ul className="divide-y">
              {PLACEMENT_QUESTIONS.map((q, idx) => {
                const picked = answers[q.id]
                const ok = picked === q.correctIndex
                return (
                  <li key={q.id} className="space-y-1.5 px-5 py-4 text-sm">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-semibold">
                        <span className="mr-1.5 text-primary">Câu {idx + 1}.</span>
                        {q.prompt}
                      </p>
                      <Badge tone={ok ? 'success-soft' : 'danger'} className="shrink-0 gap-1">
                        {ok ? (
                          <>
                            <CheckCircle2 className="size-3.5" /> Đúng
                          </>
                        ) : (
                          <>
                            <XCircle className="size-3.5" /> Sai
                          </>
                        )}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Bạn chọn:{' '}
                      <b className="text-foreground">
                        {picked !== undefined ? q.options[picked] : 'Bỏ trống'}
                      </b>{' '}
                      · Đáp án đúng:{' '}
                      <b className="text-success">{q.options[q.correctIndex]}</b>
                    </p>
                    <p className="rounded-xl bg-muted/40 p-2.5 text-xs text-foreground/85">
                      {q.explanation}
                    </p>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>
      )}
    </div>
  )
}
