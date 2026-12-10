import { useCallback, useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  GripVertical,
  Loader2,
  MessageSquareText,
  Send,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { api, errorMessage } from '@/lib/api'
import type { VocabEntryType, VocabLookupItem } from '@/lib/types'
import { cn } from '@/lib/utils'

const TYPE_LABEL: Record<VocabEntryType, string> = {
  WORD: 'Từ vựng',
  IDIOM: 'Idiom',
  PHRASAL_VERB: 'Cụm động từ',
  COLLOCATION: 'Collocation',
  PHRASE: 'Cụm từ',
}

function speakEnglish(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = 'en-US'
  utter.rate = 0.95
  window.speechSynthesis.speak(utter)
}

interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'error'
  text?: string
  entry?: VocabLookupItem
}

export function VocabChatWidget({
  studySessionId,
  lessonId,
  exerciseId,
  contextTitle,
}: {
  studySessionId?: string | null
  lessonId?: string | null
  exerciseId?: string | null
  contextTitle?: string
}) {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [savedCount, setSavedCount] = useState(0)
  const scrollRef = useRef<HTMLDivElement | null>(null)

  const refreshSummaryCount = useCallback(async () => {
    try {
      const summary = await api.getVocabSummary({ studySessionId: studySessionId ?? undefined })
      setSavedCount(summary.totalEntries)
    } catch {
      // ignore count error
    }
  }, [studySessionId])

  useEffect(() => {
    refreshSummaryCount()
    const onUpdated = () => refreshSummaryCount()
    window.addEventListener('vocab:updated', onUpdated)
    return () => window.removeEventListener('vocab:updated', onUpdated)
  }, [refreshSummaryCount])

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, open])

  const sendLookup = useCallback(
    async (rawTerm: string, contextSentence?: string) => {
      const clean = rawTerm.trim()
      if (!clean || loading) return
      setOpen(true)
      const userMsgId = `u-${Date.now()}`
      setMessages((prev) => [...prev, { id: userMsgId, role: 'user', text: clean }])
      setInput('')
      setLoading(true)
      try {
        const entry = await api.lookupVocab({
          term: clean,
          contextSentence,
          studySessionId: studySessionId ?? undefined,
          lessonId: lessonId ?? undefined,
          exerciseId: exerciseId ?? undefined,
        })
        setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', entry }])
        window.dispatchEvent(new CustomEvent('vocab:updated'))
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          { id: `e-${Date.now()}`, role: 'error', text: errorMessage(err) },
        ])
      } finally {
        setLoading(false)
      }
    },
    [exerciseId, lessonId, loading, studySessionId],
  )

  useEffect(() => {
    const onAsk = (ev: Event) => {
      const detail = (ev as CustomEvent<{ term: string; contextSentence?: string }>).detail
      if (detail?.term) {
        sendLookup(detail.term, detail.contextSentence)
      }
    }
    window.addEventListener('vocab:ask', onAsk)
    return () => window.removeEventListener('vocab:ask', onAsk)
  }, [sendLookup])

  const [bubblePos, setBubblePos] = useState<{ x: number; y: number }>(() => {
    if (typeof window === 'undefined') return { x: 1000, y: 260 }
    const defaultX = Math.max(12, window.innerWidth - 92)
    const defaultY = exerciseId || lessonId
      ? Math.max(16, window.innerHeight - 530)
      : Math.max(16, window.innerHeight - 108)
    return { x: defaultX, y: defaultY }
  })
  const [panelPos, setPanelPos] = useState<{ x: number; y: number }>({ x: 20, y: 120 })
  const [dragging, setDragging] = useState(false)
  const dragRef = useRef<{
    mode: 'bubble' | 'panel'
    startX: number
    startY: number
    origX: number
    origY: number
    moved: boolean
  } | null>(null)
  const justDraggedRef = useRef(false)

  useEffect(() => {
    const clampPositions = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      setBubblePos((p) => ({
        x: Math.min(Math.max(12, p.x), Math.max(12, vw - 76)),
        y: Math.min(Math.max(12, p.y), Math.max(12, vh - 84)),
      }))
      setPanelPos((p) => {
        const panelW = Math.min(380, vw - 24)
        const panelH = Math.min(460, vh - 24)
        return {
          x: Math.min(Math.max(12, p.x), Math.max(12, vw - panelW - 12)),
          y: Math.min(Math.max(12, p.y), Math.max(12, vh - panelH - 12)),
        }
      })
    }
    window.addEventListener('resize', clampPositions)
    return () => window.removeEventListener('resize', clampPositions)
  }, [])

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const st = dragRef.current
      if (!st) return
      const dx = e.clientX - st.startX
      const dy = e.clientY - st.startY
      if (!st.moved && Math.hypot(dx, dy) > 5) {
        st.moved = true
        setDragging(true)
      }
      if (!st.moved) return
      const vw = window.innerWidth
      const vh = window.innerHeight
      if (st.mode === 'bubble') {
        setBubblePos({
          x: Math.min(Math.max(12, st.origX + dx), Math.max(12, vw - 76)),
          y: Math.min(Math.max(12, st.origY + dy), Math.max(12, vh - 84)),
        })
      } else {
        const panelW = Math.min(380, vw - 24)
        const panelH = Math.min(460, vh - 24)
        setPanelPos({
          x: Math.min(Math.max(12, st.origX + dx), Math.max(12, vw - panelW - 12)),
          y: Math.min(Math.max(12, st.origY + dy), Math.max(12, vh - panelH - 12)),
        })
      }
    }

    const onPointerUp = () => {
      const st = dragRef.current
      if (!st) return
      if (st.moved) {
        justDraggedRef.current = true
      }
      dragRef.current = null
      setDragging(false)
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
    }
  }, [])

  const openChatBubble = () => {
    const vw = window.innerWidth
    const vh = window.innerHeight
    const panelW = Math.min(380, vw - 24)
    const panelH = Math.min(460, vh - 24)
    const nextX = Math.min(Math.max(12, bubblePos.x), Math.max(12, vw - panelW - 12))
    const nextY =
      bubblePos.y > vh * 0.35
        ? Math.max(12, bubblePos.y + 80 - panelH)
        : Math.min(Math.max(12, bubblePos.y), Math.max(12, vh - panelH - 12))
    setPanelPos({ x: nextX, y: nextY })
    setOpen(true)
  }

  return (
    <>
      {!open ? (
        <div
          style={{ left: bubblePos.x, top: bubblePos.y }}
          className="fixed z-50 flex flex-col items-center gap-1 select-none"
        >
          <button
            type="button"
            onPointerDown={(e) => {
              if (e.button !== 0) return
              justDraggedRef.current = false
              dragRef.current = {
                mode: 'bubble',
                startX: e.clientX,
                startY: e.clientY,
                origX: bubblePos.x,
                origY: bubblePos.y,
                moved: false,
              }
            }}
            onClick={() => {
              if (justDraggedRef.current) {
                justDraggedRef.current = false
                return
              }
              openChatBubble()
            }}
            title="Từ điển & Idioms AI (Bấm để mở, kéo để di chuyển)"
            aria-label="Mở Từ điển AI"
            className={cn(
              'group relative flex size-14 touch-none items-center justify-center rounded-full bg-primary text-primary-foreground shadow-2xl shadow-primary/40 ring-4 ring-primary/25 transition-transform duration-150',
              dragging ? 'scale-105 cursor-grabbing' : 'cursor-grab hover:scale-105 active:scale-95',
            )}
          >
            <MessageSquareText className="size-6" />
            <Sparkles className="absolute right-2.5 top-2.5 size-3 opacity-85" />
            {savedCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-background bg-rose-500 px-1 text-[11px] font-bold text-white shadow">
                {savedCount}
              </span>
            )}
          </button>
          <span className="pointer-events-none rounded-full border border-white/10 bg-surface/90 px-2 py-0.5 text-[10px] font-semibold text-foreground shadow backdrop-blur">
            Từ điển AI
          </span>
        </div>
      ) : (
        <div
          style={{ left: panelPos.x, top: panelPos.y }}
          className="fixed z-50 flex h-[460px] max-h-[calc(100vh-24px)] w-[380px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-2xl border border-primary/25 bg-surface shadow-2xl"
          onKeyDown={(e) => {
            e.stopPropagation()
            e.nativeEvent.stopImmediatePropagation()
          }}
          onKeyUp={(e) => {
            e.stopPropagation()
            e.nativeEvent.stopImmediatePropagation()
          }}
        >
          <div
            onPointerDown={(e) => {
              if (e.button !== 0) return
              dragRef.current = {
                mode: 'panel',
                startX: e.clientX,
                startY: e.clientY,
                origX: panelPos.x,
                origY: panelPos.y,
                moved: false,
              }
            }}
            title="Kéo để di chuyển khung chat"
            className={cn(
              'flex touch-none items-center justify-between border-b bg-primary/10 px-3 py-2.5 select-none',
              dragging ? 'cursor-grabbing' : 'cursor-grab',
            )}
          >
            <div className="flex min-w-0 items-center gap-2">
              <GripVertical className="size-4 shrink-0 text-muted-foreground" />
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
                <BookOpen className="size-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="size-3.5 shrink-0 text-primary" />
                  <p className="truncate text-sm font-bold">Từ điển & Idioms AI</p>
                </div>
                <p className="truncate text-[11px] text-muted-foreground">
                  {contextTitle
                    ? `Tự động lưu từ đã tra (${savedCount} mục hôm nay)`
                    : `Đã lưu ${savedCount} từ/idioms hôm nay`}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 shrink-0"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => setOpen(false)}
              aria-label="Thu gọn thành bong bóng"
            >
              <X className="size-4" />
            </Button>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-3.5 text-sm">
            {messages.length === 0 && (
              <div className="rounded-xl border border-dashed bg-muted/30 p-3.5 text-xs text-muted-foreground">
                <p className="flex items-center gap-1.5 font-semibold text-foreground">
                  <MessageSquareText className="size-4 text-primary" /> Hỏi nhanh từ vựng hoặc idiom
                </p>
                <p className="mt-1.5">
                  Gõ bất kỳ từ mới, phrasal verb hay idiom nào (ví dụ: <i>hit the books</i>,{' '}
                  <i>ubiquitous</i>, <i>take into account</i>). Mọi từ đã tra sẽ tự động lập thành
                  bảng tổng kết sau khi kết thúc bài.
                </p>
              </div>
            )}

            {messages.map((m) =>
              m.role === 'user' ? (
                <div key={m.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground">
                    {m.text}
                  </div>
                </div>
              ) : m.role === 'error' ? (
                <div
                  key={m.id}
                  className="rounded-xl border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger"
                >
                  {m.text}
                </div>
              ) : m.entry ? (
                <div key={m.id} className="space-y-2 rounded-2xl rounded-bl-sm border bg-muted/40 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-primary">{m.entry.normalizedTerm}</span>
                      {m.entry.phonetic && (
                        <span className="text-xs text-muted-foreground">{m.entry.phonetic}</span>
                      )}
                      <button
                        type="button"
                        onClick={() => speakEnglish(m.entry!.normalizedTerm)}
                        className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-primary"
                        title="Nghe phát âm"
                      >
                        <Volume2 className="size-3.5" />
                      </button>
                    </div>
                    <Badge tone={m.entry.entryType === 'WORD' ? 'muted' : 'lavender'}>
                      {TYPE_LABEL[m.entry.entryType] ?? m.entry.entryType}
                    </Badge>
                  </div>

                  {m.entry.partOfSpeech && (
                    <p className="text-[11px] italic text-muted-foreground">{m.entry.partOfSpeech}</p>
                  )}
                  <p className="text-xs font-semibold text-foreground">{m.entry.meaningVi}</p>
                  {m.entry.usageNote && (
                    <p className="text-[11px] text-muted-foreground">
                      <b className="text-foreground">Ghi chú:</b> {m.entry.usageNote}
                    </p>
                  )}
                  {m.entry.exampleEn && (
                    <p className="rounded-lg bg-surface/80 p-2 text-[11px] italic text-foreground/90">
                      "{m.entry.exampleEn}"
                    </p>
                  )}
                  <p className="text-[10px] text-success">
                    {m.entry.cached
                      ? `Đã có trong sổ tay hôm nay (tra ${m.entry.lookupCount} lần)`
                      : 'Đã lưu vào bảng tổng kết buổi học'}
                  </p>
                </div>
              ) : null,
            )}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin text-primary" /> Đang tra từ & lưu...
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              sendLookup(input)
            }}
            className="flex items-center gap-2 border-t p-2.5"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nhập từ hoặc idiom cần tra..."
              className="h-9 flex-1 rounded-xl border bg-background px-3 text-xs outline-none focus:border-primary"
            />
            <Button
              type="submit"
              size="icon"
              className={cn('size-9 shrink-0')}
              disabled={loading || !input.trim()}
              aria-label="Gửi"
            >
              <Send className="size-4" />
            </Button>
          </form>
        </div>
      )}
    </>
  )
}