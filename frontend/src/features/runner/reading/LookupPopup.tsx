import { useEffect, useState } from 'react'
import { BookOpen, Loader2, Sparkles, Volume2, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { api, errorMessage } from '@/lib/api'
import type { VocabLookupItem } from '@/lib/types'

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

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setErr(null)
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

  return (
    <div
      style={{
        left: Math.min(Math.max(16, x - 150), window.innerWidth - 330),
        top: Math.min(y + 12, window.innerHeight - 250),
      }}
      className="fixed z-50 w-80 rounded-2xl border bg-surface p-4 shadow-2xl"
      role="dialog"
      aria-label="Tra t\u1eeb AI"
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
              title="Ph\u00e1t \u00e2m"
            >
              <Volume2 className="size-3.5" />
            </button>
          )}
        </div>
        <Button variant="ghost" size="icon" className="size-7" onClick={onClose} aria-label="\u0110\u00f3ng">
          <X className="size-4" />
        </Button>
      </div>

      {loading ? (
        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="size-4 animate-spin text-primary" /> \u0110ang tra t\u1eeb & l\u01b0u v\u00e0o s\u1ed5 tay...
        </div>
      ) : err ? (
        <p className="mt-2 text-xs text-danger">{err}</p>
      ) : entry ? (
        <div className="mt-2 space-y-1.5 text-sm">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone={entry.entryType === 'WORD' ? 'muted' : 'lavender'}>{entry.entryType}</Badge>
            <span className="text-xs text-muted-foreground">
              {entry.phonetic} {entry.partOfSpeech ? `? ${entry.partOfSpeech}` : ''}
            </span>
          </div>
          <p className="text-xs font-semibold text-foreground">{entry.meaningVi}</p>
          {entry.exampleEn && (
            <p className="text-[11px] italic text-muted-foreground">"{entry.exampleEn}"</p>
          )}
          <div className="flex items-center justify-between pt-1 text-[10px] text-success">
            <span className="flex items-center gap-1">
              <Sparkles className="size-3" /> \u0110\u00e3 l\u01b0u v\u00e0o b\u1ea3ng h\u00f4m nay
            </span>
          </div>
        </div>
      ) : null}
    </div>
  )
}
