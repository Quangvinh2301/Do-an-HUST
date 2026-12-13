import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Edit3,
  FileUp,
  Layers,
  Plus,
  Trash2,
  Volume2,
} from 'lucide-react'
import { PageTitle } from '@/components/PageHeading'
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
  useBulkCreateManageCards,
  useCreateManageCard,
  useDeleteManageCard,
  useFlashcardDeckDetail,
  useUpdateManageCard,
} from '@/lib/queries'
import type { FlashcardItem, SaveFlashcardPayload } from '@/lib/types'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/stores/toast'
import { speakWord } from './speech'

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

export function ManageFlashcardDeckDetailPage() {
  const { deckId = '' } = useParams()
  const user = useAuthStore((s) => s.user)
  const basePath = user?.role === 'ADMIN' ? '/admin' : '/teacher'

  const detailQuery = useFlashcardDeckDetail(deckId)
  const createCard = useCreateManageCard(deckId)
  const bulkCreate = useBulkCreateManageCards(deckId)
  const updateCard = useUpdateManageCard(deckId)
  const deleteCard = useDeleteManageCard(deckId)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [bulkOpen, setBulkOpen] = useState(false)
  const [editing, setEditing] = useState<FlashcardItem | null>(null)
  const [form, setForm] = useState<CardFormState>(EMPTY_CARD)
  const [bulkText, setBulkText] = useState('')

  if (detailQuery.isLoading) return <PageLoader />
  if (detailQuery.isError) {
    return (
      <ErrorState
        message={errorMessage(detailQuery.error)}
        onRetry={() => detailQuery.refetch()}
      />
    )
  }

  const deck = detailQuery.data?.deck
  const cards = detailQuery.data?.cards ?? []
  if (!deck) return null

  const openAdd = () => {
    setEditing(null)
    setForm(EMPTY_CARD)
    setDialogOpen(true)
  }

  const openEdit = (card: FlashcardItem) => {
    setEditing(card)
    setForm({
      frontText: card.frontText,
      phonetic: card.phonetic ?? '',
      partOfSpeech: card.partOfSpeech ?? '',
      backMeaning: card.backMeaning,
      exampleSentence: card.exampleSentence ?? '',
    })
    setDialogOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.frontText.trim() || !form.backMeaning.trim()) {
      toast.error('Vui lòng nhập từ tiếng Anh và nghĩa tiếng Việt')
      return
    }
    const payload: SaveFlashcardPayload = {
      frontText: form.frontText.trim(),
      phonetic: form.phonetic.trim() || null,
      partOfSpeech: form.partOfSpeech.trim() || null,
      backMeaning: form.backMeaning.trim(),
      exampleSentence: form.exampleSentence.trim() || null,
    }
    try {
      if (editing) {
        await updateCard.mutateAsync({ cardId: editing.id, payload })
        toast.success('Đã cập nhật thẻ từ vựng')
      } else {
        await createCard.mutateAsync(payload)
        toast.success('Đã thêm thẻ mới')
      }
      setDialogOpen(false)
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault()
    const lines = bulkText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)

    const items: SaveFlashcardPayload[] = []
    for (const line of lines) {
      const parts = line.split('|').map((p) => p.trim())
      if (parts.length < 2 || !parts[0]) continue
      if (parts.length === 2) {
        if (!parts[1]) continue
        items.push({ frontText: parts[0], backMeaning: parts[1] })
      } else if (parts.length === 3) {
        if (!parts[2]) continue
        items.push({
          frontText: parts[0],
          phonetic: parts[1] || null,
          backMeaning: parts[2],
        })
      } else {
        if (!parts[3]) continue
        items.push({
          frontText: parts[0],
          phonetic: parts[1] || null,
          partOfSpeech: parts[2] || null,
          backMeaning: parts[3],
          exampleSentence: parts[4] || null,
        })
      }
    }

    if (items.length === 0) {
      toast.error(
        'Không phân tích được dòng hợp lệ nào. Định dạng: word | /ipa/ | pos | nghĩa | câu ví dụ',
      )
      return
    }

    try {
      const created = await bulkCreate.mutateAsync(items)
      toast.success(`Đã nhập thành công ${created.length} thẻ từ vựng`)
      setBulkText('')
      setBulkOpen(false)
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const handleDelete = async (card: FlashcardItem) => {
    if (!window.confirm(`Xóa từ "${card.frontText}"?`)) return
    try {
      await deleteCard.mutateAsync(card.id)
      toast.success('Đã xóa thẻ')
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-3">
          <Link to={`${basePath}/flashcards`}>
            <ArrowLeft /> Quay lại danh sách bộ thẻ
          </Link>
        </Button>

        <PageTitle
          title={deck.title}
          subtitle={`${deck.topic} · ${cards.length} từ · Ngưỡng qua bài kiểm tra: ${deck.passThreshold}%`}
          actions={
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setBulkOpen(true)}>
                <FileUp /> Nhập nhanh hàng loạt
              </Button>
              <Button onClick={openAdd}>
                <Plus /> Thêm từ mới
              </Button>
            </div>
          }
        />
      </div>

      {cards.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="Bộ flashcard chưa có từ vựng nào"
          description="Thêm từng từ hoặc dùng chức năng nhập nhanh hàng loạt để tạo câu hỏi kiểm tra."
          action={
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setBulkOpen(true)}>
                <FileUp /> Nhập hàng loạt
              </Button>
              <Button onClick={openAdd}>
                <Plus /> Thêm từ đầu tiên
              </Button>
            </div>
          }
        />
      ) : (
        <div className="space-y-3">
          {cards.map((card, index) => (
            <div
              key={card.id}
              className="card flex flex-wrap items-start justify-between gap-4 p-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-muted-foreground">
                    #{index + 1}
                  </span>
                  <span className="text-base font-bold">{card.frontText}</span>
                  {card.phonetic && (
                    <span className="font-mono text-xs text-muted-foreground">
                      {card.phonetic}
                    </span>
                  )}
                  {card.partOfSpeech && (
                    <Badge tone="lavender">{card.partOfSpeech}</Badge>
                  )}
                </div>
                <p className="text-sm font-medium">{card.backMeaning}</p>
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
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  aria-label="Sửa thẻ"
                  onClick={() => openEdit(card)}
                >
                  <Edit3 />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  aria-label="Xóa thẻ"
                  onClick={() => handleDelete(card)}
                >
                  <Trash2 className="text-danger" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogTitle>
            {editing ? 'Chỉnh sửa từ vựng' : 'Thêm từ vựng mới'}
          </DialogTitle>
          <form onSubmit={handleSave} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Từ tiếng Anh" htmlFor="mc-word">
                <Input
                  id="mc-word"
                  value={form.frontText}
                  onChange={(e) =>
                    setForm({ ...form, frontText: e.target.value })
                  }
                  placeholder="mitigate"
                  required
                />
              </Field>
              <Field label="Từ loại" htmlFor="mc-pos">
                <Input
                  id="mc-pos"
                  value={form.partOfSpeech}
                  onChange={(e) =>
                    setForm({ ...form, partOfSpeech: e.target.value })
                  }
                  placeholder="verb, noun, adjective..."
                />
              </Field>
            </div>
            <Field label="Phiên âm IPA" htmlFor="mc-ipa">
              <Input
                id="mc-ipa"
                value={form.phonetic}
                onChange={(e) => setForm({ ...form, phonetic: e.target.value })}
                placeholder="/ˈmɪtɪɡeɪt/"
              />
            </Field>
            <Field label="Nghĩa tiếng Việt" htmlFor="mc-meaning">
              <Input
                id="mc-meaning"
                value={form.backMeaning}
                onChange={(e) =>
                  setForm({ ...form, backMeaning: e.target.value })
                }
                placeholder="giảm nhẹ, làm dịu bớt"
                required
              />
            </Field>
            <Field
              label="Câu ví dụ (có chứa từ vựng để sinh câu điền từ)"
              htmlFor="mc-example"
            >
              <Textarea
                id="mc-example"
                value={form.exampleSentence}
                onChange={(e) =>
                  setForm({ ...form, exampleSentence: e.target.value })
                }
                placeholder="Green roofs help mitigate urban heat waves."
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
                loading={createCard.isPending || updateCard.isPending}
              >
                {editing ? 'Lưu thay đổi' : 'Thêm thẻ'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={bulkOpen} onOpenChange={setBulkOpen}>
        <DialogContent className="max-w-2xl">
          <DialogTitle>Nhập nhanh nhiều Flashcards</DialogTitle>
          <form onSubmit={handleBulkImport} className="mt-4 space-y-4">
            <p className="text-xs text-muted-foreground">
              Mỗi dòng 1 từ theo định dạng:{' '}
              <code className="rounded bg-muted px-1.5 py-0.5">
                word | /ipa/ | pos | nghĩa tiếng Việt | câu ví dụ
              </code>
            </p>
            <Textarea
              rows={8}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={
                'mitigate | /ˈmɪtɪɡeɪt/ | verb | giảm nhẹ | Green policies help mitigate emissions.\n' +
                'sustainable | /səˈsteɪnəbl/ | adjective | bền vững | Solar power is a sustainable energy source.'
              }
            />
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setBulkOpen(false)}
              >
                Hủy
              </Button>
              <Button type="submit" loading={bulkCreate.isPending}>
                Nhập danh sách
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
