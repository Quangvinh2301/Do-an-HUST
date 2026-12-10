import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/input'
import { addHighlight, segmentText, selectionToOffsets, type Highlight } from '@/lib/highlight'
import type { ReadingContent } from '@/lib/types'
import { cn } from '@/lib/utils'
import { LookupPopup } from './LookupPopup'

export type ReadingTool = 'select' | 'highlight' | 'note' | 'lookup' | 'erase'

type PendingNote = Omit<Highlight, 'id' | 'note'> & { editId?: string; note: string }

export function ReadingPane({
  content,
  highlights,
  onHighlightsChange,
  tool,
}: {
  content: ReadingContent
  highlights: Highlight[]
  onHighlightsChange: (next: Highlight[]) => void
  tool: ReadingTool
}) {
  const [pendingNote, setPendingNote] = useState<PendingNote | null>(null)
  const [lookupAt, setLookupAt] = useState<{ word: string; contextSentence?: string; x: number; y: number } | null>(null)

  const handleMouseUp = (paragraphIdx: number, container: HTMLElement) => {
    const sel = window.getSelection()
    if (!sel || sel.isCollapsed) return
    const text = sel.toString().trim()
    if (!text) return
    const range = sel.getRangeAt(0)

    if (tool === 'lookup') {
      const rect = range.getBoundingClientRect()
      setLookupAt({ word: text.slice(0, 80), contextSentence: content.paragraphs[paragraphIdx], x: rect.left + rect.width / 2, y: rect.bottom })
      sel.removeAllRanges()
      return
    }

    if (tool !== 'highlight' && tool !== 'note') return
    const offsets = selectionToOffsets(container, range)
    sel.removeAllRanges()
    if (!offsets) return

    if (tool === 'highlight') {
      onHighlightsChange(addHighlight(highlights, { paragraph: paragraphIdx, ...offsets }))
    } else {
      setPendingNote({ paragraph: paragraphIdx, ...offsets, note: '' })
    }
  }

  const handleMarkClick = (h: Highlight) => {
    if (tool === 'erase') {
      onHighlightsChange(highlights.filter((item) => item.id !== h.id))
      return
    }
    if (h.note !== undefined || tool === 'note') {
      setPendingNote({
        paragraph: h.paragraph,
        start: h.start,
        end: h.end,
        editId: h.id,
        note: h.note ?? '',
      })
    }
  }

  const saveNote = () => {
    if (!pendingNote) return
    const nextList = pendingNote.editId
      ? highlights.map((h) =>
          h.id === pendingNote.editId ? { ...h, note: pendingNote.note.trim() } : h,
        )
      : addHighlight(highlights, {
          paragraph: pendingNote.paragraph,
          start: pendingNote.start,
          end: pendingNote.end,
          note: pendingNote.note.trim(),
        })
    onHighlightsChange(nextList)
    setPendingNote(null)
  }

  return (
    <article
      className={cn(
        'mx-auto max-w-2xl space-y-5 leading-relaxed',
        tool === 'highlight' && 'cursor-text',
        tool === 'erase' && 'cursor-pointer',
      )}
      style={{ fontSize: 'var(--reading-font-size, 16px)' }}
    >
      <header className="border-b pb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Bài đọc học thuật</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground">{content.title}</h2>
        {content.source && (
          <p className="mt-1 text-xs italic text-muted-foreground">{content.source}</p>
        )}
      </header>

      <div className="space-y-4">
        {content.paragraphs.map((p, pi) => {
          const segments = segmentText(p, highlights, pi)
          return (
            <p
              key={pi}
              onMouseUp={(e) => handleMouseUp(pi, e.currentTarget)}
              className="text-justify text-foreground/90"
            >
              {segments.map((seg, si) =>
                seg.highlight ? (
                  <mark
                    key={si}
                    title={seg.highlight.note || 'Bấm để chỉnh sửa hoặc tẩy'}
                    onClick={() => handleMarkClick(seg.highlight!)}
                    className={cn(
                      'cursor-pointer',
                      seg.highlight.note ? 'hl hl-note' : 'hl',
                    )}
                  >
                    {seg.text}
                  </mark>
                ) : (
                  <span key={si}>{seg.text}</span>
                ),
              )}
            </p>
          )
        })}
      </div>

      {lookupAt && (
        <LookupPopup
          word={lookupAt.word}
          contextSentence={lookupAt.contextSentence}
          x={lookupAt.x}
          y={lookupAt.y}
          onClose={() => setLookupAt(null)}
        />
      )}

      <Dialog open={Boolean(pendingNote)} onOpenChange={(o) => !o && setPendingNote(null)}>
        <DialogContent>
          <DialogTitle className="text-lg font-bold">Ghi chú đoạn văn bản</DialogTitle>
          <Textarea
            value={pendingNote?.note ?? ''}
            onChange={(e) =>
              setPendingNote((prev) => (prev ? { ...prev, note: e.target.value } : null))
            }
            placeholder="Nhập ghi chú từ khóa hoặc dẫn chứng..."
            className="mt-4"
          />
          <div className="mt-4 flex justify-end gap-2">
            {pendingNote?.editId && (
              <Button
                variant="ghost"
                className="mr-auto text-danger"
                onClick={() => {
                  onHighlightsChange(highlights.filter((h) => h.id !== pendingNote.editId))
                  setPendingNote(null)
                }}
              >
                Xóa ghi chú
              </Button>
            )}
            <Button variant="outline" onClick={() => setPendingNote(null)}>
              Hủy
            </Button>
            <Button onClick={saveNote}>Lưu ghi chú</Button>
          </div>
        </DialogContent>
      </Dialog>
    </article>
  )
}
