import { useCallback, useEffect, useState } from 'react'
import { BookMarked, Copy, Download, Trash2, Volume2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { api, errorMessage } from '@/lib/api'
import type { VocabEntryType, VocabLookupItem, VocabSummary } from '@/lib/types'
import { toast } from '@/stores/toast'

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

function csvEscape(v: string | number | null | undefined) {
  const s = String(v ?? '').replace(/"/g, '""')
  return `"${s}"`
}

export function SessionVocabSummaryCard({
  studySessionId,
  highlightBanner = false,
  title = 'Bảng tổng hợp Từ vựng & Idioms buổi học hôm nay',
}: {
  studySessionId?: string | null
  highlightBanner?: boolean
  title?: string
}) {
  const [summary, setSummary] = useState<VocabSummary | null>(null)
  const [filter, setFilter] = useState<'ALL' | 'IDIOMS' | 'WORDS'>('ALL')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const data = await api.getVocabSummary({ studySessionId: studySessionId ?? undefined })
      setSummary(data)
    } catch {
      // ignore fetch failure
    } finally {
      setLoading(false)
    }
  }, [studySessionId])

  useEffect(() => {
    load()
    const onUpdated = () => load()
    window.addEventListener('vocab:updated', onUpdated)
    return () => window.removeEventListener('vocab:updated', onUpdated)
  }, [load])

  const exportCsv = () => {
    if (!summary?.items.length) return
    const headers = ['STT', 'Tu / Idiom', 'Phan loai', 'Phien am', 'Tu loai', 'Nghia tieng Viet', 'Vi du', 'So lan tra']
    const rows = summary.items.map((item, idx) =>
      [
        idx + 1,
        item.normalizedTerm,
        TYPE_LABEL[item.entryType] ?? item.entryType,
        item.phonetic ?? '',
        item.partOfSpeech ?? '',
        item.meaningVi,
        item.exampleEn ?? '',
        item.lookupCount,
      ]
        .map(csvEscape)
        .join(','),
    )
    const csvContent = '﻿' + [headers.map(csvEscape).join(','), ...rows].join('\r\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tu-vung-idioms-${summary.date}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Đã tải bảng từ vựng (.csv)')
  }

  const copySummaryText = async () => {
    if (!summary?.items.length) return
    const lines = summary.items.map(
      (item, idx) =>
        `${idx + 1}. ${item.normalizedTerm} [${TYPE_LABEL[item.entryType] ?? item.entryType}] ${item.phonetic || ''}: ${item.meaningVi}${item.exampleEn ? ` (VD: ${item.exampleEn})` : ''}`,
    )
    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      toast.success('Đã copy bảng từ vựng vào Clipboard')
    } catch {
      toast.error('Không thể copy tự động')
    }
  }

  const handleDelete = async (item: VocabLookupItem) => {
    try {
      await api.deleteVocabLookup(item.id)
      window.dispatchEvent(new CustomEvent('vocab:updated'))
      toast.success('Đã xóa mục khỏi bảng')
    } catch (err) {
      toast.error('Không xóa được', errorMessage(err))
    }
  }

  if (loading || !summary || summary.items.length === 0) return null

  const filtered = summary.items.filter((item) => {
    if (filter === 'IDIOMS') return item.entryType !== 'WORD'
    if (filter === 'WORDS') return item.entryType === 'WORD'
    return true
  })

  return (
    <div className="card space-y-4 p-6 lg:p-8">
      {highlightBanner && (
        <div className="rounded-xl border border-success/30 bg-success-soft px-4 py-2.5 text-xs font-semibold text-success">
          Chúc mừng bạn đã hoàn thành bài học! Hệ thống đã tổng hợp các từ vựng & idioms bạn đã tra hôm nay để ôn tập lại.
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BookMarked className="size-5" />
          </div>
          <div>
            <h2 className="text-base font-bold">{title}</h2>
            <p className="text-xs text-muted-foreground">
              Ngày {summary.date} ? Tổng {summary.totalEntries} mục ({summary.wordCount} từ đơn ?{' '}
              {summary.idiomCount} idioms/cụm từ)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={copySummaryText}>
            <Copy className="size-3.5" /> Copy
          </Button>
          <Button variant="lavender" size="sm" onClick={exportCsv}>
            <Download className="size-3.5" /> Tải CSV
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={filter === 'ALL' ? 'primary' : 'outline'}
          onClick={() => setFilter('ALL')}
        >
          Tất cả ({summary.totalEntries})
        </Button>
        <Button
          size="sm"
          variant={filter === 'IDIOMS' ? 'primary' : 'outline'}
          onClick={() => setFilter('IDIOMS')}
        >
          Idioms & Cụm từ ({summary.idiomCount})
        </Button>
        <Button
          size="sm"
          variant={filter === 'WORDS' ? 'primary' : 'outline'}
          onClick={() => setFilter('WORDS')}
        >
          Từ đơn ({summary.wordCount})
        </Button>
      </div>

      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/50 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-semibold">#</th>
              <th className="px-4 py-3 font-semibold">Từ / Idiom</th>
              <th className="px-4 py-3 font-semibold">Phân loại</th>
              <th className="px-4 py-3 font-semibold">Nghĩa tiếng Việt & Ví dụ</th>
              <th className="px-4 py-3 text-center font-semibold">Lần tra</th>
              <th className="px-3 py-3 text-right font-semibold"></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map((item, idx) => (
              <tr key={item.id} className="align-top hover:bg-muted/30">
                <td className="px-4 py-3 text-xs text-muted-foreground">{idx + 1}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-primary">{item.normalizedTerm}</span>
                    <button
                      type="button"
                      onClick={() => speakEnglish(item.normalizedTerm)}
                      className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-primary"
                      title="Nghe phát âm"
                    >
                      <Volume2 className="size-3.5" />
                    </button>
                  </div>
                  {(item.phonetic || item.partOfSpeech) && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.phonetic} {item.partOfSpeech ? `? ${item.partOfSpeech}` : ''}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <Badge tone={item.entryType === 'WORD' ? 'muted' : 'lavender'}>
                    {TYPE_LABEL[item.entryType] ?? item.entryType}
                  </Badge>
                </td>
                <td className="px-4 py-3 space-y-1">
                  <p className="font-medium text-foreground">{item.meaningVi}</p>
                  {item.usageNote && (
                    <p className="text-xs text-muted-foreground">L?u ?: {item.usageNote}</p>
                  )}
                  {item.exampleEn && (
                    <p className="text-xs italic text-muted-foreground">VD: "{item.exampleEn}"</p>
                  )}
                </td>
                <td className="px-4 py-3 text-center font-semibold tabular-nums">
                  {item.lookupCount}
                </td>
                <td className="px-3 py-3 text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7 text-muted-foreground hover:text-danger"
                    onClick={() => handleDelete(item)}
                    aria-label="Xóa"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
