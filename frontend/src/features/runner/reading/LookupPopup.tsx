import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { BookmarkPlus, BookOpen, Check, Loader2, Sparkles, Volume2, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { api, errorMessage } from '@/lib/api'
import type { VocabLookupItem } from '@/lib/types'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/stores/toast'

export function LookupPopup({
  word,
  contextSentence,
  x,
  y,
  onClose,
}: {
  word: string
  contextSentence?: string
  x: number
  y: number
  onClose: () => void
}) {
  const [loading, setLoading] = useState(true)
  const [entry, setEntry] = useState<VocabLookupItem | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const user = useAuthStore((s) => s.user)
  const qc = useQueryClient()

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setErr(null)
    setSaved(false)
    api
      .lookupVocab({ term: word.trim(), contextSentence })
      .then((res) => {
        if (cancelled) return
        setEntry(res)
        window.dispatchEvent(new CustomEvent('vocab:updated'))
      })
      .catch((e) => {
        if (!cancelled) setErr(errorMessage(e))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [word, contextSentence])

  const speak = (text: string) => {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'en-US'
    window.speechSynthesis.speak(u)
  }

  const handleSaveFlashcard = async () => {
    const frontText = entry?.normalizedTerm || word.trim()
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
        partOfSpeech: entry?.partOfSpeech ?? null,
        backMeaning: entry?.meaningVi || 'Từ vựng học thuật cần ôn tập',
        exampleSentence: entry?.exampleEn ?? contextSentence ?? null,
      })
      void qc.invalidateQueries({ queryKey: ['flashcard-decks'] })
      void qc.invalidateQueries({ queryKey: ['course-flashcards'] })
      void qc.invalidateQueries({ queryKey: ['flashcard-topics'] })
      setSaved(true)
      toast.success(`Đã lưu "${frontText}" vào bộ thẻ "${targetDeck.title}"`)
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      style={{
        left: Math.min(Math.max(16, x - 150), window.innerWidth - 330),
        top: Math.max(16, Math.min(y + 12, window.innerHeight - 280)),
      }}
      className="fixed z-50 w-80 rounded-2xl border bg-surface p-4 shadow-2xl"
      role="dialog"
      aria-label="Tra từ AI"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className="size-4 text-primary" />
          <span className="font-bold text-primary">{entry?.normalizedTerm || word}</span>
          {entry && (
            <button
              type="button"
              onClick={() => speak(entry.normalizedTerm)}
              className="rounded p-0.5 text-muted-foreground hover:text-primary"
              title="Phát âm"
            >
              <Volume2 className="size-3.5" />
            </button>
          )}
        </div>
        <Button variant="ghost" size="icon" className="size-7" onClick={onClose} aria-label="Đóng">
          <X className="size-4" />
        </Button>
      </div>

      {loading ? (
        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="size-4 animate-spin text-primary" /> Đang tra từ & lưu vào sổ tay...
        </div>
      ) : err ? (
        <p className="mt-2 text-xs text-danger">{err}</p>
      ) : entry ? (
        <div className="mt-2 space-y-1.5 text-sm">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone={entry.entryType === 'WORD' ? 'muted' : 'lavender'}>{entry.entryType}</Badge>
            <span className="text-xs text-muted-foreground">
              {entry.phonetic} {entry.partOfSpeech ? `· ${entry.partOfSpeech}` : ''}
            </span>
          </div>
          <p className="text-xs font-semibold text-foreground">{entry.meaningVi}</p>
          {entry.exampleEn && (
            <p className="text-[11px] italic text-muted-foreground">"{entry.exampleEn}"</p>
          )}
          <div className="flex items-center justify-between pt-1 text-[10px] text-success">
            <span className="flex items-center gap-1">
              <Sparkles className="size-3" /> Đã lưu vào bảng hôm nay
            </span>
          </div>
        </div>
      ) : null}

      {user?.role === 'STUDENT' && !loading && (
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