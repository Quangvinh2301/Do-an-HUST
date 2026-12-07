import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { BookmarkPlus, BookOpen, Check, Loader2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { api, errorMessage } from '@/lib/api'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/stores/toast'

const MINI_DICT: Record<string, { phonetic: string; pos: string; meaning: string }> = {
  urban: { phonetic: '/ˈɜː.bən/', pos: 'adj', meaning: 'thuộc về đô thị, thành phố' },
  climate: { phonetic: '/ˈklaɪ.mət/', pos: 'noun', meaning: 'khí hậu' },
  monoculture: { phonetic: '/ˈmɒn.əʊ.kʌl.tʃər/', pos: 'noun', meaning: 'độc canh (trồng một loài)' },
  resilience: { phonetic: '/rɪˈzɪl.jəns/', pos: 'noun', meaning: 'khả năng phục hồi, chống chịu' },
  sustainable: { phonetic: '/səˈsteɪ.nə.bəl/', pos: 'adj', meaning: 'bền vững' },
  empirical: { phonetic: '/ɪmˈpɪr.ɪ.kəl/', pos: 'adj', meaning: 'dựa trên thực nghiệm' },
  indigenous: { phonetic: '/ɪnˈdɪdʒ.ɪ.nəs/', pos: 'adj', meaning: 'bản địa' },
  diagnostic: { phonetic: '/ˌdaɪ.əɡˈnɒs.tɪk/', pos: 'adj', meaning: 'chẩn đoán' },
  borrow: { phonetic: '/ˈbɒr.əʊ/', pos: 'verb', meaning: 'mượn' },
}

export function LookupPopup({
  word,
  x,
  y,
  onClose,
}: {
  word: string
  x: number
  y: number
  onClose: () => void
}) {
  const [loading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const user = useAuthStore((s) => s.user)
  const qc = useQueryClient()
  const clean = word.trim().toLowerCase().replace(/[^a-z-]/g, '')
  const entry = MINI_DICT[clean]

  const handleSaveFlashcard = async () => {
    const frontText = clean || word.trim()
    if (!frontText || saving || saved) return
    setSaving(true)
    try {
      const myDecks = await api.listFlashcardDecks({ tab: 'my' })
      let targetDeck = myDecks[0]
      if (!targetDeck) {
        targetDeck = await api.createPersonalDeck({
          title: 'Từ vựng Reading cá nhân',
          topic: 'Academic Reading',
          difficultyLevel: 'INTERMEDIATE',
        })
      }
      await api.createPersonalCard(targetDeck.id, {
        frontText,
        phonetic: entry?.phonetic ?? null,
        partOfSpeech: entry?.pos ?? null,
        backMeaning: entry?.meaning ?? 'Từ vựng học thuật cần ôn tập',
      })
      void qc.invalidateQueries({ queryKey: ['flashcards'] })
      setSaved(true)
      toast.success(`Đã lưu "${frontText}" vào bộ thẻ "${targetDeck.title}"`)
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      style={{
        left: Math.min(Math.max(16, x - 130), window.innerWidth - 290),
        top: Math.min(y + 12, window.innerHeight - 190),
      }}
      className="fixed z-50 w-72 rounded-2xl border bg-surface p-4 shadow-2xl"
      role="dialog"
      aria-label="Tra từ nhanh"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className="size-4 text-primary" />
          <span className="font-bold text-primary">{clean || word}</span>
        </div>
        <Button variant="ghost" size="icon" className="size-7" onClick={onClose} aria-label="Đóng">
          <X className="size-4" />
        </Button>
      </div>
      {loading ? (
        <Loader2 className="mt-3 size-4 animate-spin text-primary" />
      ) : entry ? (
        <div className="mt-2 space-y-1 text-sm">
          <p className="text-xs text-muted-foreground">
            {entry.phonetic} · <i>{entry.pos}</i>
          </p>
          <p className="font-medium text-foreground">{entry.meaning}</p>
        </div>
      ) : (
        <p className="mt-2 text-xs text-muted-foreground">
          Từ vựng học thuật: <b>{word}</b>. Hãy chú ý ngữ cảnh trong đoạn văn để suy đoán nghĩa.
        </p>
      )}
      {user?.role === 'STUDENT' && (
        <div className="mt-3 border-t pt-2.5">
          <Button
            type="button"
            size="sm"
            variant={saved ? 'outline' : 'lavender'}
            className="w-full"
            disabled={saving || saved}
            onClick={handleSaveFlashcard}
          >
            {saving ? (
              <Loader2 className="animate-spin" />
            ) : saved ? (
              <Check className="text-success" />
            ) : (
              <BookmarkPlus />
            )}
            {saved ? 'Đã lưu vào Flashcard' : 'Lưu vào Flashcard'}
          </Button>
        </div>
      )}
    </div>
  )
}
