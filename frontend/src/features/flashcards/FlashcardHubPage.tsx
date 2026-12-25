import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BookMarked,
  CheckCircle2,
  Edit3,
  Layers,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, Input, Textarea } from '@/components/ui/input'
import { Reveal, SpotlightCard } from '@/components/ui/MotionReveal'
import { NeuralAuroraCanvas } from '@/components/ui/NeuralAuroraCanvas'
import { ProgressBar } from '@/components/ui/progress'
import { Select } from '@/components/ui/select'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states'
import { errorMessage } from '@/lib/api'
import {
  useCreatePersonalDeck,
  useDeletePersonalDeck,
  useFlashcardDecks,
  useFlashcardTopics,
  useUpdatePersonalDeck,
} from '@/lib/queries'
import type {
  DifficultyLevel,
  FlashcardDeckSummary,
} from '@/lib/types'
import { cn, DIFFICULTY_SHORT } from '@/lib/utils'
import { toast } from '@/stores/toast'

type HubTab = 'system' | 'my'

interface DeckFormState {
  title: string
  topic: string
  difficultyLevel: DifficultyLevel
  description: string
  passThreshold: number
}

const EMPTY_FORM: DeckFormState = {
  title: '',
  topic: 'Từ vựng cá nhân',
  difficultyLevel: 'INTERMEDIATE',
  description: '',
  passThreshold: 80,
}

export function FlashcardHubPage() {
  const [tab, setTab] = useState<HubTab>('system')
  const [topic, setTopic] = useState('')
  const [difficulty, setDifficulty] = useState<DifficultyLevel | ''>('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<FlashcardDeckSummary | null>(null)
  const [form, setForm] = useState<DeckFormState>(EMPTY_FORM)

  const topicsQuery = useFlashcardTopics()
  const decksQuery = useFlashcardDecks({
    tab,
    topic: topic || undefined,
    difficulty: difficulty || undefined,
  })

  const createDeck = useCreatePersonalDeck()
  const updateDeck = useUpdatePersonalDeck()
  const deleteDeck = useDeletePersonalDeck()

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setDialogOpen(true)
  }

  const openEdit = (deck: FlashcardDeckSummary) => {
    setEditing(deck)
    setForm({
      title: deck.title,
      topic: deck.topic,
      difficultyLevel: deck.difficultyLevel ?? 'INTERMEDIATE',
      description: deck.description ?? '',
      passThreshold: deck.passThreshold,
    })
    setDialogOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) {
      toast.error('Vui lòng nhập tên bộ thẻ')
      return
    }
    try {
      if (editing) {
        await updateDeck.mutateAsync({
          deckId: editing.id,
          payload: {
            title: form.title.trim(),
            topic: form.topic.trim() || 'Từ vựng cá nhân',
            difficultyLevel: form.difficultyLevel,
            description: form.description.trim() || null,
            passThreshold: form.passThreshold,
          },
        })
        toast.success('Đã cập nhật bộ thẻ')
      } else {
        await createDeck.mutateAsync({
          title: form.title.trim(),
          topic: form.topic.trim() || 'Từ vựng cá nhân',
          difficultyLevel: form.difficultyLevel,
          description: form.description.trim() || null,
          passThreshold: form.passThreshold,
        })
        toast.success('Đã tạo bộ thẻ cá nhân mới')
        setTab('my')
      }
      setDialogOpen(false)
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const handleDelete = async (deck: FlashcardDeckSummary) => {
    if (!window.confirm(`Xóa bộ thẻ "${deck.title}"?`)) return
    try {
      await deleteDeck.mutateAsync(deck.id)
      toast.success('Đã xóa bộ thẻ')
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const topics = topicsQuery.data ?? []
  const decks = decksQuery.data ?? []

  return (
    <div className="space-y-6">
      <section className="bento-hero-blue animate-fade-up p-6 sm:p-7">
        <NeuralAuroraCanvas variant="dark" density={16} className="opacity-80" />
        <div className="animate-aurora-a pointer-events-none absolute -right-12 -top-12 size-56 rounded-full bg-sky-300/25 blur-3xl" />
        <div className="animate-aurora-b pointer-events-none absolute -bottom-16 left-1/3 size-52 rounded-full bg-amber-300/20 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-0.5 text-[11px] font-bold text-white backdrop-blur-md">
              <Sparkles className="size-3 text-amber-300" />
              Spaced Repetition · Phát âm UK/US · Quiz tự kiểm tra
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Flashcards Từ Vựng IELTS
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-blue-100/90">
              Học từ vựng học thuật theo chủ đề IELTS, luyện nghe phát âm chuẩn và tạo bộ thẻ cá nhân hóa từ bài đọc.
            </p>
          </div>
          <Button
            size="sm"
            className="shrink-0 bg-white bg-none text-blue-700 shadow-lg hover:bg-blue-50"
            onClick={openCreate}
          >
            <Plus className="size-4" /> Tạo bộ thẻ riêng
          </Button>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-2xl border border-border/80 bg-surface/85 p-1 shadow-xs backdrop-blur-md">
          <button
            type="button"
            onClick={() => setTab('system')}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200',
              tab === 'system'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Sparkles className="size-4" />
            Học theo Chủ đề IELTS
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('my')
              setTopic('')
            }}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200',
              tab === 'my'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <BookMarked className="size-4" />
            Flashcard của tôi
          </button>
        </div>

        <Select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as DifficultyLevel | '')}
          className="w-44"
        >
          <option value="">Tất cả trình độ</option>
          <option value="BEGINNER">Cơ bản</option>
          <option value="INTERMEDIATE">Trung cấp</option>
          <option value="ADVANCED">Nâng cao</option>
        </Select>
      </div>

      {tab === 'system' && topics.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTopic('')}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
              !topic
                ? 'border-primary bg-primary-soft text-primary'
                : 'bg-surface text-muted-foreground hover:bg-muted',
            )}
          >
            Tất cả chủ đề
          </button>
          {topics.map((item) => (
            <button
              key={item.topic}
              type="button"
              onClick={() => setTopic(item.topic === topic ? '' : item.topic)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                topic === item.topic
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'bg-surface text-muted-foreground hover:bg-muted',
              )}
            >
              {item.topic} ({item.cardCount} từ)
            </button>
          ))}
        </div>
      )}

      {decksQuery.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-52" />
          ))}
        </div>
      ) : decksQuery.isError ? (
        <ErrorState
          message={errorMessage(decksQuery.error)}
          onRetry={() => decksQuery.refetch()}
        />
      ) : decks.length === 0 ? (
        <EmptyState
          icon={Layers}
          title={
            tab === 'my'
              ? 'Bạn chưa có bộ flashcard cá nhân nào'
              : 'Chưa có bộ flashcard phù hợp'
          }
          description={
            tab === 'my'
              ? 'Hãy tạo bộ thẻ riêng hoặc lưu từ vựng trực tiếp khi đọc bài Reading.'
              : 'Thử chọn chủ đề hoặc mức độ khác để khám phá thêm từ vựng.'
          }
          action={
            tab === 'my' ? (
              <Button onClick={openCreate}>
                <Plus /> Tạo bộ thẻ đầu tiên
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {decks.map((deck, idx) => (
            <Reveal key={deck.id} delay={idx * 40} className="h-full">
              <SpotlightCard className="flex h-full flex-col justify-between gap-4 p-5">
                <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone={deck.scope === 'PERSONAL' ? 'info' : 'lavender'}>
                      {deck.topic}
                    </Badge>
                    {deck.difficultyLevel && (
                      <Badge tone="muted">
                        {DIFFICULTY_SHORT[deck.difficultyLevel]}
                      </Badge>
                    )}
                  </div>
                  {deck.completed && (
                    <Badge tone="success-soft">
                      <CheckCircle2 className="size-3.5" /> Đã hoàn thành
                    </Badge>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold leading-snug">{deck.title}</h3>
                  {deck.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {deck.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      {deck.cardCount} thẻ · Đã học {deck.studiedCards}/{deck.cardCount}
                    </span>
                    {deck.bestScorePct !== null && (
                      <span className="font-semibold text-foreground">
                        Điểm cao nhất: {deck.bestScorePct}%
                      </span>
                    )}
                  </div>
                  <ProgressBar
                    value={deck.studiedCards}
                    max={Math.max(1, deck.cardCount)}
                    tone={deck.completed ? 'success' : 'primary'}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Button asChild size="sm" className="flex-1">
                    <Link to={`/flashcards/${deck.id}`}>Học thẻ</Link>
                  </Button>
                  {deck.cardCount > 0 && (
                    <Button asChild size="sm" variant="outline" className="flex-1">
                      <Link to={`/flashcards/${deck.id}/quiz`}>Kiểm tra</Link>
                    </Button>
                  )}
                  {deck.scope === 'PERSONAL' && (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label="Sửa bộ thẻ"
                        onClick={() => openEdit(deck)}
                      >
                        <Edit3 />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label="Xóa bộ thẻ"
                        onClick={() => handleDelete(deck)}
                      >
                        <Trash2 className="text-danger" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogTitle>
            {editing ? 'Chỉnh sửa bộ flashcard cá nhân' : 'Tạo bộ flashcard cá nhân'}
          </DialogTitle>
          <form onSubmit={handleSave} className="mt-4 space-y-4">
            <Field label="Tên bộ thẻ" htmlFor="deck-title">
              <Input
                id="deck-title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="VD: Từ vựng Academic Reading Task 1"
                required
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Chủ đề" htmlFor="deck-topic">
                <Input
                  id="deck-topic"
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                  placeholder="Environment, Education..."
                />
              </Field>
              <Field label="Trình độ" htmlFor="deck-diff">
                <Select
                  id="deck-diff"
                  value={form.difficultyLevel}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      difficultyLevel: e.target.value as DifficultyLevel,
                    })
                  }
                  className="w-full"
                >
                  <option value="BEGINNER">Cơ bản</option>
                  <option value="INTERMEDIATE">Trung cấp</option>
                  <option value="ADVANCED">Nâng cao</option>
                </Select>
              </Field>
            </div>
            <Field label="Ngưỡng điểm hoàn thành (%)" htmlFor="deck-pass">
              <Input
                id="deck-pass"
                type="number"
                min={40}
                max={100}
                value={form.passThreshold}
                onChange={(e) =>
                  setForm({
                    ...form,
                    passThreshold: Number(e.target.value) || 80,
                  })
                }
              />
            </Field>
            <Field label="Mô tả (tùy chọn)" htmlFor="deck-desc">
              <Textarea
                id="deck-desc"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Ghi chú ngắn gọn về mục tiêu bộ thẻ này..."
              />
            </Field>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                loading={createDeck.isPending || updateDeck.isPending}
              >
                {editing ? 'Lưu thay đổi' : 'Tạo bộ thẻ'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
