import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronRight,
  Clock,
  Flag,
  HelpCircle,
  History,
  Infinity as InfinityIcon,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  Star,
  Volume2,
  X,
  XCircle,
} from 'lucide-react'
import { Logo } from '@/components/Logo'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ProgressBar } from '@/components/ui/progress'
import { EmptyState, ErrorState, PageLoader } from '@/components/ui/states'
import { api, errorMessage } from '@/lib/api'
import {
  useFlashcardDeckDetail,
  useSubmitFlashcardQuiz,
} from '@/lib/queries'
import type {
  FlashcardItem,
  FlashcardMastery,
  FlashcardQuiz,
  FlashcardQuizQuestion,
  FlashcardQuizResult,
  FlashcardQuizType,
} from '@/lib/types'
import { cn, formatClock } from '@/lib/utils'
import { toast } from '@/stores/toast'
import { speakWord } from './speech'

type Phase = 'lobby' | 'active' | 'result'
type ScopeMode = 'all' | 'unmastered'
type DurationMode = 'recommended' | 'custom' | 'unlimited'

interface RecordedCardAnswer {
  cardId: string
  questionType: FlashcardQuizType
  answer: string
  correct: boolean
}

interface QuizDraft {
  quiz: FlashcardQuiz
  answers: Record<number, string>
  checkedMap: Record<number, boolean>
  currentIdx: number
  elapsedSeconds: number
  limitSeconds: number | null
  scopeMode: ScopeMode
  roundNumber: number
  initialCardIds: string[]
  latestByCard: Record<string, RecordedCardAnswer>
  totalAnswered: number
  totalCorrect: number
  savedAt: number
}

const MASTERY_DISPLAY: Record<
  FlashcardMastery,
  { label: string; badgeClass: string }
> = {
  NEW: {
    label: 'CÂY NON',
    badgeClass:
      'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
  },
  LEARNING: {
    label: 'ĐANG HỌC',
    badgeClass:
      'bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800',
  },
  REVIEW: {
    label: 'ÔN TẬP',
    badgeClass:
      'bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800',
  },
  MASTERED: {
    label: 'THÀNH THẠO',
    badgeClass:
      'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
  },
}

function buildWordHint(word: string): string {
  const trimmed = word.trim()
  if (trimmed.length <= 2) return `${trimmed} (${trimmed.length} chữ cái)`
  const first = trimmed[0]
  const last = trimmed[trimmed.length - 1]
  const middle = '_ '.repeat(Math.max(1, trimmed.length - 2)).trim()
  return `${first} ${middle} ${last} (${trimmed.length} chữ cái)`
}

function prioritizeQuestions(
  questions: FlashcardQuizQuestion[],
  scopeMode: ScopeMode,
  cardMap: Map<string, FlashcardItem>,
  latestByCard: Record<string, RecordedCardAnswer>,
): FlashcardQuizQuestion[] {
  if (scopeMode !== 'unmastered') return questions
  return [...questions].sort((a, b) => {
    const prevA = latestByCard[a.cardId]
    const prevB = latestByCard[b.cardId]
    const needsA =
      prevA?.correct === false ||
      cardMap.get(a.cardId)?.masteryStatus !== 'MASTERED'
    const needsB =
      prevB?.correct === false ||
      cardMap.get(b.cardId)?.masteryStatus !== 'MASTERED'
    return Number(needsB) - Number(needsA)
  })
}

export function FlashcardQuizPage() {
  const { deckId = '' } = useParams()
  const [searchParams] = useSearchParams()

  const courseId = searchParams.get('courseId')
  const sectionId = searchParams.get('sectionId')
  const querySuffix =
    courseId && sectionId
      ? `?courseId=${encodeURIComponent(courseId)}&sectionId=${encodeURIComponent(sectionId)}`
      : ''

  const detailQuery = useFlashcardDeckDetail(deckId)
  const deck = detailQuery.data?.deck
  const cards = detailQuery.data?.cards ?? []

  const submitQuizMutation = useSubmitFlashcardQuiz(
    deckId,
    courseId ?? deck?.courseId,
  )

  const draftKey = `ielts_flashcard_quiz_draft_${deckId}`

  // Lobby setup state
  const [phase, setPhase] = useState<Phase>('lobby')
  const [scopeMode, setScopeMode] = useState<ScopeMode>('all')
  const [durationMode, setDurationMode] = useState<DurationMode>('custom')
  const [customMinutes, setCustomMinutes] = useState(3)
  const [draft, setDraft] = useState<QuizDraft | null>(null)

  // Active quiz state
  const [starting, setStarting] = useState(false)
  const [loadingNextRound, setLoadingNextRound] = useState(false)
  const [quiz, setQuiz] = useState<FlashcardQuiz | null>(null)
  const [currentIdx, setCurrentIdx] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [checkedMap, setCheckedMap] = useState<Record<number, boolean>>({})
  const [showHint, setShowHint] = useState(false)
  const [limitSeconds, setLimitSeconds] = useState<number | null>(180)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [roundNumber, setRoundNumber] = useState(1)
  const [initialCardIds, setInitialCardIds] = useState<string[]>([])
  const [latestByCard, setLatestByCard] = useState<
    Record<string, RecordedCardAnswer>
  >({})
  const [totalAnswered, setTotalAnswered] = useState(0)
  const [totalCorrect, setTotalCorrect] = useState(0)
  const [speakingKey, setSpeakingKey] = useState<string | null>(null)

  // Result state
  const [result, setResult] = useState<FlashcardQuizResult | null>(null)

  // Refs for timer auto-submit closure safety
  const autoSubmittedRef = useRef(false)
  const quizRef = useRef<FlashcardQuiz | null>(null)
  const initialCardIdsRef = useRef<string[]>([])
  const latestByCardRef = useRef<Record<string, RecordedCardAnswer>>({})
  const speakingTimerRef = useRef<number | null>(null)

  useEffect(() => {
    quizRef.current = quiz
  }, [quiz])

  useEffect(() => {
    initialCardIdsRef.current = initialCardIds
  }, [initialCardIds])

  useEffect(() => {
    latestByCardRef.current = latestByCard
  }, [latestByCard])

  useEffect(() => {
    return () => {
      if (speakingTimerRef.current) {
        window.clearTimeout(speakingTimerRef.current)
      }
    }
  }, [])

  // Load any saved draft for this deck
  useEffect(() => {
    setPhase('lobby')
    setResult(null)
    setQuiz(null)
    autoSubmittedRef.current = false
    try {
      const raw = sessionStorage.getItem(draftKey)
      if (raw) {
        const parsed = JSON.parse(raw) as QuizDraft
        if (parsed?.quiz?.questions?.length) {
          setDraft(parsed)
          return
        }
      }
    } catch {
      // Ignore storage parse error
    }
    setDraft(null)
  }, [draftKey])

  const cardMap = useMemo(() => {
    const map = new Map<string, FlashcardItem>()
    for (const c of cards) map.set(c.id, c)
    return map
  }, [cards])

  const totalTopicCards = cards.length
  const recommendedMinutes = Math.max(
    3,
    Math.ceil(Math.max(1, totalTopicCards) * 0.4),
  )
  const unmasteredCount = cards.filter(
    (c) => c.masteryStatus !== 'MASTERED',
  ).length

  const selectedMinutes =
    durationMode === 'recommended'
      ? recommendedMinutes
      : durationMode === 'custom'
        ? customMinutes
        : null

  const triggerSpeak = useCallback((key: string, word: string) => {
    setSpeakingKey(key)
    if (speakingTimerRef.current) {
      window.clearTimeout(speakingTimerRef.current)
    }
    speakingTimerRef.current = window.setTimeout(() => {
      setSpeakingKey(null)
    }, 700)
    speakWord(word, 'en-US')
  }, [])

  const saveDraftAndGoLobby = useCallback(() => {
    if (quiz && phase === 'active') {
      const nextDraft: QuizDraft = {
        quiz,
        answers,
        checkedMap,
        currentIdx,
        elapsedSeconds,
        limitSeconds,
        scopeMode,
        roundNumber,
        initialCardIds,
        latestByCard,
        totalAnswered,
        totalCorrect,
        savedAt: Date.now(),
      }
      setDraft(nextDraft)
      try {
        sessionStorage.setItem(draftKey, JSON.stringify(nextDraft))
      } catch {
        // Ignore storage quota error
      }
    }
    setPhase('lobby')
  }, [
    quiz,
    phase,
    answers,
    checkedMap,
    currentIdx,
    elapsedSeconds,
    limitSeconds,
    scopeMode,
    roundNumber,
    initialCardIds,
    latestByCard,
    totalAnswered,
    totalCorrect,
    draftKey,
  ])

  const clearDraft = useCallback(() => {
    setDraft(null)
    try {
      sessionStorage.removeItem(draftKey)
    } catch {
      // Ignore
    }
  }, [draftKey])

  const handleStartFresh = useCallback(async () => {
    if (!deckId || starting) return
    if (cards.length === 0) {
      toast.error('Bộ thẻ chưa có từ vựng nào để kiểm tra')
      return
    }
    setStarting(true)
    autoSubmittedRef.current = false
    try {
      const raw = await api.generateFlashcardQuiz(deckId)
      const orderedQuestions = prioritizeQuestions(
        raw.questions,
        scopeMode,
        cardMap,
        {},
      )
      const orderedQuiz: FlashcardQuiz = { ...raw, questions: orderedQuestions }
      const seedIds = orderedQuestions.map((q) => q.cardId)
      const seconds = selectedMinutes !== null ? selectedMinutes * 60 : null

      clearDraft()
      setQuiz(orderedQuiz)
      setInitialCardIds(seedIds)
      initialCardIdsRef.current = seedIds
      setLatestByCard({})
      latestByCardRef.current = {}
      setRoundNumber(1)
      setTotalAnswered(0)
      setTotalCorrect(0)
      setCurrentIdx(0)
      setAnswers({})
      setCheckedMap({})
      setShowHint(false)
      setElapsedSeconds(0)
      setLimitSeconds(seconds)
      setResult(null)
      setPhase('active')
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setStarting(false)
    }
  }, [deckId, starting, cards.length, scopeMode, cardMap, selectedMinutes, clearDraft])

  const handleResumeDraft = () => {
    if (!draft) return
    autoSubmittedRef.current = false
    const seedIds =
      draft.initialCardIds?.length > 0
        ? draft.initialCardIds
        : draft.quiz.questions.map((q) => q.cardId)
    setQuiz(draft.quiz)
    setInitialCardIds(seedIds)
    initialCardIdsRef.current = seedIds
    setLatestByCard(draft.latestByCard ?? {})
    latestByCardRef.current = draft.latestByCard ?? {}
    setRoundNumber(draft.roundNumber ?? 1)
    setTotalAnswered(draft.totalAnswered ?? 0)
    setTotalCorrect(draft.totalCorrect ?? 0)
    setAnswers(draft.answers ?? {})
    setCheckedMap(draft.checkedMap ?? {})
    setCurrentIdx(
      Math.min(
        Math.max(0, draft.currentIdx ?? 0),
        Math.max(0, draft.quiz.questions.length - 1),
      ),
    )
    setElapsedSeconds(draft.elapsedSeconds ?? 0)
    setLimitSeconds(draft.limitSeconds ?? null)
    setScopeMode(draft.scopeMode ?? 'all')
    setShowHint(false)
    setResult(null)
    setPhase('active')
  }

  const handleSubmitAll = useCallback(async () => {
    const activeQuiz = quizRef.current
    if (!activeQuiz || submitQuizMutation.isPending) return
    const targetIds =
      initialCardIdsRef.current.length > 0
        ? initialCardIdsRef.current
        : activeQuiz.questions.map((q) => q.cardId)
    const recorded = { ...latestByCardRef.current }
    // Capture any active typed/selected answer that hasn't been explicitly checked before timeout
    activeQuiz.questions.forEach((q, idx) => {
      if (!recorded[q.cardId]) {
        const draftAns = (answers[idx] ?? '').trim()
        if (draftAns) {
          recorded[q.cardId] = {
            cardId: q.cardId,
            questionType: q.questionType,
            answer: draftAns,
            correct: false,
          }
        }
      }
    })

    const payload = targetIds.map((cardId) => {
      const saved = recorded[cardId]
      if (saved) {
        return {
          cardId: saved.cardId,
          questionType: saved.questionType,
          answer: saved.answer,
        }
      }
      const fallbackQ = activeQuiz.questions.find((q) => q.cardId === cardId)
      return {
        cardId,
        questionType: fallbackQ?.questionType ?? 'PRONUNCIATION_MC',
        answer: '',
      }
    })

    try {
      const res = await submitQuizMutation.mutateAsync({
        items: payload,
        quizToken: activeQuiz.quizToken,
      })
      clearDraft()
      setResult(res)
      setPhase('result')
      if (res.passed) {
        toast.success(
          `Chúc mừng! Bạn đạt ${res.scorePct}% và đã hoàn thành bộ thẻ.`,
        )
      } else {
        toast.info(
          `Bạn đạt ${res.scorePct}% (cần ${res.passThreshold}%). Hãy thử làm lại đề mới!`,
        )
      }
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }, [submitQuizMutation, clearDraft, answers])

  // Timer tick during active quiz
  useEffect(() => {
    if (phase !== 'active' || !quiz) return
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [phase, quiz])

  useEffect(() => {
    if (
      phase !== 'active' ||
      !quiz ||
      limitSeconds === null ||
      elapsedSeconds < limitSeconds ||
      autoSubmittedRef.current
    ) {
      return
    }
    autoSubmittedRef.current = true
    toast.info('Hết thời gian! Hệ thống đang tự động tổng kết bài kiểm tra.')
    void handleSubmitAll()
  }, [phase, quiz, limitSeconds, elapsedSeconds, handleSubmitAll])

  const currentQuestion = quiz?.questions[currentIdx]
  const currentCard = currentQuestion ? cardMap.get(currentQuestion.cardId) : undefined
  const currentAnswer = (answers[currentIdx] ?? '').trim()
  const isCurrentChecked = Boolean(checkedMap[currentIdx])

  const evaluateAnswer = useCallback(
    (q: FlashcardQuizQuestion, ans: string): boolean => {
      const expectedWord = (cardMap.get(q.cardId)?.frontText ?? '').trim().toLowerCase()
      if (q.questionType === 'PRONUNCIATION_MC') {
        const chosen = q.options.find((o) => o.optionKey === ans)
        if (chosen && expectedWord) {
          return chosen.speakWord.trim().toLowerCase() === expectedWord
        }
        return ans === q.cardId
      }
      return expectedWord === ans.trim().toLowerCase()
    },
    [cardMap],
  )

  const checkCurrentQuestion = useCallback(() => {
    if (!currentQuestion || !currentAnswer || isCurrentChecked) return
    const ok = evaluateAnswer(currentQuestion, currentAnswer)
    const record: RecordedCardAnswer = {
      cardId: currentQuestion.cardId,
      questionType: currentQuestion.questionType,
      answer: currentAnswer,
      correct: ok,
    }
    setCheckedMap((prev) => ({ ...prev, [currentIdx]: true }))
    setLatestByCard((prev) => {
      const next = { ...prev, [currentQuestion.cardId]: record }
      latestByCardRef.current = next
      return next
    })
    setTotalAnswered((n) => n + 1)
    if (ok) setTotalCorrect((n) => n + 1)
  }, [currentQuestion, currentAnswer, isCurrentChecked, currentIdx, evaluateAnswer])

  const startNextLoopRound = useCallback(async () => {
    if (!deckId || loadingNextRound) return
    setLoadingNextRound(true)
    try {
      const raw = await api.generateFlashcardQuiz(deckId)
      const orderedQuestions = prioritizeQuestions(
        raw.questions,
        scopeMode,
        cardMap,
        latestByCardRef.current,
      )
      setQuiz({ ...raw, questions: orderedQuestions })
      const nextRound = roundNumber + 1
      setRoundNumber(nextRound)
      toast.info(`Bắt đầu vòng ôn thứ ${nextRound}!`)
      setCurrentIdx(0)
      setAnswers({})
      setCheckedMap({})
      setShowHint(false)
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setLoadingNextRound(false)
    }
  }, [deckId, loadingNextRound, scopeMode, cardMap])

  const goNextOrLoop = useCallback(() => {
    if (!quiz) return
    if (currentIdx + 1 < quiz.questions.length) {
      setCurrentIdx((i) => i + 1)
      setShowHint(false)
      return
    }
    if (limitSeconds === null || elapsedSeconds < limitSeconds) {
      void startNextLoopRound()
    } else if (!autoSubmittedRef.current) {
      autoSubmittedRef.current = true
      void handleSubmitAll()
    }
  }, [quiz, currentIdx, limitSeconds, elapsedSeconds, startNextLoopRound, handleSubmitAll])

  // Keyboard shortcuts (Enter on lobby; 1-4 & Enter on active question)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const isTextInput =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA'

      if (phase === 'lobby' && e.key === 'Enter' && !isTextInput) {
        e.preventDefault()
        void handleStartFresh()
        return
      }

      if (phase === 'active' && currentQuestion) {
        if (
          currentQuestion.questionType === 'PRONUNCIATION_MC' &&
          !isCurrentChecked &&
          ['1', '2', '3', '4'].includes(e.key)
        ) {
          const optIdx = Number(e.key) - 1
          const opt = currentQuestion.options[optIdx]
          if (opt) {
            e.preventDefault()
            setAnswers((prev) => ({ ...prev, [currentIdx]: opt.optionKey }))
            triggerSpeak(opt.optionKey, opt.speakWord)
          }
          return
        }

        if (e.key === 'Enter') {
          e.preventDefault()
          if (!isCurrentChecked) {
            if (currentAnswer) checkCurrentQuestion()
          } else {
            goNextOrLoop()
          }
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    phase,
    handleStartFresh,
    currentQuestion,
    isCurrentChecked,
    currentIdx,
    currentAnswer,
    triggerSpeak,
    checkCurrentQuestion,
    goNextOrLoop,
  ])

  if (detailQuery.isLoading) return <PageLoader />
  if (detailQuery.isError || !deck) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <ErrorState
          message={errorMessage(detailQuery.error)}
          onRetry={() => detailQuery.refetch()}
        />
      </div>
    )
  }

  const backToDeckUrl = `/flashcards/${deck.id}${querySuffix}`
  const backToCourseOrHubUrl =
    courseId && sectionId
      ? `/learn/${courseId}/${sectionId}/flashcards`
      : '/flashcards'

  const displayTimeSeconds =
    limitSeconds !== null
      ? Math.max(0, limitSeconds - elapsedSeconds)
      : elapsedSeconds

  const isCurrentCorrect =
    currentQuestion && isCurrentChecked
      ? evaluateAnswer(currentQuestion, currentAnswer)
      : false

  const coveredUniqueCount = Object.keys(latestByCard).length
  const canManualSubmit =
    initialCardIds.length > 0 && coveredUniqueCount >= initialCardIds.length

  // ==================== PHASE 1: LOBBY ====================
  if (phase === 'lobby') {
    return (
      <div className="flex min-h-screen flex-col bg-surface text-foreground">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b bg-surface px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              className="rounded-full"
              asChild
              aria-label="Quay lại bộ thẻ"
            >
              <Link to={backToDeckUrl}>
                <ArrowLeft />
              </Link>
            </Button>
            <Logo subtitle="VOCABULARY" />
          </div>

          <div className="hidden items-center gap-2 rounded-full border bg-muted/40 px-4 py-1.5 text-sm font-bold sm:inline-flex">
            <Brain className="size-4 text-rose-500" />
            <span>Kiểm tra từ vựng</span>
          </div>

          <Badge tone="lavender">
            {deck.topic} · {totalTopicCards} từ
          </Badge>
        </header>

        <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center px-4 py-10 pb-32">
          {draft && (
            <button
              type="button"
              onClick={handleResumeDraft}
              className="mb-6 inline-flex items-center gap-2 rounded-full border bg-background px-4 py-1.5 text-xs font-medium shadow-xs transition-colors hover:bg-muted"
            >
              <History className="size-3.5 text-rose-500" />
              <span className="text-muted-foreground">Phiên học chưa xong</span>
              <span className="inline-flex items-center font-bold text-rose-600">
                Học tiếp <ChevronRight className="size-3.5" />
              </span>
            </button>
          )}

          <h1 className="text-center text-3xl font-extrabold tracking-tight">
            Học & Kiểm tra từ vựng
          </h1>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            Chủ đề <strong className="text-foreground">{deck.topic}</strong> · Bộ{' '}
            <strong className="text-foreground">{deck.title}</strong> ({totalTopicCards}{' '}
            từ). Các từ sẽ xoay vòng liên tục trong suốt thời gian bạn chọn — đạt tối thiểu{' '}
            <strong className="text-foreground">{deck.passThreshold}%</strong> để hoàn thành.
          </p>

          {/* Segmented Scope Selector */}
          <div className="mt-7 inline-flex rounded-full border bg-muted/60 p-1">
            <button
              type="button"
              onClick={() => setScopeMode('all')}
              className={cn(
                'inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm',
                scopeMode === 'all'
                  ? 'bg-surface text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <BookOpen className="size-4" />
              Học tất cả từ vựng ({totalTopicCards})
            </button>
            <button
              type="button"
              onClick={() => setScopeMode('unmastered')}
              className={cn(
                'inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm',
                scopeMode === 'unmastered'
                  ? 'bg-surface text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <Star className="size-4" />
              Từ chưa thuộc ({unmasteredCount})
            </button>
          </div>

          {cards.length === 0 ? (
            <div className="mt-8 w-full">
              <EmptyState
                icon={Layers}
                title="Bộ thẻ chưa có từ vựng nào"
                description="Hãy thêm từ vựng trước khi bắt đầu bài kiểm tra hoàn thành."
                action={
                  <Button asChild variant="outline">
                    <Link to={backToDeckUrl}>Quay lại bộ thẻ</Link>
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="mt-8 w-full space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Clock className="size-4" />
                <span>Bạn muốn học bao lâu?</span>
              </div>

              {/* Option 1: Recommended */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => setDurationMode('recommended')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setDurationMode('recommended')
                  }
                }}
                className={cn(
                  'flex cursor-pointer items-center justify-between gap-4 rounded-2xl border p-4 transition-all',
                  durationMode === 'recommended'
                    ? 'border-rose-400 bg-rose-50/40 shadow-sm dark:border-rose-600 dark:bg-rose-950/20'
                    : 'bg-surface hover:bg-muted/40',
                )}
              >
                <div className="flex items-center gap-3">
                  <Sparkles className="size-4 text-muted-foreground" />
                  <div className="text-left">
                    <p className="text-sm font-semibold">
                      Thời lượng hệ thống khuyến khích
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Gợi ý {recommendedMinutes} phút cho {totalTopicCards} từ vựng
                    </p>
                  </div>
                </div>
                <div
                  className={cn(
                    'flex h-6 w-11 items-center rounded-full p-0.5 transition-colors',
                    durationMode === 'recommended'
                      ? 'justify-end bg-rose-500'
                      : 'justify-start bg-slate-300 dark:bg-slate-700',
                  )}
                >
                  <span className="size-5 rounded-full bg-white shadow" />
                </div>
              </div>

              {/* Option 2: Custom Minutes */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => setDurationMode('custom')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setDurationMode('custom')
                  }
                }}
                className={cn(
                  'flex cursor-pointer items-center justify-between gap-4 rounded-2xl border p-4 transition-all',
                  durationMode === 'custom'
                    ? 'border-rose-400 bg-rose-50/40 shadow-sm dark:border-rose-600 dark:bg-rose-950/20'
                    : 'bg-surface hover:bg-muted/40',
                )}
              >
                <div className="flex items-center gap-3">
                  <SlidersHorizontal className="size-4 text-muted-foreground" />
                  <span className="text-sm font-semibold">Tuỳ chọn thời gian học</span>
                </div>
                <div
                  className="flex items-center gap-2"
                  onClick={(e) => {
                    e.stopPropagation()
                    setDurationMode('custom')
                  }}
                >
                  <button
                    type="button"
                    aria-label="Giảm thời gian"
                    onClick={() => setCustomMinutes((m) => Math.max(1, m - 1))}
                    className="flex size-8 items-center justify-center rounded-full border bg-surface text-foreground hover:bg-muted"
                  >
                    <Minus className="size-3.5" />
                  </button>
                  <span className="min-w-[2.25rem] rounded-lg bg-muted px-2.5 py-1 text-center text-sm font-bold">
                    {customMinutes}
                  </span>
                  <button
                    type="button"
                    aria-label="Tăng thời gian"
                    onClick={() => setCustomMinutes((m) => Math.min(30, m + 1))}
                    className="flex size-8 items-center justify-center rounded-full border bg-surface text-foreground hover:bg-muted"
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>
              </div>

              {/* Option 3: Unlimited */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => setDurationMode('unlimited')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setDurationMode('unlimited')
                  }
                }}
                className={cn(
                  'flex cursor-pointer items-center justify-between gap-4 rounded-2xl border p-4 transition-all',
                  durationMode === 'unlimited'
                    ? 'border-rose-400 bg-rose-50/40 shadow-sm dark:border-rose-600 dark:bg-rose-950/20'
                    : 'bg-surface hover:bg-muted/40',
                )}
              >
                <div className="flex items-center gap-3 text-left">
                  <InfinityIcon className="size-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-semibold">Học, học nữa, học mãi</p>
                    <p className="text-xs text-muted-foreground">Vô hạn thời gian học</p>
                  </div>
                </div>
                <div
                  className={cn(
                    'flex h-6 w-11 items-center rounded-full p-0.5 transition-colors',
                    durationMode === 'unlimited'
                      ? 'justify-end bg-rose-500'
                      : 'justify-start bg-slate-300 dark:bg-slate-700',
                  )}
                >
                  <span className="size-5 rounded-full bg-white shadow" />
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Floating Start CTA Bar */}
        {cards.length > 0 && (
          <div className="fixed bottom-6 left-1/2 z-30 w-[calc(100%-2rem)] max-w-md -translate-x-1/2">
            <div className="flex items-center justify-between gap-4 rounded-2xl border bg-surface px-5 py-3 shadow-xl">
              <span className="text-xs font-medium text-muted-foreground sm:text-sm">
                Nhấn Enter để bắt đầu
              </span>
              <Button
                type="button"
                loading={starting}
                onClick={handleStartFresh}
                className="rounded-xl bg-rose-600 px-5 font-bold text-white hover:bg-rose-700"
              >
                {selectedMinutes !== null
                  ? `Bắt đầu học (${selectedMinutes} phút)`
                  : 'Bắt đầu học (Vô hạn)'}
              </Button>
            </div>
          </div>
        )}
      </div>
    )
  }

  // ==================== PHASE 3: RESULT ====================
  if (phase === 'result' && result) {
    return (
      <div className="flex min-h-screen flex-col bg-surface text-foreground">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b bg-surface px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              className="rounded-full"
              asChild
              aria-label="Quay lại bộ thẻ"
            >
              <Link to={backToDeckUrl}>
                <ArrowLeft />
              </Link>
            </Button>
            <Logo subtitle="VOCABULARY" />
          </div>
          <Badge tone="lavender">
            {deck.topic} · {totalTopicCards} từ
          </Badge>
        </header>

        <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-8">
          <div
            className={cn(
              'card border-2 p-6',
              result.passed
                ? 'border-success bg-success-soft/25'
                : 'border-warning bg-warning-soft/25',
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div
                  className={cn(
                    'flex size-14 shrink-0 items-center justify-center rounded-2xl text-white',
                    result.passed ? 'bg-success' : 'bg-warning',
                  )}
                >
                  <Award className="size-7" />
                </div>
                <div>
                  <h1 className="text-xl font-extrabold sm:text-2xl">
                    {result.passed
                      ? 'Hoàn thành xuất sắc bộ từ vựng!'
                      : 'Chưa đạt ngưỡng hoàn thành'}
                  </h1>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Kết quả ghi nhận:{' '}
                    <strong className="text-foreground">
                      {result.correctCount}/{result.totalQuestions}
                    </strong>{' '}
                    từ · Điểm:{' '}
                    <strong className="text-foreground">{result.scorePct}%</strong>{' '}
                    (Yêu cầu: {result.passThreshold}%)
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Đã luyện {roundNumber} vòng · Tổng {totalCorrect}/{totalAnswered} lượt trả lời đúng
                  </p>
                  {result.courseProgressPercentage !== null && (
                    <p className="mt-1 text-sm font-semibold text-primary">
                      Tiến độ khóa học hiện tại: {result.courseProgressPercentage}%
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button variant="outline" asChild>
                  <Link to={backToCourseOrHubUrl}>Về danh sách</Link>
                </Button>
                <Button onClick={handleStartFresh} loading={starting}>
                  <RotateCcw /> Làm lại đề mới
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {result.details.map((item, idx) => (
              <div key={`${item.cardId}-${idx}`} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="muted">
                        {item.questionType === 'PRONUNCIATION_MC'
                          ? 'Nghe & chọn phát âm'
                          : 'Điền từ vào ví dụ'}
                      </Badge>
                      <span className="font-bold">{item.word}</span>
                      {item.phonetic && (
                        <span className="font-mono text-xs text-muted-foreground">
                          {item.phonetic}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Nghĩa: {item.backMeaning}
                    </p>
                    <p className="text-xs">
                      Bạn trả lời:{' '}
                      <span
                        className={cn(
                          'font-semibold',
                          item.correct ? 'text-success' : 'text-danger',
                        )}
                      >
                        {item.userAnswer || '(trống)'}
                      </span>
                      {!item.correct && (
                        <>
                          {' '}
                          · Đáp án đúng:{' '}
                          <span className="font-semibold text-success">
                            {item.correctAnswer}
                          </span>
                        </>
                      )}
                    </p>
                  </div>

                  {item.correct ? (
                    <CheckCircle2 className="size-5 shrink-0 text-success" />
                  ) : (
                    <XCircle className="size-5 shrink-0 text-danger" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    )
  }

  // ==================== PHASE 2: ACTIVE SINGLE-QUESTION QUIZ ====================
  if (!quiz || !currentQuestion) return <PageLoader />

  const masteryInfo = MASTERY_DISPLAY[currentCard?.masteryStatus ?? 'NEW']
  const isLastInRound = currentIdx + 1 >= quiz.questions.length
  const timeStillRemaining = limitSeconds === null || elapsedSeconds < limitSeconds

  return (
    <div className="flex min-h-screen flex-col bg-surface text-foreground">
      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b bg-surface px-4 lg:px-8">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="rounded-full"
            aria-label="Quay lại thiết lập"
            onClick={saveDraftAndGoLobby}
          >
            <ArrowLeft />
          </Button>
          <Logo subtitle="VOCABULARY" />
        </div>

        {/* Center Timer Pill */}
        <div className="inline-flex items-center gap-2.5 rounded-full bg-muted/70 px-4 py-1.5 text-sm font-bold">
          <span className="inline-block size-3.5 rounded-full border-[3.5px] border-blue-600" />
          <span className="font-mono tabular-nums">
            {formatClock(displayTimeSeconds)}s
          </span>
          <span className="hidden text-xs font-medium text-muted-foreground sm:inline">
            · Vòng {roundNumber} · {coveredUniqueCount}/{totalTopicCards} từ
          </span>
        </div>

        <div className="flex items-center gap-2">
          {canManualSubmit && (
            <Button
              type="button"
              size="sm"
              loading={submitQuizMutation.isPending}
              onClick={handleSubmitAll}
              className="hidden rounded-xl sm:inline-flex"
            >
              Hoàn tất & Nộp bài
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Báo lỗi câu hỏi"
            onClick={() => toast.info('Đã ghi nhận phản hồi cho câu hỏi này.')}
          >
            <Flag className="size-4 text-muted-foreground" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={saveDraftAndGoLobby}
            className="rounded-xl"
          >
            Dừng học <X className="size-4" />
          </Button>
        </div>
      </header>

      <ProgressBar
        value={currentIdx + 1}
        max={quiz.questions.length}
        className="h-1 rounded-none"
      />

      {/* Active Single-Question Workspace */}
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-between px-4 py-10 pb-28">
        <div className="space-y-9">
          {/* Prompt Split Row */}
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <div className="relative flex size-40 shrink-0 flex-col justify-between overflow-hidden rounded-2xl border bg-gradient-to-br from-indigo-950 via-primary to-violet-700 p-4 text-white shadow-md sm:size-44">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-white/80">
                <span>{deck.topic}</span>
                <span>{totalTopicCards} từ</span>
              </div>
              <div className="my-auto flex items-center justify-center">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                  <Brain className="size-7 text-amber-300" />
                </div>
              </div>
              <p className="truncate text-xs font-semibold text-white/90">
                Vòng {roundNumber} · Câu {currentIdx + 1}/{quiz.questions.length}
              </p>
            </div>

            <div className="min-w-0 flex-1 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-muted px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  {currentQuestion.questionType === 'PRONUNCIATION_MC'
                    ? 'CHỌN TỪ VỰNG THEO ĐỊNH NGHĨA'
                    : 'ĐIỀN TỪ VÀO CÂU VÍ DỤ'}
                </span>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider',
                    masteryInfo.badgeClass,
                  )}
                >
                  <Sprout className="size-3.5" />
                  {masteryInfo.label}
                </span>
              </div>

              {currentQuestion.questionType === 'PRONUNCIATION_MC' ? (
                <div className="space-y-1.5">
                  <h2 className="text-2xl font-bold leading-snug text-foreground sm:text-3xl">
                    {currentQuestion.vietnameseHint ||
                      currentCard?.backMeaning ||
                      currentQuestion.prompt}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Bấm từng ô (hoặc phím 1–4) để nghe phát âm và chọn đáp án đúng.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <h2 className="text-xl font-bold leading-relaxed text-foreground sm:text-2xl">
                    {currentQuestion.maskedSentence || currentQuestion.prompt}
                  </h2>
                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                    {currentQuestion.vietnameseHint && (
                      <span className="rounded-lg border bg-muted/40 px-2.5 py-1">
                        Nghĩa:{' '}
                        <strong className="text-foreground">
                          {currentQuestion.vietnameseHint}
                        </strong>
                      </span>
                    )}
                    {currentQuestion.posHint && (
                      <span className="rounded-lg border bg-muted/40 px-2.5 py-1">
                        Từ loại:{' '}
                        <strong className="text-foreground">
                          {currentQuestion.posHint}
                        </strong>
                      </span>
                    )}
                    {currentQuestion.phoneticHint && (
                      <span className="rounded-lg border bg-muted/40 px-2.5 py-1 font-mono">
                        {currentQuestion.phoneticHint}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Options Grid (Speaker Icon Only Before Checking) / Fill Blank Input */}
          {currentQuestion.questionType === 'PRONUNCIATION_MC' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {currentQuestion.options.map((opt, optIdx) => {
                const selected = answers[currentIdx] === opt.optionKey
                const isAnswerCard = opt.optionKey === currentQuestion.cardId
                const isSpeaking = speakingKey === opt.optionKey
                const optionNumber = optIdx + 1

                let cardStyle =
                  'border-border bg-surface hover:border-primary/50 hover:bg-muted/30'
                if (isCurrentChecked) {
                  if (isAnswerCard) {
                    cardStyle =
                      'border-success bg-success-soft/50 ring-2 ring-success/25'
                  } else if (selected) {
                    cardStyle =
                      'border-danger bg-danger-soft/50 ring-2 ring-danger/25'
                  } else {
                    cardStyle = 'border-border bg-surface opacity-70'
                  }
                } else if (selected) {
                  cardStyle =
                    'border-primary bg-primary-soft/50 ring-2 ring-primary/25'
                }

                return (
                  <button
                    key={opt.optionKey}
                    type="button"
                    onClick={() => {
                      if (!isCurrentChecked) {
                        setAnswers((prev) => ({
                          ...prev,
                          [currentIdx]: opt.optionKey,
                        }))
                      }
                      triggerSpeak(opt.optionKey, opt.speakWord)
                    }}
                    className={cn(
                      'flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-4 transition-all',
                      cardStyle,
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-7 shrink-0 items-center justify-center rounded-lg border text-xs font-bold',
                        selected
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'bg-muted/50 text-muted-foreground',
                      )}
                    >
                      {optionNumber}
                    </span>

                    {!isCurrentChecked ? (
                      <div className="flex flex-1 items-center justify-center">
                        <Volume2
                          className={cn(
                            'size-5 transition-transform',
                            isSpeaking || selected
                              ? 'scale-110 text-primary'
                              : 'text-foreground',
                          )}
                        />
                      </div>
                    ) : (
                      <div className="flex min-w-0 flex-1 items-center justify-center gap-2 text-center">
                        <Volume2 className="size-4 shrink-0 text-primary" />
                        <span className="truncate font-bold text-foreground">
                          {opt.speakWord}
                        </span>
                        <span className="truncate font-mono text-xs text-muted-foreground">
                          {opt.label}
                        </span>
                      </div>
                    )}

                    <span className="size-7 shrink-0" aria-hidden />
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="space-y-3">
              <Input
                value={answers[currentIdx] ?? ''}
                disabled={isCurrentChecked}
                onChange={(e) =>
                  setAnswers((prev) => ({
                    ...prev,
                    [currentIdx]: e.target.value,
                  }))
                }
                placeholder="Nhập chính xác từ tiếng Anh còn thiếu..."
                autoComplete="off"
                className="h-14 rounded-2xl px-5 text-base font-semibold sm:text-lg"
              />
              {isCurrentChecked && currentCard && (
                <div
                  className={cn(
                    'flex items-center justify-between rounded-2xl border px-4 py-3 text-sm',
                    isCurrentCorrect
                      ? 'border-success bg-success-soft/40 text-success'
                      : 'border-danger bg-danger-soft/40 text-danger',
                  )}
                >
                  <div>
                    <span className="font-bold">
                      {isCurrentCorrect ? 'Chính xác!' : 'Đáp án đúng:'}
                    </span>{' '}
                    <span className="font-extrabold text-foreground">
                      {currentCard.frontText}
                    </span>{' '}
                    {currentCard.phonetic && (
                      <span className="font-mono text-xs text-muted-foreground">
                        {currentCard.phonetic}
                      </span>
                    )}
                  </div>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    onClick={() => speakWord(currentCard.frontText, 'en-US')}
                    aria-label="Nghe từ đáp án"
                  >
                    <Volume2 />
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Progressive Hint ("Chưa nhớ từ?") */}
          <div className="text-center">
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              Chưa nhớ từ?
            </button>
            {showHint && currentCard && (
              <p className="mt-2 font-mono text-xs font-semibold text-primary">
                Gợi ý: {buildWordHint(currentCard.frontText)}
                {currentCard.partOfSpeech ? ` · (${currentCard.partOfSpeech})` : ''}
              </p>
            )}
          </div>
        </div>
      </main>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-6 left-1/2 z-30 w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2">
        <div
          className={cn(
            'flex items-center justify-between gap-4 rounded-2xl border bg-surface px-5 py-3 shadow-xl',
            isCurrentChecked &&
              (isCurrentCorrect
                ? 'border-success/60 bg-emerald-50/90 dark:bg-emerald-950/80'
                : 'border-danger/60 bg-rose-50/90 dark:bg-rose-950/80'),
          )}
        >
          <div className="flex min-w-0 items-center gap-2 text-xs font-medium sm:text-sm">
            {!isCurrentChecked ? (
              <>
                <span className="text-muted-foreground">Nhấn Enter để kiểm tra</span>
                <HelpCircle className="size-4 shrink-0 text-muted-foreground" />
              </>
            ) : isCurrentCorrect ? (
              <span className="inline-flex items-center gap-2 font-bold text-success">
                <CheckCircle2 className="size-5 shrink-0" /> Chính xác!
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 truncate font-bold text-danger">
                <XCircle className="size-5 shrink-0" />
                Chưa đúng — Đáp án: {currentCard?.frontText}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {canManualSubmit && isLastInRound && isCurrentChecked && (
              <Button
                type="button"
                variant="outline"
                loading={submitQuizMutation.isPending}
                onClick={handleSubmitAll}
                className="rounded-xl font-bold"
              >
                Nộp bài
              </Button>
            )}

            {!isCurrentChecked ? (
              <Button
                type="button"
                disabled={!currentAnswer}
                onClick={checkCurrentQuestion}
                className="rounded-xl px-6 font-bold"
              >
                Kiểm tra
              </Button>
            ) : (
              <Button
                type="button"
                loading={loadingNextRound || submitQuizMutation.isPending}
                onClick={goNextOrLoop}
                className={cn(
                  'rounded-xl px-6 font-bold',
                  isCurrentCorrect
                    ? 'bg-success text-white hover:bg-success/90'
                    : '',
                )}
              >
                {!isLastInRound ? (
                  <>
                    Câu tiếp theo <ArrowRight />
                  </>
                ) : timeStillRemaining ? (
                  <>
                    Vòng tiếp theo <ArrowRight />
                  </>
                ) : (
                  'Hoàn tất & Nộp bài'
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
