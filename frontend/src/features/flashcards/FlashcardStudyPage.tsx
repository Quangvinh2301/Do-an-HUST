import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  Layers,
  Plus,
  Trash2,
  Volume2,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, Input, Textarea } from '@/components/ui/input'
import { EmptyState, ErrorState, PageLoader } from '@/components/ui/states'
import { errorMessage } from '@/lib/api'
import {
  useCreatePersonalCard,
  useDeletePersonalCard,
  useFlashcardDeckDetail,
  useRateFlashcard,
  useUpdatePersonalCard,
} from '@/lib/queries'
import type {
  FlashcardItem,
  FlashcardMastery,
  FlashcardRating,
} from '@/lib/types'
import { cn, DIFFICULTY_SHORT } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/stores/toast'
import { speakWord } from './speech'

type StudyTab = 'study' | 'cards'

const MASTERY_LABEL: Record<FlashcardMastery, string> = {
  NEW: 'Mới',
  LEARNING: 'Đang học',
  REVIEW: 'Ôn tập',
  MASTERED: 'Thành thạo',
}

const MASTERY_TONE: Record<
  FlashcardMastery,
  'muted' | 'info' | 'warning' | 'success-soft'
> = {
  NEW: 'muted',
  LEARNING: 'info',
  REVIEW: 'warning',
  MASTERED: 'success-soft',
}

interface CardFormState {
  frontText: string
  phonetic: string
  partOfSpeech: string
  backMeaning: string
  exampleSentence: string
}

const EMPTY_CARD: CardFormState = {
  frontText: '',
  phonetic: '',
  partOfSpeech: 'noun',
  backMeaning: '',
  exampleSentence: '',
}

export function FlashcardStudyPage() {
  const { deckId = '' } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)

  const courseId = searchParams.get('courseId')
  const sectionId = searchParams.get('sectionId')
  const initialTab = searchParams.get('tab')
  const [tab, setTab] = useState<StudyTab>(
    initialTab === 'cards' ? 'cards' : 'study',
  )

  const quizQuerySuffix =
    courseId && sectionId
      ? `?courseId=${encodeURIComponent(courseId)}&sectionId=${encodeURIComponent(sectionId)}`
      : ''

  useEffect(() => {
    if (initialTab === 'quiz' && deckId) {
      navigate(`/flashcards/${deckId}/quiz${quizQuerySuffix}`, { replace: true })
    }
  }, [initialTab, deckId, quizQuerySuffix, navigate])

  const detailQuery = useFlashcardDeckDetail(deckId)
  const deck = detailQuery.data?.deck
  const cards = detailQuery.data?.cards ?? []

  const rateMutation = useRateFlashcard(deckId)
  const createCardMutation = useCreatePersonalCard(deckId)
  const updateCardMutation = useUpdatePersonalCard(deckId)
  const deleteCardMutation = useDeletePersonalCard(deckId)

  // Flip study state
  const [cardIndex, setCardIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)

  // Personal card dialog state
  const [cardDialogOpen, setCardDialogOpen] = useState(false)
  const [editingCard, setEditingCard] = useState<FlashcardItem | null>(null)
  const [cardForm, setCardForm] = useState<CardFormState>(EMPTY_CARD)

  useEffect(() => {
    setCardIndex(0)
    setFlipped(false)
  }, [deckId])

  useEffect(() => {
    if (tab !== 'study' || cardDialogOpen || cards.length === 0) return
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const tag = target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') {
        return
      }
      if (e.code === 'Space') {
        e.preventDefault()
        setFlipped((f) => !f)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        setFlipped(false)
        setCardIndex((i) => Math.max(0, i - 1))
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        setFlipped(false)
        setCardIndex((i) => Math.min(cards.length - 1, i + 1))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [tab, cardDialogOpen, cards.length])

  const switchTab = (next: StudyTab) => {
    setTab(next)
    const nextParams = new URLSearchParams(searchParams)
    nextParams.set('tab', next)
    setSearchParams(nextParams, { replace: true })
  }

  if (detailQuery.isLoading) return <PageLoader />
  if (detailQuery.isError) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <ErrorState
          message={errorMessage(detailQuery.error)}
          onRetry={() => detailQuery.refetch()}
        />
      </div>
    )
  }
  if (!deck) return null

  const canEditPersonal =
    deck.scope === 'PERSONAL' && (!user || deck.ownerId === user.id)

  const backTo =
    courseId && sectionId
      ? `/learn/${courseId}/${sectionId}/flashcards`
      : '/flashcards'

  const safeIndex = cards.length > 0 ? Math.min(cardIndex, cards.length - 1) : 0
  const currentCard = cards[safeIndex]

  const handleRate = async (rating: FlashcardRating) => {
    if (!currentCard) return
    try {
      await rateMutation.mutateAsync({ cardId: currentCard.id, rating })
      setFlipped(false)
      if (safeIndex + 1 < cards.length) {
        setCardIndex(safeIndex + 1)
      } else {
        toast.success('Bạn đã xem hết lượt thẻ trong bộ này! Thử làm bài kiểm tra nhé.')
        setCardIndex(0)
      }
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const openAddCard = () => {
    setEditingCard(null)
    setCardForm(EMPTY_CARD)
    setCardDialogOpen(true)
  }

  const openEditCard = (card: FlashcardItem) => {
    setEditingCard(card)
    setCardForm({
      frontText: card.frontText,
      phonetic: card.phonetic ?? '',
      partOfSpeech: card.partOfSpeech ?? '',
      backMeaning: card.backMeaning,
      exampleSentence: card.exampleSentence ?? '',
    })
    setCardDialogOpen(true)
  }

  const handleSaveCard = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!cardForm.frontText.trim() || !cardForm.backMeaning.trim()) {
      toast.error('Vui lòng nhập từ tiếng Anh và nghĩa tiếng Việt')
      return
    }
    const payload = {
      frontText: cardForm.frontText.trim(),
      phonetic: cardForm.phonetic.trim() || null,
      partOfSpeech: cardForm.partOfSpeech.trim() || null,
      backMeaning: cardForm.backMeaning.trim(),
      exampleSentence: cardForm.exampleSentence.trim() || null,
    }
    try {
      if (editingCard) {
        await updateCardMutation.mutateAsync({ cardId: editingCard.id, payload })
        toast.success('Đã cập nhật thẻ từ vựng')
      } else {
        await createCardMutation.mutateAsync(payload)
        toast.success('Đã thêm thẻ mới vào bộ')
      }
      setCardDialogOpen(false)
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const handleDeleteCard = async (card: FlashcardItem) => {
    if (!window.confirm(`Xóa từ "${card.frontText}" khỏi bộ thẻ?`)) return
    try {
      await deleteCardMutation.mutateAsync(card.id)
      toast.success('Đã xóa thẻ')
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 lg:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link to={backTo}>
            <ArrowLeft />
            {courseId ? 'Quay lại Flashcards khóa học' : 'Quay lại kho Flashcards'}
          </Link>
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="lavender">{deck.topic}</Badge>
          {deck.difficultyLevel && (
            <Badge tone="muted">{DIFFICULTY_SHORT[deck.difficultyLevel]}</Badge>
          )}
          {deck.mandatory && <Badge tone="warning">Bắt buộc trong khóa</Badge>}
          {deck.completed && (
            <Badge tone="success-soft">
              <CheckCircle2 className="size-3.5" /> Đã hoàn thành
            </Badge>
          )}
        </div>
      </div>

      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{deck.title}</h1>
            {deck.description && (
              <p className="mt-1 text-sm text-muted-foreground">
                {deck.description}
              </p>
            )}
          </div>
          <div className="text-right text-xs text-muted-foreground">
            <p>
              Tổng số thẻ: <strong className="text-foreground">{cards.length}</strong> · Cần đạt{' '}
              <strong className="text-foreground">{deck.passThreshold}%</strong>
            </p>
            {deck.bestScorePct !== null && (
              <p className="mt-1">
                Điểm kiểm tra cao nhất:{' '}
                <strong className="text-primary">{deck.bestScorePct}%</strong>
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t pt-4">
          <button
            type="button"
            onClick={() => switchTab('study')}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors',
              tab === 'study'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/70 text-muted-foreground hover:text-foreground',
            )}
          >
            <BookOpen className="size-4" /> Lật thẻ học ({cards.length})
          </button>
          <Link
            to={`/flashcards/${deck.id}/quiz${quizQuerySuffix}`}
            className="inline-flex items-center gap-2 rounded-xl bg-muted/70 px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-primary-soft hover:text-primary"
          >
            <ClipboardCheck className="size-4" /> Kiểm tra hoàn thành
          </Link>
          <button
            type="button"
            onClick={() => switchTab('cards')}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors',
              tab === 'cards'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/70 text-muted-foreground hover:text-foreground',
            )}
          >
            <Layers className="size-4" /> Danh sách từ ({cards.length})
          </button>
        </div>
      </div>

      {cards.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="Bộ thẻ chưa có từ vựng nào"
          description={
            canEditPersonal
              ? 'Hãy thêm các từ vựng đầu tiên vào bộ thẻ cá nhân để bắt đầu học và làm bài kiểm tra.'
              : 'Giảng viên chưa thêm thẻ vào bộ này.'
          }
          action={
            canEditPersonal ? (
              <Button onClick={openAddCard}>
                <Plus /> Thêm từ vựng mới
              </Button>
            ) : undefined
          }
        />
      ) : tab === 'study' && currentCard ? (
        <div className="space-y-5">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              Thẻ <strong className="text-foreground">{safeIndex + 1}</strong> / {cards.length}
            </span>
            <Badge tone={MASTERY_TONE[currentCard.masteryStatus]}>
              {MASTERY_LABEL[currentCard.masteryStatus]}
            </Badge>
          </div>

          <div
            role="button"
            tabIndex={0}
            aria-pressed={flipped}
            aria-label={
              flipped
                ? 'Thẻ mặt sau, nhấn để lật về mặt trước'
                : 'Thẻ mặt trước, nhấn để lật xem nghĩa'
            }
            onClick={() => setFlipped((f) => !f)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                setFlipped((f) => !f)
              }
            }}
            style={{ perspective: '1200px' }}
            className="cursor-pointer focus:outline-none"
          >
            <div
              key={currentCard.id}
              style={{
                transformStyle: 'preserve-3d',
                transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
              }}
              className="relative grid min-h-[300px] w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              {/* Front Face (solid surface without backdrop-filter so Chrome 3D preserve-3d works flawlessly) */}
              <div
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(0deg)',
                }}
                className={cn(
                  'col-start-1 row-start-1 flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-border/80 bg-surface p-8 text-center shadow-lg transition-colors hover:border-primary/50',
                  flipped && 'pointer-events-none',
                )}
              >
                <span className="absolute right-4 top-4 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">
                  Mặt trước · Nhấn để lật
                </span>
                <div className="space-y-3">
                  {currentCard.partOfSpeech && (
                    <Badge tone="lavender">{currentCard.partOfSpeech}</Badge>
                  )}
                  <p className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                    {currentCard.frontText}
                  </p>
                  {currentCard.phonetic && (
                    <p className="font-mono text-base text-muted-foreground">
                      {currentCard.phonetic}
                    </p>
                  )}
                  <div
                    className="flex flex-wrap items-center justify-center gap-2 pt-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => speakWord(currentCard.frontText, 'en-GB')}
                    >
                      <Volume2 /> UK
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => speakWord(currentCard.frontText, 'en-US')}
                    >
                      <Volume2 /> US
                    </Button>
                  </div>
                  <p className="pt-3 text-xs text-muted-foreground">
                    Nhấn bất kỳ đâu trên thẻ hoặc phím Space để lật xem nghĩa & ví dụ
                  </p>
                  <div className="pt-1">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
                      Lật xem mặt sau ↻
                    </span>
                  </div>
                </div>
              </div>

              {/* Back Face */}
              <div
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                }}
                className={cn(
                  'col-start-1 row-start-1 flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-primary/40 bg-surface p-8 text-center shadow-lg transition-colors',
                  !flipped && 'pointer-events-none',
                )}
              >
                <span className="absolute right-4 top-4 text-[11px] font-semibold uppercase tracking-wider text-primary/80">
                  Mặt sau · Nhấn để lật lại
                </span>
                <div className="max-w-xl space-y-4">
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <span className="text-lg font-bold text-primary">
                      {currentCard.frontText}
                    </span>
                    {currentCard.phonetic && (
                      <span className="font-mono text-sm text-muted-foreground">
                        {currentCard.phonetic}
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label="Nghe phát âm"
                      onClick={(e) => {
                        e.stopPropagation()
                        speakWord(currentCard.frontText, 'en-US')
                      }}
                      className="rounded-lg p-1.5 text-primary hover:bg-primary-soft"
                    >
                      <Volume2 className="size-4" />
                    </button>
                  </div>

                  <p className="text-2xl font-bold text-foreground">
                    {currentCard.backMeaning}
                  </p>

                  {currentCard.exampleSentence && (
                    <div className="rounded-xl bg-surface/80 p-3.5 text-sm italic text-muted-foreground shadow-xs">
                      &ldquo;{currentCard.exampleSentence}&rdquo;
                    </div>
                  )}

                  <p className="text-xs text-muted-foreground">
                    Chọn mức độ ghi nhớ bên dưới hoặc nhấn thẻ để lật lại
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={safeIndex === 0}
                onClick={() => {
                  setFlipped(false)
                  setCardIndex((i) => Math.max(0, i - 1))
                }}
              >
                <ArrowLeft /> Thẻ trước
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={safeIndex >= cards.length - 1}
                onClick={() => {
                  setFlipped(false)
                  setCardIndex((i) => Math.min(cards.length - 1, i + 1))
                }}
              >
                Thẻ tiếp <ArrowRight />
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="border-danger/40 text-danger hover:bg-danger-soft"
                disabled={rateMutation.isPending}
                onClick={() => handleRate('AGAIN')}
              >
                Quên (Again)
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={rateMutation.isPending}
                onClick={() => handleRate('HARD')}
              >
                Khó (Hard)
              </Button>
              <Button
                type="button"
                size="sm"
                variant="lavender"
                disabled={rateMutation.isPending}
                onClick={() => handleRate('GOOD')}
              >
                Nhớ tốt (Good)
              </Button>
              <Button
                type="button"
                size="sm"
                variant="success"
                disabled={rateMutation.isPending}
                onClick={() => handleRate('EASY')}
              >
                Rất dễ (Easy)
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {canEditPersonal && (
            <div className="flex justify-end">
              <Button onClick={openAddCard}>
                <Plus /> Thêm từ vào bộ thẻ
              </Button>
            </div>
          )}

          <div className="space-y-3">
            {cards.map((card) => (
              <div
                key={card.id}
                className="card flex flex-wrap items-start justify-between gap-4 p-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-bold">{card.frontText}</span>
                    {card.phonetic && (
                      <span className="font-mono text-xs text-muted-foreground">
                        {card.phonetic}
                      </span>
                    )}
                    {card.partOfSpeech && (
                      <Badge tone="lavender">{card.partOfSpeech}</Badge>
                    )}
                    <Badge tone={MASTERY_TONE[card.masteryStatus]}>
                      {MASTERY_LABEL[card.masteryStatus]}
                    </Badge>
                  </div>
                  <p className="text-sm font-medium text-foreground">
                    {card.backMeaning}
                  </p>
                  {card.exampleSentence && (
                    <p className="text-xs italic text-muted-foreground">
                      {card.exampleSentence}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    aria-label="Nghe phát âm"
                    onClick={() => speakWord(card.frontText, 'en-US')}
                  >
                    <Volume2 />
                  </Button>
                  {canEditPersonal && (
                    <>
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        aria-label="Sửa từ"
                        onClick={() => openEditCard(card)}
                      >
                        <Edit3 />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        aria-label="Xóa từ"
                        onClick={() => handleDeleteCard(card)}
                      >
                        <Trash2 className="text-danger" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Dialog open={cardDialogOpen} onOpenChange={setCardDialogOpen}>
        <DialogContent>
          <DialogTitle>
            {editingCard ? 'Chỉnh sửa thẻ từ vựng' : 'Thêm thẻ từ vựng mới'}
          </DialogTitle>
          <form onSubmit={handleSaveCard} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Từ tiếng Anh" htmlFor="card-word">
                <Input
                  id="card-word"
                  value={cardForm.frontText}
                  onChange={(e) =>
                    setCardForm({ ...cardForm, frontText: e.target.value })
                  }
                  placeholder="sustainable"
                  required
                />
              </Field>
              <Field label="Từ loại" htmlFor="card-pos">
                <Input
                  id="card-pos"
                  value={cardForm.partOfSpeech}
                  onChange={(e) =>
                    setCardForm({ ...cardForm, partOfSpeech: e.target.value })
                  }
                  placeholder="adjective, noun, verb..."
                />
              </Field>
            </div>
            <Field label="Phiên âm IPA" htmlFor="card-ipa">
              <Input
                id="card-ipa"
                value={cardForm.phonetic}
                onChange={(e) =>
                  setCardForm({ ...cardForm, phonetic: e.target.value })
                }
                placeholder="/səˈsteɪnəbl/"
              />
            </Field>
            <Field label="Nghĩa tiếng Việt" htmlFor="card-meaning">
              <Input
                id="card-meaning"
                value={cardForm.backMeaning}
                onChange={(e) =>
                  setCardForm({ ...cardForm, backMeaning: e.target.value })
                }
                placeholder="bền vững, có thể duy trì lâu dài"
                required
              />
            </Field>
            <Field
              label="Câu ví dụ tiếng Anh (dùng cho bài tập điền từ)"
              htmlFor="card-example"
            >
              <Textarea
                id="card-example"
                value={cardForm.exampleSentence}
                onChange={(e) =>
                  setCardForm({ ...cardForm, exampleSentence: e.target.value })
                }
                placeholder="Solar power provides a sustainable source of energy."
              />
            </Field>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCardDialogOpen(false)}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                loading={createCardMutation.isPending || updateCardMutation.isPending}
              >
                {editingCard ? 'Lưu thay đổi' : 'Thêm thẻ'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
